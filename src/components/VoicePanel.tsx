import { Icon } from "./Icon";

export function VoicePanel() {
  return (
    <aside aria-labelledby="voice-title" className="voice-panel">
      <div className="voice-orbit" aria-hidden="true">
        <span className="voice-orbit-ring" />
        <Icon className="size-6" name="voice" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-ink" id="voice-title">Control por voz</h2>
        <p className="mt-1.5 max-w-[34ch] text-sm leading-relaxed text-ink-soft">
          Usa el módulo Elechouse conectado al Arduino para dar órdenes por voz.
        </p>
      </div>
      <span className="voice-status">En Arduino</span>
    </aside>
  );
}
