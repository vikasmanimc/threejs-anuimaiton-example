import * as THREE from 'three';

// --- Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById('canvas-container').appendChild(renderer.domElement);

// --- Constants ---
const textureLoader = new THREE.TextureLoader();
const mouse = { x: 0, y: 0 };
const targetMouse = { x: 0, y: 0 };

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x4a90e2, 2, 50);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// --- Galaxy Configuration ---
const parameters = {
    count: 100000,
    size: 0.015,
    radius: 12,
    branches: 4,
    spin: 1.5,
    randomness: 0.3,
    randomnessPower: 4,
    insideColor: '#ff6030',
    outsideColor: '#1b3984'
};

let geometry = null;
let material = null;
let points = null;

const generateGalaxy = () => {
    // Destroy old galaxy if it exists
    if (points !== null) {
        geometry.dispose();
        material.dispose();
        scene.remove(points);
    }

    geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);

    const colorInside = new THREE.Color(parameters.insideColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);

    for (let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;

        // Position
        const radius = Math.random() * parameters.radius;
        const spinAngle = radius * parameters.spin;
        const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

        const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
        positions[i3 + 1] = randomY;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

        // Color
        const mixedColor = colorInside.clone();
        mixedColor.lerp(colorOutside, radius / parameters.radius);

        colors[i3] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    material = new THREE.PointsMaterial({
        size: parameters.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    points = new THREE.Points(geometry, material);
    scene.add(points);

    // Hide loader
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 800);
    }
};

generateGalaxy();

// --- Background Stars ---
const backgroundStarsCount = 2000;
const bgPositions = new Float32Array(backgroundStarsCount * 3);

for (let i = 0; i < backgroundStarsCount * 3; i++) {
    bgPositions[i] = (Math.random() - 0.5) * 100;
}

const bgGeometry = new THREE.BufferGeometry();
bgGeometry.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));

const bgMaterial = new THREE.PointsMaterial({
    size: 0.05,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.5
});

const backgroundStars = new THREE.Points(bgGeometry, bgMaterial);
scene.add(backgroundStars);

camera.position.z = 15;
camera.position.y = 8;
camera.lookAt(0, 0, 0);

// --- Interaction ---
window.addEventListener('mousemove', (event) => {
    targetMouse.x = (event.clientX / window.innerWidth - 0.5) * 2;
    targetMouse.y = -(event.clientY / window.innerHeight - 0.5) * 2;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Smooth Mouse Movement
    mouse.x += (targetMouse.x - mouse.x) * 0.05;
    mouse.y += (targetMouse.y - mouse.y) * 0.05;

    // Rotate Galaxy
    if (points) {
        points.rotation.y = elapsedTime * 0.1;
    }

    // Parallax Camera movement
    camera.position.x += (mouse.x * 5 - camera.position.x) * 0.05;
    camera.position.y += (-mouse.y * 5 + 8 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

animate();

// UI Interaction
document.getElementById('explore-btn').addEventListener('click', () => {
    // Zoom in effect
    const startZ = camera.position.z;
    const targetZ = 5;
    const startY = camera.position.y;
    const targetY = 2;
    
    let progress = 0;
    const zoom = () => {
        progress += 0.01;
        if (progress < 1) {
            camera.position.z = startZ + (targetZ - startZ) * progress;
            camera.position.y = startY + (targetY - startY) * progress;
            requestAnimationFrame(zoom);
        }
    };
    zoom();
    
    // Hide UI box
    document.querySelector('.content-box').style.opacity = '0';
    document.querySelector('.content-box').style.pointerEvents = 'none';
});
