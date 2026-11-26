# SubmarineDashboard

A browser-based telemetry dashboard **prototype** for the MAKO human-powered submarine, built with Python, Flask and Three.js. It shows the submarine's orientation (yaw, pitch, roll) on a 3D model, with an IMU panel and a depth panel.

> **Live sensor ingestion is not included.** In this repository, every value comes from **simulated on-screen inputs** (sliders). This is not a complete operational submarine telemetry system; see [Known limitations](#known-limitations).

| | |
|---|---|
| **What it is** | A Flask-served Three.js dashboard prototype that visualises IMU orientation and depth from simulated inputs |
| **Why it exists** | The pilot of a human-powered submarine has very limited visibility and needs orientation and depth at a glance |
| **Stack** | Python (Flask), JavaScript (Three.js, lil-gui), glTF 3D models |
| **My role** | I built this dashboard prototype as part of the MAKO submarine team |
| **Run it** | `pip install -r Backend/requirements.txt` → `python Backend/app.py` → open http://localhost:5000 |

> **About this repository:** This is a newly prepared publication copy. The original working folder had no Git history, so the history here starts at publication and does not reflect the original development timeline.

---

## What this repository contains, and what it doesn't

| | Status |
|---|---|
| **Implemented here** | Flask server for the page and model assets; Three.js 3D view with orbit camera; yaw/pitch/roll mapped to model rotation; MPU-9250 and pressure-sensor panels driven by simulated inputs; standalone CSV-to-JSON utility |
| **Prototype only** | The sensor panels take values from on-screen sliders, not from sensors; a car model stands in for the submarine; the connection label is static |
| **Wider MAKO hardware integration (not in this repository)** | The submarine's telemetry system reads an MPU-9250 9-axis IMU, an MS5837-30BA depth and pressure sensor and an RPM sensor. That ingestion code is not published here |
| **Remaining limitations** | See [Known limitations](#known-limitations) |

## Project context

MAKO is a human-powered submarine racing project. Inside the submarine, the pilot needs to know the vessel's attitude and depth without relying on outside visual references. This prototype explores the pilot-facing display: it turns orientation and depth values into a 3D model and readouts that are quick to read.

The MAKO team placed 3rd at eISR 2026 in Best Run, Best Speed and Best Time. That is a whole-team result for the submarine, not an outcome of this dashboard alone.

## My contributions

- Built the Flask backend that serves the dashboard and 3D model assets, including the correct MIME type for USDZ models
- Built the Three.js frontend: scene, lighting, PBR rendering, orbit camera, and automatic scaling and centring of whatever model is loaded
- Mapped yaw, pitch and roll (degrees) onto the model's rotation, using YXZ rotation order so the angles apply in yaw → pitch → roll order
- Built the simulated-input sensor panels: an MPU-9250 panel for orientation and a pressure-sensor panel for depth
- Wrote a CSV-to-JSON processing script (`Backend/Process/processing.py`) for replaying logged time/speed data; it runs standalone

## Key features (prototype)

- 3D orientation view driven by yaw, pitch and roll from simulated inputs
- Separate panels for IMU (MPU-9250) and depth (pressure sensor) values
- Automatic model normalisation, so any glTF/GLB model is scaled to a consistent size and rotates about its centre
- Orbit camera controls for inspecting the model from any angle
- Single-command local server: the dashboard and its assets are served from one Flask process

## System architecture

```text
┌───────────────────────── Browser ─────────────────────────┐
│  index.html ── import map (three@0.160.0, lil-gui@0.19)   │
│      │                                                    │
│  main.js                                                  │
│   ├─ Three.js scene, camera, lights, OrbitControls        │
│   ├─ GLTFLoader → auto-scale + centre model → subGroup    │
│   ├─ sensorData { yaw, pitch, roll, depth }               │
│   │    ├─ MPU-9250 panel  → updateRotation() → subGroup   │
│   │    └─ Pressure panel  → depth readout                 │
│   └─ render loop (requestAnimationFrame)                  │
└───────────────▲───────────────────────────────────────────┘
                │ HTTP (port 5000)
┌───────────────┴──────── Backend/app.py (Flask) ───────────┐
│  GET /                    → Frontend/index.html           │
│  GET /Frontend/<path>     → JS and 3D model files         │
└───────────────────────────────────────────────────────────┘

Backend/Process/processing.py  (standalone utility)
  CSV (Time, Speed) → JSON array of { time, speed }
```

## Hardware requirements

None are needed to run this repository. In this version, the dashboard's values come from the on-screen controls, so it runs on any computer with a WebGL-capable browser.

The submarine's own telemetry system uses an MPU-9250, an MS5837-30BA and an RPM sensor; that integration is not part of this repository.

## Software requirements

- Python 3.10 or later
- A modern browser with WebGL (Chrome, Edge, Firefox)
- Internet access on first load: Three.js and lil-gui are loaded from the unpkg and jsDelivr CDNs

Python dependencies (`Backend/requirements.txt`):

| Package | Version |
|---|---|
| Flask | 3.1.2 |
| flask-cors | 6.0.2 |

## Setup and execution

**Windows (PowerShell)**

```powershell
git clone https://github.com/testWhale/SubmarineDashboard.git
cd SubmarineDashboard
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r Backend\requirements.txt
python Backend\app.py
```

**macOS / Linux**

```bash
git clone https://github.com/testWhale/SubmarineDashboard.git
cd SubmarineDashboard
python3 -m venv .venv
source .venv/bin/activate
pip install -r Backend/requirements.txt
python Backend/app.py
```

Then open http://localhost:5000. Use the **MPU-9250 Sensor Data** sliders (top left) to rotate the model and the **Pressure Sensor Data** slider (top right) to set depth.

**Replaying logged data with the CSV utility**

```bash
python Backend/Process/processing.py TestingCSV/Performance.csv
```

This prints the CSV rows as a JSON array of `{ "time": ..., "speed": ... }`.

### Setup verification

I checked these steps on Python 3 with the pinned dependencies:

- `GET /` returns the dashboard page (HTTP 200)
- `GET /Frontend/main.js` returns the script (HTTP 200)
- `GET /Frontend/models/car.glb` is served as `model/gltf-binary`
- `GET /Frontend/models/submarine.usdz` is served as `model/vnd.usdz+zip`
- `processing.py` converts `TestingCSV/Performance.csv` into JSON

## Known limitations

- **Simulated sensor inputs.** Yaw, pitch, roll and depth come from on-screen sliders. No sensor data is read; the code that reads the MPU-9250, MS5837-30BA and RPM sensor is not in this repository.
- **Placeholder car model.** `main.js` loads `car.glb`. `submarine.usdz` is included, but Three.js's `GLTFLoader` cannot load USDZ, so the submarine model would first need converting to GLB.
- **Static connection-status label.** "Telemetry Status: Connected" is fixed text and does not reflect any real connection.
- **No dedicated depth readout.** The depth slider updates an element with id `depth-val`, which does not exist in `index.html`, so depth appears only on the slider.
- **No rotational speed (RPM) panel.** RPM data is not displayed.
- **Standalone CSV processing.** `Backend/Process/processing.py` is not connected to any endpoint and runs only as a separate script.
- **Development-only Flask configuration.** `app.py` runs with `debug=True` on `0.0.0.0`, with CORS enabled for all origins. Do not expose it on an untrusted network.

## Credits and attribution

- **MAKO submarine team:** the submarine, its hardware and the wider telemetry system
- **3D models from Sketchfab** (licences as embedded in the model files):
  - `Frontend/models/car.glb`: "1999 Honda Civic Si" by [Ddiaz Design](https://sketchfab.com/ddiaz-design), [source](https://sketchfab.com/3d-models/1999-honda-civic-si-ce29e75eb129406f874e0423ab8869c3), licensed [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/)
  - `Frontend/models/submarine.usdz`: by [DigitalLife3D](https://sketchfab.com/DigitalLife3D), licensed [CC BY-NC 4.0](http://creativecommons.org/licenses/by-nc/4.0/)
- **Libraries:** [Three.js](https://threejs.org/) (MIT), [lil-gui](https://lil-gui.georgealways.com/) (MIT), [Flask](https://flask.palletsprojects.com/) (BSD-3-Clause), [flask-cors](https://github.com/corydolphin/flask-cors) (MIT)

## Licence

No open-source licence has been applied to the original code in this repository yet, so all rights are reserved. The 3D models remain under their own Creative Commons non-commercial licences listed above.
