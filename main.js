import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// --- Scene ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// --- Camera ---
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
// Start outside the door, eye height 5'5", 10' from door
camera.position.set(0, 4, 24);

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// --- Pointer Lock Controls (click to engage, mouse to look) ---
const controls = new PointerLockControls(camera, document.body);

document.addEventListener('click', () => {
    controls.lock();
});

// --- Movement ---
const moveState = { forward: false, backward: false, left: false, right: false, turnLeft: false, turnRight: false, up: false, down: false, tiltUp: false, tiltDown: false };
const moveSpeed = 8; // feet per second
const clock = new THREE.Clock();

const turnSpeed = 2; // radians per second
const minCameraY = 0; // Floor level

document.addEventListener('keydown', (e) => {
    // Tilt: Ctrl (Linux/Windows) or Alt/Option (macOS, where Ctrl+Arrow is
    // reserved by Mission Control and Spaces).
    if (e.ctrlKey || e.altKey) {
        e.preventDefault();
        switch (e.code) {
            case 'ArrowUp':   moveState.tiltUp = true; break;
            case 'ArrowDown': moveState.tiltDown = true; break;
        }
        return;
    }
    if (e.shiftKey) {
        switch (e.code) {
            case 'ArrowUp':    moveState.up = true; break;
            case 'ArrowDown':  moveState.down = true; break;
            case 'ArrowLeft':  moveState.left = true; break;
            case 'ArrowRight': moveState.right = true; break;
        }
        return;
    }
    switch (e.code) {
        case 'ArrowUp':    case 'KeyW': moveState.forward = true; break;
        case 'ArrowDown':  case 'KeyS': moveState.backward = true; break;
        case 'KeyA':                     moveState.left = true; break;
        case 'KeyD':                     moveState.right = true; break;
        case 'ArrowLeft':                moveState.turnLeft = true; break;
        case 'ArrowRight':               moveState.turnRight = true; break;
        case 'KeyZ':                     moveState.tiltUp = true; break;
        case 'KeyC':                     moveState.tiltDown = true; break;
        case 'KeyX':                     levelView(); break;
        case 'KeyE':                     moveState.up = true; break;
        case 'KeyQ':                     moveState.down = true; break;
    }
});

document.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'ArrowUp':   moveState.forward = false; moveState.up = false; moveState.tiltUp = false; break;
        case 'ArrowDown': moveState.backward = false; moveState.down = false; moveState.tiltDown = false; break;
        case 'KeyW':      moveState.forward = false; break;
        case 'KeyS':      moveState.backward = false; break;
        case 'KeyA':      moveState.left = false; break;
        case 'KeyD':      moveState.right = false; break;
        case 'ArrowLeft':  moveState.turnLeft = false; moveState.left = false; break;
        case 'ArrowRight': moveState.turnRight = false; moveState.right = false; break;
        case 'KeyZ':      moveState.tiltUp = false; break;
        case 'KeyC':      moveState.tiltDown = false; break;
        case 'KeyE':      moveState.up = false; break;
        case 'KeyQ':      moveState.down = false; break;
    }
});

// --- Lights ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 12, 8);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Light inside the room
const roomLight = new THREE.PointLight(0xfff5e6, 0.8, 20);
roomLight.position.set(0, 4.5, 0);
scene.add(roomLight);

// --- Materials ---
const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
const wallExteriorMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 });
const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5a27 });
const ceilingMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
const blueWallMaterial = new THREE.MeshStandardMaterial({ color: 0x6a9fd5 });

// --- Room: 7'3" wide (E-W) x 9'5" deep (N-S) ---
// West wall 6'9" tall, east wall 3'9" tall, ceiling slopes W to E
// Directions: -X = west, +X = east, -Z = north, +Z = south (door)
const roomWidth = 7.25;    // 7'3" (east-west)
const roomDepth = 9.417;   // 9'5" (north-south)
const westHeight = 6.75;   // 6'9"
const eastHeight = 3.75;   // 3'9"
const halfW = roomWidth / 2;
const halfD = roomDepth / 2;

// Ceiling height at any x position
function ceilingHeightAt(x) {
    return westHeight + (eastHeight - westHeight) * (x + halfW) / roomWidth;
}

// BackSide materials for shaped walls
const wallMaterialBack = new THREE.MeshStandardMaterial({ color: 0xd0d0d0, side: THREE.BackSide });
const wallExteriorMaterialBack = new THREE.MeshStandardMaterial({ color: 0x555555, side: THREE.BackSide });

// Ground plane (outside) — white with light blue 1' grid
const groundMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(100, 100, 0x88bbdd, 0x88bbdd);
grid.position.y = -0.005;
scene.add(grid);

const roomGrid = new THREE.GridHelper(12, 24, 0xf7d26a, 0xf7d26a);
roomGrid.position.y = 0.012;
roomGrid.position.z = -0.08;
roomGrid.material.transparent = true;
roomGrid.material.opacity = 0.45;
scene.add(roomGrid);

// Floor — interior faces up, exterior faces down
const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomWidth, roomDepth), floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const floorExt = new THREE.Mesh(new THREE.PlaneGeometry(roomWidth, roomDepth), wallExteriorMaterial);
floorExt.rotation.x = Math.PI / 2;
scene.add(floorExt);

// Sloped ceiling — west side at 6'9", east side at 3'9"
const ceilingGeo = new THREE.BufferGeometry();
ceilingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -halfW, westHeight, -halfD,  // 0: NW
     halfW, eastHeight, -halfD,  // 1: NE
     halfW, eastHeight,  halfD,  // 2: SE
    -halfW, westHeight,  halfD,  // 3: SW
]), 3));
ceilingGeo.setIndex([0, 1, 2, 0, 2, 3]); // interior (faces downward into room)
ceilingGeo.computeVertexNormals();
const ceiling = new THREE.Mesh(ceilingGeo, ceilingMaterial);
scene.add(ceiling);
const ceilingExt = new THREE.Mesh(ceilingGeo, wallExteriorMaterialBack);
scene.add(ceilingExt);

// West wall (x = -halfW) — 6'9" tall, with 2'6" x 6'6" door starting 1' from north wall
const westWallShape = new THREE.Shape();
westWallShape.moveTo(-halfD, 0);
westWallShape.lineTo(halfD, 0);
westWallShape.lineTo(halfD, westHeight);
westWallShape.lineTo(-halfD, westHeight);
westWallShape.lineTo(-halfD, 0);

// Door: 2'6" wide x 6'6" tall, starting 1' from north wall
const westDoorRight = halfD - 1;       // 1' from north edge
const westDoorLeft = halfD - 1 - 2.5;  // 2'6" wide
const westDoorHole = new THREE.Path();
westDoorHole.moveTo(westDoorLeft, 0);
westDoorHole.lineTo(westDoorRight, 0);
westDoorHole.lineTo(westDoorRight, 6.5);
westDoorHole.lineTo(westDoorLeft, 6.5);
westDoorHole.lineTo(westDoorLeft, 0);
westWallShape.holes.push(westDoorHole);

const westWallGeo = new THREE.ShapeGeometry(westWallShape);
const westWall = new THREE.Mesh(westWallGeo, wallMaterial);            // interior (+x)
westWall.rotation.y = Math.PI / 2;
westWall.position.set(-halfW, 0, 0);
scene.add(westWall);
const westWallExt = new THREE.Mesh(westWallGeo, wallExteriorMaterialBack); // exterior (-x)
westWallExt.rotation.y = Math.PI / 2;
westWallExt.position.set(-halfW, 0, 0);
scene.add(westWallExt);

// East wall (x = halfW) — rectangle, 3'9" tall
const eastWall = new THREE.Mesh(new THREE.PlaneGeometry(roomDepth, eastHeight), blueWallMaterial);
eastWall.rotation.y = -Math.PI / 2;
eastWall.position.set(halfW, eastHeight / 2, 0);
scene.add(eastWall);
const eastWallExt = new THREE.Mesh(new THREE.PlaneGeometry(roomDepth, eastHeight), wallExteriorMaterial);
eastWallExt.rotation.y = Math.PI / 2;
eastWallExt.position.set(halfW, eastHeight / 2, 0);
scene.add(eastWallExt);

// North wall (z = -halfD) — trapezoid: west 6'9", east 3'9"
const northWallShape = new THREE.Shape();
northWallShape.moveTo(-halfW, 0);
northWallShape.lineTo(halfW, 0);
northWallShape.lineTo(halfW, eastHeight);
northWallShape.lineTo(-halfW, westHeight);
northWallShape.lineTo(-halfW, 0);
const northWallGeo = new THREE.ShapeGeometry(northWallShape);
const northWall = new THREE.Mesh(northWallGeo, blueWallMaterial);   // interior (+z)
northWall.position.set(0, 0, -halfD);
scene.add(northWall);
const northWallExt = new THREE.Mesh(northWallGeo, wallExteriorMaterialBack); // exterior (-z)
northWallExt.position.set(0, 0, -halfD);
scene.add(northWallExt);

// South wall — removed (open)

// --- Shelves and boards ---
const shelfMaterial = new THREE.MeshStandardMaterial({ color: 0x9e7c4a, roughness: 0.7 });
const shelfThickness = 0.75 / 12;  // 0.75" = 0.0625'
const shelfDepth = 1;               // 12"

// --- Sloped ceiling cap shelf along north wall ---
const ceilingSlopeAngle = Math.atan((westHeight - eastHeight) / roomWidth);
const capShelfSpan = roomWidth / Math.cos(ceilingSlopeAngle);
const capShelfGeo = new THREE.BoxGeometry(capShelfSpan, shelfThickness, shelfDepth);
const capShelf = new THREE.Mesh(capShelfGeo, shelfMaterial);
capShelf.rotation.z = -ceilingSlopeAngle;
const capShelfCenterY = ceilingHeightAt(0) - (shelfThickness / 2) / Math.cos(ceilingSlopeAngle);
capShelf.position.set(0, capShelfCenterY, -halfD + shelfDepth / 2);
capShelf.castShadow = true;
capShelf.receiveShadow = true;
scene.add(capShelf);

// --- Vertical boards along north wall, equally spaced west to east ---
const boardCount = 5;
const boardInset = shelfThickness / 2;
const boardSpacing = (roomWidth - shelfThickness) / (boardCount - 1);
const boardPositions = [];
for (let i = 0; i < boardCount; i++) {
    boardPositions.push(-halfW + boardInset + i * boardSpacing);
}

for (const x of boardPositions) {
    const boardBottom = 6 / 12; // 6" off the floor
    const boardHeight = ceilingHeightAt(x) - boardBottom;
    const boardGeo = new THREE.BoxGeometry(shelfThickness, boardHeight, shelfDepth);
    const board = new THREE.Mesh(boardGeo, shelfMaterial);
    board.position.set(x, boardBottom + boardHeight / 2, -halfD + shelfDepth / 2);
    board.castShadow = true;
    board.receiveShadow = true;
    scene.add(board);
}

// --- Low horizontal board directly beneath verticals (top at 6") ---
const lowBoardTop = 6 / 12;
const lowBoardGeo = new THREE.BoxGeometry(roomWidth, shelfThickness, shelfDepth);
const lowBoard = new THREE.Mesh(lowBoardGeo, shelfMaterial);
lowBoard.position.set(0, lowBoardTop - shelfThickness / 2, -halfD + shelfDepth / 2);
lowBoard.castShadow = true;
lowBoard.receiveShadow = true;
scene.add(lowBoard);

// --- Vertical face panel under the low board (front edge) ---
const facePanelHeight = lowBoardTop - shelfThickness; // bottom of low board
const facePanelGeo = new THREE.BoxGeometry(roomWidth, facePanelHeight, shelfThickness);
const facePanel = new THREE.Mesh(facePanelGeo, shelfMaterial);
const facePanelRecess = 1 / 12; // 1" recess from front edge
facePanel.position.set(0, facePanelHeight / 2, -halfD + shelfDepth - shelfThickness / 2 - facePanelRecess);
facePanel.castShadow = true;
facePanel.receiveShadow = true;
scene.add(facePanel);

// --- Default view and inspection controls ---
const statusEl = document.querySelector('#status');
const resetButton = document.querySelector('#reset-view');
const gridButton = document.querySelector('#toggle-grid');

const defaultView = {
    label: 'Front view',
    position: new THREE.Vector3(0, 4.2, 17),
    target: new THREE.Vector3(0, 3, -halfD + 0.45),
};

function lookAtTarget(target) {
    camera.lookAt(target);
    camera.rotation.z = 0;
}

// Level the view: smoothly ease the Z/C tilt (pitch) back to horizontal,
// without moving or turning. The easing itself runs in the animation loop.
let leveling = false;

function levelView() {
    leveling = true;
}

function applyDefaultView() {
    if (controls.isLocked) controls.unlock();
    camera.position.copy(defaultView.position);
    lookAtTarget(defaultView.target);
    statusEl.textContent = defaultView.label;
}

resetButton.addEventListener('click', (event) => {
    event.stopPropagation();
    applyDefaultView();
});

gridButton.addEventListener('click', (event) => {
    event.stopPropagation();
    grid.visible = !grid.visible;
    roomGrid.visible = grid.visible;
    gridButton.classList.toggle('active', grid.visible);
});

applyDefaultView();

// --- Handle window resize ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animation loop ---
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const distance = moveSpeed * delta;

    if (moveState.forward) controls.moveForward(distance);
    if (moveState.backward) controls.moveForward(-distance);
    if (moveState.left) controls.moveRight(-distance);
    if (moveState.right) controls.moveRight(distance);
    if (moveState.turnLeft) camera.rotation.y += turnSpeed * delta;
    if (moveState.turnRight) camera.rotation.y -= turnSpeed * delta;
    if (moveState.up) camera.position.y += distance;
    if (moveState.down) camera.position.y -= distance;
    if (moveState.tiltUp) { camera.rotation.x += turnSpeed * delta; leveling = false; }
    if (moveState.tiltDown) { camera.rotation.x -= turnSpeed * delta; leveling = false; }

    // Ease pitch (and any roll) back to level when leveling is active.
    if (leveling) {
        const t = 1 - Math.exp(-delta * 12); // framerate-independent easing
        camera.rotation.x += (0 - camera.rotation.x) * t;
        camera.rotation.z += (0 - camera.rotation.z) * t;
        if (Math.abs(camera.rotation.x) < 0.0005 && Math.abs(camera.rotation.z) < 0.0005) {
            camera.rotation.x = 0;
            camera.rotation.z = 0;
            leveling = false;
        }
    }

    camera.position.y = Math.max(camera.position.y, minCameraY);

    renderer.render(scene, camera);
}

animate();
