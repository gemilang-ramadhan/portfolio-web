import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";

const assets = "../dist/assets";
mkdirSync(assets + "/mobile", { recursive: true });
execFileSync("ffmpeg", [
  "-loglevel", "error", "-y", "-i", assets + "/showcase.mp4",
  "-vf", "scale=960:540:flags=lanczos", "-c:v", "libx264",
  "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p",
  "-movflags", "+faststart", "-c:a", "copy", assets + "/mobile/showcase.mp4",
], { stdio: "inherit" });
