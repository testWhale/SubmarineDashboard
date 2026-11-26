import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GUI } from 'lil-gui';

/**
 * 1. SCENE SETUP
 */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000b14); // Dark Navy Blue

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(8, 5, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
// PBR settings for realistic submarine textures
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

/**
 * 2. LIGHTING & ENVIRONMENT
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
sunLight.position.set(5, 10, 7);
scene.add(sunLight);

// PMREM Generator creates reflections needed for GLB metal materials
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new THREE.Scene()).texture;

// Visual orientation aids
scene.add(new THREE.GridHelper(20, 20, 0x00ffcc, 0x002233));
scene.add(new THREE.AxesHelper(5));

/**
 * 3. GUI SECTION 3: 3D MODEL LOADER
 */
let submarine;
const subGroup = new THREE.Group(); // Used for centered rotation
scene.add(subGroup);

const loader = new GLTFLoader();

// PATH: Ensure your file is at /Frontend/models/submarine.glb
loader.load(
    '/Frontend/models/car.glb',
    (gltf) => {
        submarine = gltf.scene;

        // AUTO-SCALE AND CENTER
        const box = new THREE.Box3().setFromObject(submarine);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 6 / maxDim; // Normalize to 6 units
        submarine.scale.set(scale, scale, scale);

        // Pivot around the geometric center
        submarine.position.sub(center.multiplyScalar(scale));

        submarine.rotation.order = 'YXZ'; // Yaw, Pitch, Roll
        subGroup.add(submarine);

        console.log("SUCCESS: Submarine GLB Loaded.", size);
    },
    (xhr) => {
        const percent = (xhr.loaded / xhr.total * 100).toFixed(0);
        console.log(`Loading: ${percent}%`);
    },
    (error) => {
        console.error("LOADER ERROR: Ensure file is at /Frontend/models/submarine.glb", error);
    }
);

/**
 * 4. GUI & STATE MANAGEMENT
 */
const sensorData = {
    yaw: 0,
    pitch: 0,
    roll: 0,
    depth: 0.0
};

// --- GUI SECTION 1: MPU-9250 Sensor Info (Top Left) ---
const mpuGui = new GUI({ title: 'MPU-9250 Sensor Data', autoPlace: false });
document.body.appendChild(mpuGui.domElement);
Object.assign(mpuGui.domElement.style, { position: 'absolute', top: '10px', left: '10px' });

mpuGui.add(sensorData, 'yaw', -180, 180).name('Yaw').onChange(updateRotation);
mpuGui.add(sensorData, 'pitch', -90, 90).name('Pitch').onChange(updateRotation);
mpuGui.add(sensorData, 'roll', -180, 180).name('Roll').onChange(updateRotation);

// --- GUI SECTION 2: Pressure Sensor Info (Top Right) ---
const pressGui = new GUI({ title: 'Pressure Sensor Data', autoPlace: false });
document.body.appendChild(pressGui.domElement);
Object.assign(pressGui.domElement.style, { position: 'absolute', top: '10px', right: '10px' });

pressGui.add(sensorData, 'depth', 0, 1000).name('Depth (m)').onChange(val => {
    const el = document.getElementById('depth-val');
    if (el) el.innerText = val.toFixed(1);
});

function updateRotation() {
    if (subGroup) {
        // Map degrees to radians
        subGroup.rotation.y = THREE.MathUtils.degToRad(sensorData.yaw);
        subGroup.rotation.x = THREE.MathUtils.degToRad(sensorData.pitch);
        subGroup.rotation.z = THREE.MathUtils.degToRad(sensorData.roll);
    }
}

/**
 * 5. ANIMATION LOOP
 */
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
