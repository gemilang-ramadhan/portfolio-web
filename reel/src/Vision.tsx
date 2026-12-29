import { AbsoluteFill, staticFile } from "remotion";
import { Video } from "@remotion/media";
import {
  at,
  blue,
  cream,
  ease,
  image,
  ink,
  label,
  mono,
  orange,
  p,
  pop,
  pose,
  range,
  sun,
  Title,
  useTime,
  Wire,
} from "./art";

function DataThreads({ t }: { t: number }) {
  return (
    <svg width="1600" height="900" style={at(0, 0)}>
      {range(12).map((i) => {
        const spread = (i - 5.5) * 23;
        const d =
          "M-70 " +
          (1140 + spread) +
          " C370 " +
          (480 + spread) +
          " 545 " +
          (920 + spread) +
          " 804 " +
          (453 + spread) +
          " S1290 " +
          (58 + spread) +
          " 1740 " +
          (56 + spread);
        return (
          <Wire
            key={i}
            d={d}
            progress={p(t, 0.022 * i, 0.49 + 0.022 * i, ease)}
            width={15}
            color={[orange, sun, cream, blue][i % 4]}
          />
        );
      })}
    </svg>
  );
}
export function Network() {
  const t = useTime(),
    recede = p(t, 2.15, 2.55, ease);
  return (
    <AbsoluteFill style={{ background: ink }}>
      <Video
        name="Copper"
        src={staticFile("film/cable.mp4")}
        muted
        style={{
          width: "100%",
          height: "100%",
          filter: "contrast(1.19) saturate(1.12)",
        }}
      />
      <AbsoluteFill
        style={{ transform: pose(-820 * recede, 0), opacity: 1 - recede }}
      >
        <div
          style={{ ...at(84, 90), ...mono(35, sun), opacity: p(t, 0.49, 0.92) }}
        >
          NETWORK QUALITY
        </div>
        <Title
          text="I AUTOMATE"
          x={80}
          y={161}
          w={568}
          h={118}
          reveal={p(t, 0.47, 0.88)}
        />
        <Title
          text="REPORTS."
          x={77}
          y={298}
          w={613}
          h={166}
          reveal={p(t, 0.59, 0.98)}
          color={orange}
        />
        <div
          style={{
            ...at(85, 498),
            ...label(57),
            transform: pose(0, 0, p(t, 0.83, 1.19, pop), -2),
          }}
        >
          SQL Server + Python
        </div>
      </AbsoluteFill>
      <svg style={at(0, 0, 1600, 900)} opacity={1 - recede}>
        <Wire
          d="M80 604L232 604L266 566L295 625L331 594L438 594L458 575L475 612L511 575L530 575"
          progress={p(t, 1.14, 1.93)}
          color={orange}
          width={6}
        />
      </svg>
      {t > 2.26 && <DataThreads t={t - 2.26} />}
    </AbsoluteFill>
  );
}

function Bloom({ t }: { t: number }) {
  const outer = p(t, 0, 0.7, pop),
    inner = p(t, 0.2, 0.82, pop);
  return (
    <svg viewBox="-500 -500 1000 1000" style={at(0, 0, 1000, 1000)}>
      <defs>
        <g id="wing">
          <path
            d="M0 -29 Q-60 -76 -98 -202 C-158 -398 -13 -375 0 -496 C13 -375 158 -398 98 -202 Q60 -76 0 -29"
            stroke={cream}
            strokeWidth="6"
            fill={orange}
          />
          <path
            d="M0 -76 C-19 -145 -179 -293 0 -405C179 -293 19 -145 0 -76Z"
            fill={ink}
            stroke={sun}
            strokeWidth="5"
          />
          <path
            d="M0 -107C-4 -167 -128 -273 0 -378C128 -273 4 -167 0 -107Z"
            fill={blue}
            stroke={cream}
            strokeWidth="11"
            strokeDasharray="1 18"
            strokeLinecap="round"
          />
          <path
            d="M0 -129Q-23 -193 -44 -247Q-61 -297 0 -342Q61 -297 44 -247Q23 -193 0 -129"
            fill={sun}
          />
          <path d="M0 -188Q-62 -288 0 -320Q62 -288 0 -188" fill={ink} />
          <circle cy="-271" r="18" fill={orange} />
          <circle cy="-271" r="9" fill={cream} />
        </g>
        <g id="seed">
          <path
            d="M0 -41C-50 -122 -71 -183 0 -240C71 -183 50 -122 0 -41"
            fill={cream}
            stroke={ink}
            strokeWidth="8"
          />
          <path d="M0 -88Q-49 -158 0 -211Q49 -158 0 -88" fill={orange} />
          <circle cy="-168" r="12" fill={ink} />
        </g>
      </defs>
      <g
        transform={
          "rotate(" + (-80 + outer * 80 + t * 14) + ") scale(" + outer + ")"
        }
      >
        {range(8).map((i) => (
          <use key={i} href="#wing" transform={"rotate(" + i * 45 + ")"} />
        ))}
      </g>
      <g transform={"rotate(" + (22.5 - t * 21) + ") scale(" + inner + ")"}>
        {range(8).map((i) => (
          <use key={i} href="#seed" transform={"rotate(" + i * 45 + ")"} />
        ))}
      </g>
      <circle r={114 * inner} fill={ink} stroke={sun} strokeWidth="8" />
      <circle
        r={89 * inner}
        fill={orange}
        stroke={cream}
        strokeWidth="11"
        strokeDasharray="1 15"
        strokeLinecap="round"
      />
      <circle r={56 * inner} fill={ink} />
      <circle r={44 * inner} fill={sun} />
      <circle r={15 * inner} fill={ink} />
    </svg>
  );
}
function Phones({ t }: { t: number }) {
  return (
    <>
      {[2, 0, 1].map((i) => {
        const k = i - 1,
          a = p(t, 0.12 * i, 0.7 + 0.12 * i, pop),
          fan = p(t, 0.45, 0.99, pop);
        return (
          <div
            key={i}
            style={{
              ...at(1033, 147, 278, 627),
              transform: pose(
                k * 164 * fan,
                1030 * (1 - a) + 65 * Math.abs(k) + 14 * Math.sin(3 * t + i),
                i === 1 ? 1.07 : 0.81,
                k * 15 * fan - 5 + 2 * t,
              ),
              border: "11px solid #14151b",
              borderRadius: 40,
              overflow: "hidden",
              background: "white",
              boxShadow: "0 0 0 3px #ddd,0 25px 44px #0c0a3260",
            }}
          >
            {image("jejakbatik-scan.png", 1095, 761, {
              top: -67,
              left: -[86, 408, 731][i],
            })}
            <div
              style={{
                ...at(
                  0,
                  -170 + 920 * p(t, 0.5 + i * 0.11, 1.57 + i * 0.11, ease),
                  278,
                  179,
                ),
                background: "linear-gradient(transparent,#66fff49e)",
                borderBottom: "6px solid #89fff6",
              }}
            />
          </div>
        );
      })}
    </>
  );
}
export function Patterns() {
  const t = useTime(),
    burst = p(t, 0.57, 1.22, ease),
    side = p(t, 1.25, 1.88, ease),
    exit = p(t, 4.03, 4.5, ease);
  return (
    <AbsoluteFill style={{ background: ink, overflow: "hidden" }}>
      {t < 0.65 && (
        <AbsoluteFill
          style={{ transform: pose(1760 * p(t, 0, 0.61, ease), 0) }}
        >
          <DataThreads t={1} />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          background: blue,
          clipPath: "circle(" + burst * 79 + "% at 50% 50%)",
        }}
      />
      <div
        style={{
          ...at(300, -50, 1000, 1000),
          transform: pose(
            -789 * side,
            0,
            1.85 - 0.75 * burst + 0.29 * side,
            -105 * side,
          ),
        }}
      >
        <Bloom t={t} />
      </div>
      <div
        style={{
          ...at(0, 0, 1600, 900),
          clipPath: "inset(0 0 0 " + (100 - 93 * side) + "%)",
        }}
      >
        <AbsoluteFill
          style={{
            background: blue,
            clipPath: "polygon(17% 0,100% 0,100% 100%,7% 100%)",
          }}
        />
        <Title
          text="JEJAKBATIK"
          x={280}
          y={119}
          w={480}
          h={136}
          reveal={p(t, 1.36, 1.97, pop)}
        />
        <Title
          text="26"
          x={254}
          y={322}
          w={236}
          h={221}
          color={sun}
          reveal={p(t, 1.56, 2.05, pop)}
        />
        <Title
          text="BATIK"
          x={516}
          y={323}
          w={216}
          h={96}
          reveal={p(t, 1.68, 2.08)}
        />
        <Title
          text="PATTERNS"
          x={516}
          y={441}
          w={250}
          h={100}
          reveal={p(t, 1.79, 2.19)}
        />
        <div
          style={{ ...at(222, 630), ...label(51), opacity: p(t, 2.02, 2.44) }}
        >
          I trained the classifier
          <br />
          with TensorFlow.
        </div>
      </div>
      {t > 1.27 && <Phones t={t - 1.27} />}
      {exit > 0 && (
        <div
          style={{
            ...at(300, -50, 1000, 1000),
            transform: pose(175 * (1 - exit), 0, 23 * exit, exit * 135),
          }}
        >
          <Bloom t={t} />
        </div>
      )}
    </AbsoluteFill>
  );
}
