import { AbsoluteFill, random } from "remotion";
import {
  at,
  blue,
  cream,
  ease,
  Frame,
  image,
  ink,
  label,
  mono,
  orange,
  p,
  pop,
  pose,
  range,
  SignalMark,
  Star,
  sun,
  Title,
  useTime,
  Wire,
} from "./art";

function Optics({ t }: { t: number }) {
  const open = p(t, 0.28, 0.67, ease);
  const aperture =
    3 + 23 * p(t, 0, 0.23, ease) - 21 * p(t, 0.22, 0.35, ease) + 32 * open;
  return (
    <AbsoluteFill
      style={{
        background: ink,
        transform: pose(
          0,
          0,
          1.13 - 0.16 * p(t, 0, 0.26) + 3.3 * open,
          -17 + 18 * p(t, 0, 0.48),
        ),
        opacity: 1 - p(t, 0.46, 0.675, ease),
      }}
    >
      <svg viewBox="-800 -450 1600 900">
        <defs>
          <radialGradient id="lens">
            <stop stopColor="#07050c" />
            <stop offset=".56" stopColor="#112d62" />
            <stop offset=".8" stopColor="#060b23" />
            <stop offset=".94" stopColor="#3b78c0" />
            <stop offset="1" stopColor="#160625" />
          </radialGradient>
          <linearGradient id="rim" x1="0" y1="1" x2=".8" y2=".1">
            {[
              "#66646c",
              "#11121c",
              "#565862",
              "#181922",
              "#d1c6bc",
              "#16161a",
            ].map((s, i) => (
              <stop key={s} offset={i * 0.2} stopColor={s} />
            ))}
          </linearGradient>
          <clipPath id="glass">
            <circle r="316" />
          </clipPath>
          <path
            id="legend"
            d="M-397 0A397 397 0 1 1 397 0A397 397 0 1 1-397 0"
          />
        </defs>
        <circle r="614" fill="url(#rim)" />
        <circle r="603" fill={ink} />
        {range(144).map((i) => (
          <path
            key={i}
            d="M0 -596V-465"
            stroke="url(#rim)"
            strokeWidth="13"
            transform={"rotate(" + i * 2.5 + ")"}
          />
        ))}
        <circle r="458" stroke="url(#rim)" strokeWidth="10" fill="#17181d" />
        <g transform={"rotate(" + t * 105 + ")"}>
          <text
            fontFamily="monospace"
            fontSize="30"
            fill={cream}
            letterSpacing="6"
          >
            <textPath href="#legend">
              GEMILANG RAMADHAN / 60 FPS + COMPUTER VISION / 35 MM + JAKARTA /
              ID
            </textPath>
          </text>
          {range(120).map((i) => (
            <path
              key={i}
              d={i % 10 ? "M0 -362v10" : "M0 -370v21"}
              stroke={i % 10 ? "#98999f" : orange}
              strokeWidth={i % 10 ? 2 : 7}
              transform={"rotate(" + i * 3 + ")"}
            />
          ))}
        </g>
        <circle r="326" fill="url(#lens)" stroke="url(#rim)" strokeWidth="18" />
        <g clipPath="url(#glass)">
          {range(9).map((i) => (
            <path
              key={i}
              d="M-147 -410Q-274 -148 -107 -48L216 -202L85 -390Z"
              stroke="#696971"
              strokeWidth="2"
              fill="url(#rim)"
              transform={
                "rotate(" + i * 40 + ") rotate(" + aperture + " -100 -290)"
              }
            />
          ))}
        </g>
        <circle r={80 + open * 191} fill="url(#lens)" />
        <circle r="311" stroke={orange} strokeWidth="5" fill="none" />
        <ellipse
          cx="-100"
          cy="-154"
          rx="135"
          ry="38"
          fill="#8ae7ff"
          opacity=".19"
          transform="rotate(-36)"
        />
        <path d="M-37 0H37M0 -37V37" stroke={orange} strokeWidth="6" />
      </svg>
    </AbsoluteFill>
  );
}

function Strip({ t, side }: { t: number; side: number }) {
  const shift =
    890 * (1 - p(t, 0.28, 1.31)) + 100 * t + 1220 * p(t, 2.28, 2.83, ease);
  return (
    <div
      style={{
        ...at(-640, side === 1 ? -68 : 688, 2880, 256),
        transform: pose(0, side * 327 * p(t, 2.24, 2.66, ease) * -1, 1, -4),
        background: "#1a1a1d",
        borderBlock: "3px solid #68655e",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          ...at(0, 0, 5400, 256),
          transform: pose(-1100 + side * shift),
          filter: "blur(" + 7 * (1 - p(t, 0.51, 1.12)) + "px)",
        }}
      >
        {range(15).map((i) => (
          <div
            key={i}
            style={{ ...at(i * 360, 0, 350, 256), overflow: "hidden" }}
          >
            {image(
              "film/rack" + ((i + (side === 1 ? 0 : 3)) % 8) + ".jpg",
              348,
              186,
              {
                top: 35,
                filter:
                  i % 4 === 1
                    ? "grayscale(1) contrast(1.23)"
                    : "saturate(1.22)",
              },
            )}
            <div style={{ ...at(4, 9), ...mono(15, sun) }}>GMR {304 + i} ▶</div>
            {[0, 1].map((j) => (
              <div
                key={j}
                style={{
                  ...at(j ? 0 : 118, j ? 231 : 10, j ? 350 : 232, 14),
                  background:
                    "repeating-linear-gradient(90deg,#d3cbbb 0 18px,transparent 18px 39px)",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function Count({ t }: { t: number }) {
  const u = p(t, 0.35, 1.13),
    blast = p(t, 2.23, 2.66, ease);
  const count = Math.round(60000 * u);
  return (
    <AbsoluteFill style={{ background: ink }}>
      <div
        style={{
          ...at(0, 0, 1600, 900),
          transform: pose(0, 0, 1.25 - 0.25 * u + 1.94 * blast, -4),
          opacity: 1 - blast,
        }}
      >
        <Title
          text={count.toLocaleString("en-US").padStart(6, "0") + "+"}
          x={199}
          y={210}
          w={1190}
          h={306}
          color={orange}
        />
        <Title
          text="INSTALLATION PHOTOS"
          x={231}
          y={578}
          w={1135}
          h={94}
          reveal={p(t, 0.66, 1.14, pop)}
        />
      </div>
      <Strip t={t} side={1} />
      <Strip t={t} side={-1} />
      <Frame />
    </AbsoluteFill>
  );
}

function BatchReview({ t }: { t: number }) {
  const close = p(t, 1.67, 2.04, ease);
  return (
    <AbsoluteFill
      style={{
        background: cream,
        transform: pose(0, 0, 1 + 0.07 * t + 2.9 * close, -2 * t),
      }}
    >
      <AbsoluteFill
        style={{ background: cream, transform: pose(0, 0, 1.2, 0) }}
      />
      {range(9).map((i) => {
        const a = (i * Math.PI * 2) / 9,
          k = p(t, i * 0.009, 0.56 + i * 0.009, pop);
        return (
          <div
            key={i}
            style={{
              ...at(595, 307, 410, 286),
              background: "white",
              border: "10px solid white",
              boxShadow: "0 16px 45px #0e0a163d",
              transform: pose(
                Math.cos(a) * 795 * k,
                Math.sin(a) * 527 * k,
                0.75 + 0.25 * k,
                i * 40 + t * 11 + (random(i) - 0.5) * 25,
              ),
            }}
          >
            {image("film/rack" + (i % 8) + ".jpg", 410, 235)}
            <div style={{ ...at(8, 250), ...mono(18, ink) }}>
              IMG_{1981 + i} / OK
            </div>
          </div>
        );
      })}
      <div
        style={{
          ...at(0, 0, 1600, 900),
          transform: pose(0, 0, p(t, 0, 0.4, pop), 2),
        }}
      >
        <div
          style={{
            ...at(274, 149, 1052, 602),
            background: ink,
            boxShadow: "15px 15px 0 " + blue,
          }}
        />
        <Title x={323} y={193} w={946} h={111} text="MY APP REVIEWED THEM" />
        <div
          style={{
            ...at(220, 346, 1160, 197),
            background: orange,
            transform: pose(0, 0, p(t, 0.14, 0.42, pop), -3),
          }}
        >
          <Title
            x={33}
            y={28}
            w={1094}
            h={137}
            color={ink}
            text="IN UNDER 15 SECONDS"
          />
        </div>
        <Title
          x={379}
          y={597}
          w={842}
          h={103}
          text="PER 9-PHOTO BATCH."
          reveal={p(t, 0.23, 0.49, pop)}
        />
        <Star x={1342} y={136} r={94} count={14} t={t} color={sun} />
      </div>
    </AbsoluteFill>
  );
}
export function Hook() {
  const t = useTime();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: cream }}>
      {t < 0.46 ? (
        <AbsoluteFill style={{ background: ink }} />
      ) : t < 2.5 ? (
        <Count t={t} />
      ) : (
        <BatchReview t={t - 2.5} />
      )}
      {t < 0.68 && <Optics t={t} />}
      {t > 0.455 && t < 0.68 && (
        <AbsoluteFill
          style={{ background: cream, opacity: 0.95 * (1 - p(t, 0.455, 0.68)) }}
        />
      )}
    </AbsoluteFill>
  );
}

export function Portrait() {
  const t = useTime(),
    arrive = p(t, 0, 0.5, pop),
    leave = p(t, 2.14, 2.5, ease);
  const silhouette = { ...at(0, 0, 725, 992), filter: "url(#portrait-key)" };
  return (
    <AbsoluteFill style={{ background: orange, overflow: "hidden" }}>
      <svg width="0" height="0">
        <defs>
          <filter id="portrait-key" colorInterpolationFilters="sRGB">
            <feColorMatrix values=".35 .6 .05 0 0  .35 .6 .05 0 0  .35 .6 .05 0 0  4 0 -4 1 0" />
            <feComponentTransfer>
              {["R", "G", "B"].map((c) =>
                c === "R" ? (
                  <feFuncR
                    key={c}
                    type="linear"
                    slope="1.22"
                    intercept="-.08"
                  />
                ) : c === "G" ? (
                  <feFuncG
                    key={c}
                    type="linear"
                    slope="1.22"
                    intercept="-.08"
                  />
                ) : (
                  <feFuncB
                    key={c}
                    type="linear"
                    slope="1.22"
                    intercept="-.08"
                  />
                ),
              )}
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      <AbsoluteFill
        style={{ transform: pose(-560 * leave, 0, 1 + leave * 1.38) }}
      >
        <div
          style={{
            ...at(-125, -72, 1860, 1080),
            background:
              "radial-gradient(#46140955 1.45px,transparent 1.6px) 0 0 / 8px 8px",
            rotate: "-8deg",
          }}
        />
        <Star x={1212} y={467} r={654} color={sun} t={-0.52 * t} count={22} />
        <div
          style={{
            ...at(894, 42, 725, 992),
            transform: pose(
              510 * (1 - arrive) - 24 * t,
              70 * (1 - arrive),
              0.97 + 0.028 * t,
              5 - 2.3 * t,
            ),
            filter:
              "drop-shadow(-14px 0 0 #fff6df) drop-shadow(0 -10px 0 #fff6df) drop-shadow(18px 8px 0 #12121c)",
          }}
        >
          {image("my_icon.png", 725, 992, silhouette)}
        </div>
        <div style={{ ...at(86, 76), ...mono(29, ink) }}>
          JAKARTA, ID <span style={{ fontSize: 36 }}>✳</span>
        </div>
        <Title
          x={80}
          y={158}
          w={365}
          h={162}
          text="I'M"
          color={ink}
          reveal={arrive}
        />
        <Title
          x={73}
          y={352}
          w={851}
          h={232}
          text="GEMILANG"
          color={ink}
          reveal={p(t, 0.13, 0.58, pop)}
        />
        <svg style={at(0, 0, 1600, 900)}>
          <Wire
            d="M80 620Q346 581 855 613Q501 604 118 643"
            color={cream}
            progress={p(t, 0.45, 0.91)}
          />
          <Wire
            d="M526 234C618 115 804 190 717 254C632 319 626 93 938 200L865 142M938 200L841 231"
            width={13}
            color={ink}
            progress={p(t, 0.5, 1.3)}
          />
        </svg>
        <div
          style={{
            ...at(81, 700),
            padding: "18px 35px",
            ...label(52),
            background: blue,
            transform: pose(0, 0, p(t, 0.65, 0.98, pop), -3),
          }}
        >
          Data Analyst Intern at Huawei
        </div>
        <div
          style={{
            ...at(1388, 724, 130, 130),
            background: ink,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            transform: pose(0, 0, p(t, 1.02, 1.32, pop), 11),
          }}
        >
          <SignalMark size={70} t={t - 1.25} />
        </div>
      </AbsoluteFill>
      {leave > 0 && (
        <AbsoluteFill
          style={{
            background: ink,
            clipPath: "circle(" + leave * 121 + "% at 91% 89%)",
          }}
        />
      )}
    </AbsoluteFill>
  );
}
