# SubmarineDashboard

A browser-based pilot telemetry dashboard for the MAKO human-powered submarine, showing the submarine's orientation (yaw, pitch, roll) as a live 3D model alongside depth readings.

| | |
|---|---|
| **What it is** | A Flask-served Three.js dashboard that visualises IMU orientation and depth for a submarine pilot |
| **Why it exists** | The pilot of a human-powered submarine has very limited visibility and needs orientation and depth at a glance |
| **Stack** | Python (Flask), JavaScript (Three.js, lil-gui), glTF 3D models |
| **My role** | I built the dashboard software as part of the MAKO submarine team |
| **Run it** | `pip install -r Backend/requirements.txt` → `python Backend/app.py` → open http://localhost:5000 |

> **About this repository:** This is a newly prepared publication copy. The original working folder had no Git history, so the history here starts at publication and does not reflect the original development timeline.

---

## Project context

MAKO is a human-powered submarine racing project. Inside the submarine, the pilot needs to know the vessel's attitude and depth without relying on outside visual references. This dashboard is the pilot-facing display: it turns orientation and depth values into a 3D model and readouts the pilot can understand at a glance.

The wider MAKO telemetry system translates raw sensor data from the following hardware into pilot information:

- **MPU-9250**: 9-axis IMU (gyroscope, accelerometer, magnetometer), used for yaw, pitch and roll
- **MS5837-30BA**: depth and pressure sensor
- **RPM sensor**: propulsion speed

The team's result was a 33% improvement over 2025.

## My contributions

- Built the Flask backend that serves the dashboard and 3D model assets, including the correct MIME type for USDZ models
- Built the Three.js frontend: scene, lighting, PBR rendering, orbit camera, and automatic scaling and centring of whatever model is loaded
- Mapped yaw, pitch and roll (degrees) onto the model's rotation, using YXZ rotation order so the angles apply in yaw → pitch → roll order
- Built the sensor panels: an MPU-9250 panel for orientation and a pressure-sensor panel for depth
- Wrote an earlier CSV-to-JSON processing script (`Backend/Process/processing.py`) for replaying logged time/speed data

## Key features

- Real-time 3D orientation view driven by yaw, pitch and roll
- Separate panels for IMU (MPU-9250) and depth (pressure sensor) data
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

On the submarine, the telemetry system uses the MPU-9250, the MS5837-30BA and an RPM sensor (see [Project context](#project-context)).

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

- **The live sensor link is not in this repository.** Here, yaw, pitch, roll and depth come from the on-screen sliders. The code that reads the MPU-9250, MS5837-30BA and RPM sensor is not included.
- **The "Telemetry Status: Connected" label is static text.** It does not reflect a real connection state.
- **The placeholder model is a car.** `main.js` loads `car.glb`. `submarine.usdz` is included, but Three.js's `GLTFLoader` cannot load USDZ; the submarine model would first need converting to GLB.
- **The depth readout target is missing.** The depth slider updates an element with id `depth-val`, which is not yet in `index.html`, so depth is shown only on the slider.
- **The RPM sensor is not displayed.** There is no RPM panel yet.
- **`processing.py` is not wired to any endpoint.** It was used in an earlier CSV-upload prototype and now runs only as a standalone script.
- **The server is for development only.** `app.py` runs with `debug=True` on `0.0.0.0` and CORS enabled for all origins. Do not expose it on an untrusted network.

## Credits and attribution

- **MAKO submarine team:** the submarine, its hardware and the wider telemetry system
- **3D models from Sketchfab** (licences as embedded in the model files):
  - `Frontend/models/car.glb`: "1999 Honda Civic Si" by [Ddiaz Design](https://sketchfab.com/ddiaz-design), [source](https://sketchfab.com/3d-models/1999-honda-civic-si-ce29e75eb129406f874e0423ab8869c3), licensed [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/)
  - `Frontend/models/submarine.usdz`: by [DigitalLife3D](https://sketchfab.com/DigitalLife3D), licensed [CC BY-NC 4.0](http://creativecommons.org/licenses/by-nc/4.0/)
- **Libraries:** [Three.js](https://threejs.org/) (MIT), [lil-gui](https://lil-gui.georgealways.com/) (MIT), [Flask](https://flask.palletsprojects.com/) (BSD-3-Clause), [flask-cors](https://github.com/corydolphin/flask-cors) (MIT)

## Licence

No open-source licence has been applied to the original code in this repository yet, so all rights are reserved. The 3D models remain under their own Creative Commons non-commercial licences listed above.
