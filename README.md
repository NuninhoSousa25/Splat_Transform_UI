# Splat Transform UI

A graphical user interface for [splat-transform](https://github.com/playcanvas/splat-transform) v0.11.0 - a CLI tool for 3D Gaussian splat format conversion and transformation.

## Features

### Convert Tab
- Convert between multiple splat file formats:
  - Input: PLY, Compressed PLY, SPLAT, KSPLAT, SPZ, SOG
  - Output: PLY, Compressed PLY, CSV, SOG, HTML Viewer
- Simple drag-and-drop interface
- Auto-suggests output paths

### Clean Tab
- **Filtering Operations**:
  - Filter NaN values (v0.11.0)
  - Box filter - remove splats outside a bounding box (v0.11.0)
  - Sphere filter - remove splats outside a sphere (v0.11.0)

- **Transform Operations**:
  - Translation (x, y, z)
  - Rotation (x, y, z in degrees)
  - Scale (uniform or per-axis)

### Generate Tab
- **Flexible Generator Input:**
  - **Enter a path:** Type the path to a generator script in the "Generator Script" input field.
  - **Paste code:** Paste your generator code directly into the text area.
- Pass custom parameters to generators.
- Optional HTML viewer generation.

## Installation

```bash
cd ui
npm install
```

## Running the UI

```bash
npm start
```

For development with DevTools:
```bash
npm run dev
```

## Project Structure

```
splat transform/
├── splat-transform-tool/    # Core CLI tool (v0.11.0)
├── experiments/             # Your work
│   ├── generators/         # Custom .mjs generators
│   ├── outputs/           # Generated .ply files
│   ├── viewers/           # Generated .html viewers
│   ├── results/           # Screenshots
│   └── docs/              # Documentation
└── ui/                     # This Electron app
    ├── main.js
    ├── preload.js
    ├── renderer.js
    ├── index.html
    └── styles.css
```

## Usage Examples

### Converting Files
1. Click **Convert** tab
2. Browse for input file (e.g., `model.ply`)
3. Select output format (e.g., HTML)
4. Click **Convert**

### Cleaning & Transforming
1. Click **Clean** tab
2. Select input file
3. Enable filters or transforms:
   - Filter NaN: Remove invalid values
   - Box filter: Enter min/max coordinates (e.g., `-5,-5,-5` to `5,5,5`)
   - Sphere filter: Enter center and radius
   - Transform: Enter translation/rotation/scale values
4. Click **Apply Operations**

### Generating Splats
1. Click **Generate** tab
2. Either type the path to a `.mjs` file, browse for one, or paste the code into the text area.
3. Choose output location
4. Add parameters (optional): `count=50000,radius=2.0,color=red`
5. Check "Generate HTML viewer" to create an interactive viewer
6. Click **Generate**

## Generator Parameters

Example generators and their parameters:

**gen_cactus.mjs**:
```
count=40000,mainHeight=3.0,armCount=2,flower=true
```

**gen_rocket_v2.mjs**:
```
count=60000,height=5.0,finCount=4,flameHeight=1.8
```

**gen_snowman.mjs**:
```
count=20000,baseRadius=1.2
```

## Version Tracking

The UI displays its own version in the header.

**Current Version**: v2.0.0

## License

MIT
