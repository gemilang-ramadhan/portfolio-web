import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CSSProperties } from "react";
export const ink = "#111115",
  orange = "#ff5018",
  cream = "#fff6df",
  blue = "#1443ec",
  sun = "#ffca42";
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const at = (
  left: number,
  top: number,
  width?: number,
  height?: number,
): CSSProperties => ({ position: "absolute", left, top, width, height });
export function useTime() {
  return useCurrentFrame() / useVideoConfig().fps;
}
export const ease = Easing.bezier(0.74, 0.01, 0.22, 1);
export const pop = Easing.bezier(0.2, 1.05, 0.34, 1.09);
export const out = Easing.bezier(0.14, 0.84, 0.18, 1);
export const p = (t: number, a: number, b: number, e = out) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: e,
  });
export const pose = (x = 0, y = 0, s = 1, r = 0) =>
  "translate(" + x + "px," + y + "px) scale(" + s + ") rotate(" + r + "deg)";
export const label = (size: number, color = cream): CSSProperties => ({
  fontFamily: "DM",
  fontSize: size,
  letterSpacing: "-.047em",
  color,
  lineHeight: 1.06,
  whiteSpace: "nowrap",
});
export const mono = (size: number, color = cream): CSSProperties => ({
  fontFamily: "monospace",
  fontWeight: 700,
  fontSize: size,
  letterSpacing: ".045em",
  color,
  lineHeight: 1,
  whiteSpace: "nowrap",
});
export const image = (
  file: string,
  w: number,
  h: number,
  style: CSSProperties = {},
) => (
  <CanvasImage
    src={staticFile(file)}
    width={w}
    height={h}
    fit="cover"
    style={{ ...at(0, 0, w, h), ...style }}
  />
);
type HeadlineProps = {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  reveal?: number;
  outline?: boolean;
};
export function Title({
  x,
  y,
  w,
  h,
  text,
  color = cream,
  reveal = 1,
  outline = false,
}: HeadlineProps) {
  return (
    <div style={{ ...at(x, y, w, h), clipPath: "inset(-12% -8% -22% -8%)" }}>
      <svg
        width={w}
        height={h}
        style={{
          overflow: "visible",
          transform: pose(0, (1 - reveal) * h * 1.23),
        }}
      >
        <text
          x={0}
          y={h}
          fontFamily="Anton"
          fontSize={1.16 * h}
          letterSpacing="-.012em"
          fill={outline ? "none" : color}
          stroke={outline ? color : "none"}
          strokeWidth={3}
          textLength={w}
          lengthAdjust="spacingAndGlyphs"
        >
          {text}
        </text>
      </svg>
    </div>
  );
}
export function Star({
  x,
  y,
  r,
  t,
  color = orange,
  count = 12,
}: {
  x: number;
  y: number;
  r: number;
  t: number;
  color?: string;
  count?: number;
}) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      style={{ ...at(x - r, y - r, r * 2, r * 2), rotate: t * 40 + "deg" }}
    >
      {range(count).map((i) => (
        <rect
          key={i}
          x="-8"
          y="-98"
          width="16"
          height="103"
          fill={color}
          transform={"rotate(" + (i * 360) / count + ")"}
        />
      ))}
    </svg>
  );
}
export function SignalMark({
  size,
  t = 1,
  color = cream,
}: {
  size: number;
  t?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 27 29" fill={color}>
      {[15, 5, 0].map((y, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            10 * i +
            " 29) scale(1 " +
            p(t, i * 0.09, 0.43 + i * 0.09, pop) +
            ") translate(0 -29)"
          }
          d={"M0 " + (y + 6) + "l6-6V29H0Z"}
        />
      ))}
    </svg>
  );
}
export function Frame({ color = cream }: { color?: string }) {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {range(4).map((i) => (
        <svg
          key={i}
          width="36"
          height="36"
          style={at(i % 2 ? 1510 : 54, i < 2 ? 52 : 812)}
        >
          <path d="M1 18H35M18 1V35" stroke={color} strokeWidth={3} />
        </svg>
      ))}
    </AbsoluteFill>
  );
}
export function Wire({
  d,
  progress,
  width = 12,
  color = orange,
}: {
  d: string;
  progress: number;
  width?: number;
  color?: string;
}) {
  return (
    <path
      d={d}
      fill="none"
      pathLength="1"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - progress}
    />
  );
}
