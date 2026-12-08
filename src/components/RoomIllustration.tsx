import type { ReactElement } from "react";
import type { RoomId } from "../data/rooms";

const cobalt = "var(--color-ink)";
const blue = "var(--color-blue-ink)";
const paleBlue = "var(--color-mist)";
const white = "var(--color-paper)";
const yellow = "var(--color-accent)";

function RoomLamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0V11" stroke={paleBlue} strokeWidth="3" />
      <path d="M-8 10H8L19 23H-19Z" fill={paleBlue} />
      <path className="room-illustration-lamp-lens" d="M-14 23H14Q11 29 0 29Q-11 29 -14 23Z" />
      <path
        className="room-illustration-lamp-rays"
        d="M-16 31L-21 36M0 34V41M16 31L21 36"
        fill="none"
        stroke={yellow}
        strokeLinecap="round"
        strokeWidth="3"
      />
    </g>
  );
}

const scenes: Record<RoomId, ReactElement> = {
  vestibulo: (
    <g>
      <RoomLamp x={320} y={24} />
      <path d="M130 162H350" stroke={paleBlue} strokeWidth="2" />
      <path d="M154 162V26H266V162" fill="none" stroke={paleBlue} strokeWidth="8" />
      <path d="M158 30H262V162H158Z" fill={blue} />
      <path d="M172 43H248V99H172ZM172 111H248V150H172Z" fill="none" stroke={paleBlue} strokeWidth="2" />
      <circle cx="244" cy="105" r="4" fill={yellow} />
      <path d="M174 173H247" stroke={yellow} strokeWidth="5" />
      <path d="M297 161V128H340V161M290 128H347" fill="none" stroke={paleBlue} strokeWidth="5" />
      <path d="M295 76H342M306 76V84M331 76V84" stroke={paleBlue} strokeWidth="3" />
      <path d="M310 95L334 94L340 124H303Z" fill={blue} stroke={paleBlue} strokeWidth="2" />
      <path d="M315 95V90A7 7 0 0 1 329 90V95" fill="none" stroke={paleBlue} strokeWidth="2" />
    </g>
  ),
  sala: (
    <g>
      <RoomLamp x={195} y={27} />
      <path d="M108 162H372" stroke={paleBlue} strokeWidth="2" />
      <path d="M128 148V162M263 148V162" stroke={paleBlue} strokeWidth="5" />
      <rect x="125" y="89" width="140" height="49" rx="11" fill={blue} stroke={paleBlue} strokeWidth="2" />
      <rect x="147" y="102" width="25" height="24" rx="3" fill={yellow} />
      <path d="M131 130H259V118A10 10 0 0 1 279 118V151H111V118A10 10 0 0 1 131 118Z" fill={paleBlue} />
      <path d="M195 132V150" stroke={blue} strokeWidth="2" />
      <path d="M328 103V154M307 159H349" stroke={paleBlue} strokeWidth="5" />
      <circle cx="328" cy="74" r="36" fill={blue} stroke={paleBlue} strokeWidth="3" />
      <g className="room-illustration-fan" fill={paleBlue}>
        <path d="M328 74C316 66 321 49 330 48C342 48 338 67 328 74Z" />
        <path d="M328 74C316 66 321 49 330 48C342 48 338 67 328 74Z" transform="rotate(120 328 74)" />
        <path d="M328 74C316 66 321 49 330 48C342 48 338 67 328 74Z" transform="rotate(240 328 74)" />
      </g>
      <circle cx="328" cy="74" r="5" fill={yellow} />
    </g>
  ),
  comedor: (
    <g>
      <path d="M110 162H370" stroke={paleBlue} strokeWidth="2" />
      <RoomLamp x={240} y={42} />
      <path d="M125 161V104Q125 97 132 97H146Q153 97 153 104V131H178V161M125 133H178M355 161V104Q355 97 348 97H334Q327 97 327 104V131H302V161M355 133H302" fill="none" stroke={paleBlue} strokeWidth="4" />
      <path d="M186 114V161M294 114V161" stroke={paleBlue} strokeWidth="6" />
      <rect x="170" y="105" width="140" height="13" rx="3" fill={white} />
      <path d="M222 94H258Q255 104 247 105H233Q225 104 222 94Z" fill={yellow} />
    </g>
  ),
  cocina: (
    <g>
      <RoomLamp x={269} y={25} />
      <path d="M102 162H378" stroke={paleBlue} strokeWidth="2" />
      <path d="M127 33H246V74H127Z" fill={blue} stroke={paleBlue} strokeWidth="2" />
      <path d="M186 33V74" stroke={paleBlue} strokeWidth="2" />
      <path d="M176 52V61M196 52V61" stroke={yellow} strokeWidth="3" />
      <path d="M309 30H333V52L351 69V74H291V69L309 52Z" fill={paleBlue} />
      <path d="M186 105V91A8 8 0 0 1 202 91V94" fill="none" stroke={paleBlue} strokeWidth="3" />
      <rect x="119" y="110" width="242" height="51" fill={blue} stroke={paleBlue} strokeWidth="2" />
      <path d="M112 105H368" stroke={white} strokeWidth="6" />
      <path d="M194 110V161M269 110V161" stroke={paleBlue} strokeWidth="2" />
      <path d="M140 122H172M215 122H248" stroke={yellow} strokeWidth="3" />
      <rect x="282" y="128" width="67" height="24" rx="3" fill={cobalt} stroke={paleBlue} strokeWidth="2" />
      <path d="M301 120H305M314 120H318M327 120H331" stroke={paleBlue} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  bano: (
    <g>
      <RoomLamp x={235} y={26} />
      <path d="M104 162H376" stroke={paleBlue} strokeWidth="2" />
      <rect x="131" y="35" width="66" height="52" rx="22" fill={blue} stroke={paleBlue} strokeWidth="3" />
      <path d="M151 51L142 62M163 47L144 72" stroke={paleBlue} strokeWidth="2" />
      <path d="M164 110V102A5 5 0 0 1 174 102" fill="none" stroke={paleBlue} strokeWidth="3" />
      <path d="M152 131H176L172 161H156Z" fill={paleBlue} />
      <path d="M118 110H210Q206 136 180 136H148Q122 136 118 110Z" fill={white} />
      <path d="M220 86H250" stroke={paleBlue} strokeWidth="3" />
      <rect x="224" y="86" width="20" height="29" rx="2" fill={yellow} />
      <path d="M345 120V55A9 9 0 0 0 327 55V58" fill="none" stroke={paleBlue} strokeWidth="3" />
      <path d="M319 62Q319 56 327 56Q335 56 335 62Z" fill={paleBlue} />
      <path d="M321 68L318 75M327 68V77M333 68L336 75" stroke={paleBlue} strokeWidth="2" />
      <path d="M248 153V162M353 153V162" stroke={paleBlue} strokeWidth="5" />
      <path d="M231 121H369L362 143Q359 156 344 156H256Q241 156 238 143Z" fill={paleBlue} />
      <path d="M230 120H370" stroke={white} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  garage: (
    <g>
      <path d="M102 162H378" stroke={paleBlue} strokeWidth="2" />
      <path d="M120 162V49L148 31H332L360 49V162Z" fill={blue} stroke={paleBlue} strokeWidth="3" />
      <rect x="136" y="62" width="208" height="100" fill={cobalt} />
      <path d="M191 132L204 113Q207 108 214 108H266Q273 108 276 113L289 132V151H191Z" fill={blue} stroke={paleBlue} strokeWidth="3" />
      <path d="M213 114H267L275 128H205Z" fill={paleBlue} />
      <path d="M196 151V159M284 151V159" stroke={paleBlue} strokeWidth="7" />
      <path d="M199 137H212M268 137H281" stroke={yellow} strokeWidth="4" strokeLinecap="round" />
      <svg x="136" y="62" width="208" height="100" viewBox="0 0 208 100" overflow="hidden">
        <g className="room-illustration-gate">
          <rect width="208" height="100" fill={blue} />
          <path d="M0 8H208M0 25H208M0 42H208M0 59H208M0 76H208" stroke={paleBlue} strokeWidth="2" strokeOpacity="0.7" />
          <path d="M95 88H113" stroke={yellow} strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
      <path d="M136 162V62H344V162" fill="none" stroke={paleBlue} strokeWidth="4" />
      <RoomLamp x={240} y={33} />
    </g>
  ),
};

type RoomIllustrationProps = {
  roomId: RoomId;
  fanRunning: boolean;
  gateOpen: boolean;
  lightOn: boolean;
};

export function RoomIllustration({ roomId, fanRunning, gateOpen, lightOn }: RoomIllustrationProps) {
  return (
    <svg
      aria-hidden="true"
      className="room-illustration mb-3 block h-auto w-full rounded-xl"
      data-fan-running={fanRunning}
      data-gate-open={gateOpen}
      data-light-on={lightOn}
      focusable="false"
      viewBox="0 0 480 192"
    >
      <rect width="480" height="192" fill={cobalt} />
      <path
        d="M48 0V192M96 0V192M144 0V192M192 0V192M240 0V192M288 0V192M336 0V192M384 0V192M432 0V192M0 48H480M0 96H480M0 144H480"
        fill="none"
        stroke={paleBlue}
        strokeOpacity="0.22"
      />
      {scenes[roomId]}
    </svg>
  );
}
