import { AbsoluteFill, staticFile } from "remotion";
import { Video } from "@remotion/media";
import samples from "./trajectory.json";
import {
  at,
  blue,
  cream,
  ease,
  Frame,
  ink,
  label,
  mono,
  orange,
  p,
  pop,
  pose,
  range,
  SignalMark,
  sun,
  Title,
  useTime,
  Wire,
} from "./art";

export function Vessel() {
  const t = useTime(),
    rise = p(t, 0.77, 1.27),
    release = p(t, 3.57, 4, ease);
  return (
    <AbsoluteFill style={{ background: ink }}>
      <Video
        name="USV LSS-01"
        src={staticFile("film/boat.mp4")}
        muted
        style={{ width: "100%", height: "100%" }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(100deg,#021a3df5 0%,#06173999 32%,transparent 54%)",
          opacity: rise,
        }}
      />
      <AbsoluteFill
        style={{ opacity: 1 - release, transform: pose(-880 * release, 0) }}
      >
        <div style={{ ...at(85, 126), ...mono(31, sun), opacity: rise }}>
          LSS-01 / SIMULATION
        </div>
        <Title
          text="I BUILT ITS"
          x={74}
          y={203}
          w={595}
          h={138}
          reveal={rise}
        />
        <Title
          text="ROUTE"
          x={74}
          y={364}
          w={524}
          h={165}
          color={sun}
          reveal={p(t, 0.92, 1.4)}
        />
        <Title
          text="PLANNER."
          x={74}
          y={550}
          w={611}
          h={164}
          color={sun}
          reveal={p(t, 1.02, 1.56)}
        />
        <div
          style={{ ...at(79, 761), ...label(48), opacity: p(t, 1.44, 1.81) }}
        >
          Reinforcement learning
        </div>
      </AbsoluteFill>
      <svg style={at(0, 0, 1600, 900)}>
        <g transform="translate(1075 464)" opacity={p(t, 2.59, 3.47)}>
          {range(3).map((i) => (
            <circle
              key={i}
              r={75 + ((t * 160 + i * 125) % 375)}
              stroke={cream}
              fill="none"
              strokeWidth="2"
              opacity={1 - ((t * 160 + i * 125) % 375) / 375}
            />
          ))}
        </g>
      </svg>
      <Frame />
      <AbsoluteFill
        style={{
          background: cream,
          clipPath: "circle(" + release * 84 + "% at 67% 51%)",
        }}
      />
    </AbsoluteFill>
  );
}
const route = samples.map(([x, y]) => [124 + 29 * x, 904 - y * 29]);
const obstacles = [
  [20, 20],
  [40, 20],
  [10, 10],
  [30, 10],
  [17, 16.5],
  [41, 16],
];
export function Navigation() {
  const t = useTime(),
    advance = p(t, 0.08, 1.93, (x) => x),
    entry = p(t, 0, 0.66),
    swipe = p(t, 2.12, 2.5, ease);
  const index = Math.floor(advance * (samples.length - 1));
  const [x, y] = route[index],
    [ax, ay] = route[Math.min(index + 3, route.length - 1)];
  const angle = (Math.atan2(ay - y, ax - x) * 180) / Math.PI;
  return (
    <AbsoluteFill style={{ background: cream, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "153px 672px",
          transform: pose(
            (1 - entry) * 922,
            (1 - entry) * -214,
            1 + (1 - entry) * 2.8,
            -34 * (1 - entry),
          ),
        }}
      >
        <svg style={at(0, 0, 1600, 900)}>
          <defs>
            <pattern
              id="plot"
              width="58"
              height="58"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 58V0H58"
                stroke="#cdc7ba"
                strokeWidth="2"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="1600" height="900" fill="url(#plot)" />
          {range(16).map((i) => (
            <ellipse
              key={i}
              cx="802"
              cy="1060"
              rx={307 + i * 41}
              ry={113 + i * 17}
              fill="none"
              stroke="#c2c1b5"
              strokeWidth="2"
              transform="rotate(-16 802 1060)"
            />
          ))}
          {obstacles.map(([a, b], i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (124 + a * 29) +
                " " +
                (904 - b * 29) +
                ") scale(" +
                p(t, 0.034 * i, 0.42 + 0.034 * i, pop) +
                ")"
              }
            >
              <circle
                r="48"
                fill="#ffd7b1"
                stroke={orange}
                strokeWidth="3"
                strokeDasharray="7 5"
              />
              <path
                d="M-14 -14L14 14M-14 14L14 -14"
                stroke={orange}
                strokeWidth="9"
              />
            </g>
          ))}
          <circle
            cx={1485}
            cy={530}
            r={33 + Math.sin(t * 10) * 7}
            stroke={orange}
            fill="none"
            strokeWidth={5}
          />
          <polyline
            points={route.join(" ")}
            fill="none"
            stroke={ink}
            strokeDasharray="9 11"
            strokeWidth="4"
          />
          <polyline
            points={route.slice(0, index + 1).join(" ")}
            fill="none"
            stroke={blue}
            strokeWidth="14"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="153" cy="672" r="15" fill={blue} />
          <g transform={"translate(" + x + " " + y + ") rotate(" + angle + ")"}>
            <path
              d="M0 0L154 -181A238 238 0 0 1 154 181Z"
              fill="#1648ed22"
              stroke={blue}
              strokeWidth="3"
              opacity={1 - p(t, 1.58, 1.93)}
            />
            <path
              d="M-46 -14Q18 -23 52 0Q18 23 -46 14Z"
              fill={cream}
              stroke="#103768"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M-42 -10H-23V10H-42ZM-9 -10H22V10H-9Z" fill="#1766aa" />
            <path d="M-45 7L-29 14H-45Z" fill="#149760" />
            <rect x="-18" y="-7" width="6" height="14" rx="2" fill={ink} />
            <circle cx="30" cy="0" r="3" fill="#a4c1d7" />
          </g>
        </svg>
        <Title x={93} y={74} w={325} h={124} text="LSS-01" color={ink} />
        <div style={{ ...at(96, 229), ...mono(29, ink) }}>RECORDED ROUTE</div>
        <div style={{ ...at(1075, 687, 425), ...mono(53, blue) }}>
          {(advance * 44.5).toFixed(1)} s
        </div>
        <div style={{ ...at(1075, 760), ...mono(31, ink) }}>
          51.2 m / FULL RUN
        </div>
      </AbsoluteFill>
      <div
        style={{
          ...at(0, 0, 1600, 900),
          background: orange,
          clipPath: "circle(" + swipe * 126 + "% at 93% 59%)",
        }}
      />
    </AbsoluteFill>
  );
}
export function Signature() {
  const t = useTime(),
    lock = p(t, 0.48, 1.01, ease);
  return (
    <AbsoluteFill style={{ background: orange, overflow: "hidden" }}>
      {range(3).map((i) => (
        <div
          key={i}
          style={{
            ...at(-480 + i * 776, -200, 820, 1520),
            background: ink,
            transform: pose(
              0,
              1710 * (1 - p(t, 0.2 + i * 0.07, 0.82 + i * 0.07, ease)),
              1,
              17,
            ),
          }}
        />
      ))}
      <AbsoluteFill style={{ opacity: p(t, 0.78, 0.87), background: ink }} />
      <div
        style={{
          ...at(591, 246, 418, 418),
          transform: pose(
            -519 * lock,
            -35 * lock,
            1 - 0.37 * lock,
            -14 + 14 * lock,
          ),
        }}
      >
        <SignalMark size={418} color={t > 0.66 ? orange : ink} t={t + 0.09} />
      </div>
      <Title
        x={466}
        y={227}
        w={860}
        h={163}
        text="GEMILANG"
        reveal={p(t, 0.86, 1.32)}
      />
      <Title
        x={466}
        y={412}
        w={973}
        h={163}
        text="RAMADHAN"
        reveal={p(t, 0.97, 1.46)}
      />
      <div
        style={{
          ...at(473, 661),
          ...label(63, sun),
          opacity: p(t, 1.32, 1.87),
        }}
      >
        Explore my work
      </div>
      <svg style={at(0, 0, 1600, 900)}>
        <Wire
          d="M987 682Q1186 623 1211 768L1165 721M1211 768L1246 706"
          progress={p(t, 1.61, 2.17)}
          color={sun}
          width={11}
        />
      </svg>
      <Frame />
    </AbsoluteFill>
  );
}
