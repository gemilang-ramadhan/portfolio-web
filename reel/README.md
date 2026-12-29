# Signal

This 24-second portfolio film is authored separately from the website. Use Node 22 and FFmpeg from this directory.

- `npm ci` installs the editing tools.
- `npm run dev` prepares the local portrait, fonts, app screens and LSS-01 positions and opens Remotion Studio.
- `node prepare.mjs && npm run lint` checks the sources with the current inputs.
- `npm run export` renders the 1600×900 film at 60 fps, its 960×540 mobile cut and a poster at 6.05 seconds. These replace the showcase files under `../dist/assets/`.

[Composition.tsx](src/Composition.tsx) times the edit to the original instrumental, shutter sounds and transition effects in `public/film/score.mp3`. [Intro.tsx](src/Intro.tsx) cuts from the aperture and film strips to Gemilang’s portrait. [Vision.tsx](src/Vision.tsx) connects the Ethernet plug, an original floral ornament and the JejakBatik screens. [Closing.tsx](src/Closing.tsx) pairs the LSS-01 model with the recorded route and its fixed obstacles. The hull profile, blue hatches and camera tower follow the supplied photographs. Beam and underwater geometry are estimated. The rack renders illustrate installation equipment. No customer photos are used.

## Rendering the 3D shots again

The rendered shots are included in `public/film`. Rebuild them only when changing the models, light or camera in [cycles](cycles). Blender 5.3 with Cycles and an NVIDIA GPU was used for the export. The script also supports CPU rendering. For a native Blender executable on the same system as the shell, run the following.

```sh
frames=$(mktemp -d)
for shot in equipment cable boat; do
  mkdir -p "$frames/$shot"
  blender -b --factory-startup -P "$PWD/cycles/stage.py" -- "$shot" "$frames/$shot"
done
bash cycles/encode.sh "$frames"
```

For Windows Blender invoked from WSL, convert both path arguments with `wslpath -w`. Append `proof` to a Blender command for a reduced preview in a separate folder. The full render uses eight equipment stills, 180 cable frames and 240 boat frames.

Keep the accessible dialog summary and player timing consistent with the film. Follow [site verification](../README.md#verification) after exporting.
