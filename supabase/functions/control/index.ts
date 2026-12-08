const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const deviceIds = new Set([
  "entry-light", "living-light", "fan", "dining-light",
  "kitchen-light", "bathroom-light", "garage-light", "garage-gate",
]);

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
});

const config = () => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Supabase function secrets are missing.");
  return { url: url.replace(/\/$/, ""), key };
};

async function database(path: string, init: RequestInit = {}) {
  const { url, key } = config();
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Authorization", `Bearer ${key}`);
  headers.set("Content-Type", "application/json");
  const response = await fetch(`${url}/rest/v1/${path}`, { ...init, headers });
  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try { body = JSON.parse(text); } catch { body = text; }
  }
  if (!response.ok) {
    const detail = typeof body === "object" && body && "message" in body ? String(body.message) : "database_error";
    throw new Error(detail);
  }
  return body;
}

async function verifyBridge(request: Request) {
  const expected = Deno.env.get("BRIDGE_TOKEN");
  const provided = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!expected || !provided) return false;
  const digest = async (value: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  const [a, b] = await Promise.all([digest(expected), digest(provided)]);
  let difference = 0;
  for (let index = 0; index < a.length; index++) difference |= a[index] ^ b[index];
  return difference === 0;
}

const isUuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const route = new URL(request.url).pathname.split("/").filter(Boolean).at(-1);

  try {
    if (route === "state" && request.method === "GET") {
      const [states, bridgeRows] = await Promise.all([
        database("device_states?select=device_id,state,updated_at&order=device_id"),
        database("bridge_status?select=last_seen,serial_connected&id=eq.1"),
      ]);
      const bridge = Array.isArray(bridgeRows) ? bridgeRows[0] : null;
      const lastSeen = bridge?.last_seen ? Date.parse(bridge.last_seen) : 0;
      return json({
        states,
        bridge: {
          online: Boolean(bridge?.serial_connected && lastSeen && Date.now() - lastSeen < 45_000),
          lastSeen: bridge?.last_seen ?? null,
          serialConnected: Boolean(bridge?.serial_connected),
        },
      });
    }

    if (route === "command" && request.method === "POST") {
      const input = await request.json();
      if (!deviceIds.has(input?.deviceId) || typeof input?.state !== "boolean") {
        return json({ error: "invalid_command" }, 400);
      }
      const result = await database("rpc/submit_device_command", {
        method: "POST",
        body: JSON.stringify({ p_device_id: input.deviceId, p_state: input.state }),
      });
      return json({ commandId: result });
    }

    if (route === "command" && request.method === "GET") {
      const id = new URL(request.url).searchParams.get("id");
      if (!isUuid(id)) return json({ error: "invalid_command_id" }, 400);
      await database(`device_commands?id=eq.${id}&status=in.(queued,processing)&expires_at=lte.${encodeURIComponent(new Date().toISOString())}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "expired", error: "command_expired", completed_at: new Date().toISOString() }),
      });
      const rows = await database(`device_commands?select=id,status,error&id=eq.${id}&limit=1`);
      const command = Array.isArray(rows) ? rows[0] : null;
      return command ? json(command) : json({ error: "command_not_found" }, 404);
    }

    if (["claim", "heartbeat", "report"].includes(route ?? "")) {
      if (!(await verifyBridge(request))) return json({ error: "bridge_unauthorized" }, 401);

      if (route === "claim" && request.method === "POST") {
        const rows = await database("rpc/claim_device_command", { method: "POST", body: "{}" });
        return json({ command: Array.isArray(rows) ? rows[0] ?? null : null });
      }

      if (route === "heartbeat" && request.method === "POST") {
        const input = await request.json();
        if (typeof input?.serialConnected !== "boolean") return json({ error: "invalid_heartbeat" }, 400);
        await database("rpc/set_bridge_status", {
          method: "POST",
          body: JSON.stringify({ p_serial_connected: input.serialConnected }),
        });
        return json({ ok: true });
      }

      if (route === "report" && request.method === "POST") {
        const input = await request.json();
        if (!deviceIds.has(input?.deviceId)) return json({ error: "invalid_device" }, 400);
        if (input.commandId != null && !isUuid(input.commandId)) return json({ error: "invalid_command_id" }, 400);

        if (typeof input.state === "boolean") {
          await database("rpc/report_device_state", {
            method: "POST",
            body: JSON.stringify({
              p_device_id: input.deviceId,
              p_state: input.state,
              p_command_id: input.commandId ?? null,
              p_ok: input.ok !== false,
              p_error: input.error ?? null,
            }),
          });
        } else if (input.commandId && input.ok === false) {
          const terminalStatus = input.error === "command_expired" ? "expired" : "failed";
          await database(`device_commands?id=eq.${input.commandId}&device_id=eq.${input.deviceId}&status=eq.processing`, {
            method: "PATCH",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ status: terminalStatus, error: String(input.error ?? "serial_error").slice(0, 200), completed_at: new Date().toISOString() }),
          });
        } else {
          return json({ error: "invalid_report" }, 400);
        }
        return json({ ok: true });
      }
    }

    return json({ error: "not_found" }, 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : "request_failed";
    if (message.includes("bridge_offline")) return json({ error: "bridge_offline" }, 503);
    if (message.includes("command_pending")) return json({ error: "command_pending" }, 409);
    if (message.includes("rate_limited")) return json({ error: "rate_limited" }, 429);
    if (message.includes("invalid_device")) return json({ error: "invalid_device" }, 400);
    console.error("control function error:", message);
    return json({ error: "service_unavailable" }, 503);
  }
});
