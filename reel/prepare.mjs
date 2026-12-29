import { copyFileSync } from "node:fs";
for (const path of [
  "fonts/dm-sans-medium.ttf",
  "fonts/dm-sans-bold.ttf",
  "my_icon.png",
  "jejakbatik-scan.png",
]) {
  copyFileSync("../dist/assets/" + path, "public/" + path.split("/").pop());
}
copyFileSync("../src/trajectory.json", "src/trajectory.json");
