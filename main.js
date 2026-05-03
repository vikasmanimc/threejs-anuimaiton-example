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
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffd700, 2, 50);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// --- Load Krishna Art ---
const krishnaTexture = textureLoader.load('krishna.png', (texture) => {
    // Once texture is loaded, hide loader
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 800);
    }
});

// Create Plane for the artwork
const geometry = new THREE.PlaneGeometry(16, 9);
const material = new THREE.MeshBasicMaterial({ 
    map: krishnaTexture,
    transparent: true,
    side: THREE.DoubleSide 
});
const krishnaMesh = new THREE.Mesh(geometry, material);
krishnaMesh.position.z = -5;
scene.add(krishnaMesh);

// --- Floating Particles (Divine Sparks) ---
const particlesCount = 1500;
const positions = new Float32Array(particlesCount * 3);
const colors = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i += 3) {
    // Position
    positions[i] = (Math.random() - 0.5) * 40;
    positions[i + 1] = (Math.random() - 0.5) * 40;
    positions[i + 2] = (Math.random() - 0.5) * 20 - 5;

    // Color (Gold to White)
    colors[i] = 1.0; // R
    colors[i + 1] = 0.8 + Math.random() * 0.2; // G
    colors[i + 2] = 0.5 + Math.random() * 0.5; // B
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.05,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

// --- Aura/Glow Effect ---
const auraGeometry = new THREE.RingGeometry(8, 10, 64);
const auraMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd700,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
});
const aura = new THREE.Mesh(auraGeometry, auraMaterial);
aura.position.z = -5.1;
scene.add(aura);

camera.position.z = 5;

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

    // Parallax Effect
    krishnaMesh.rotation.y = mouse.x * 0.1;
    krishnaMesh.rotation.x = -mouse.y * 0.1;
    
    camera.position.x = mouse.x * 0.5;
    camera.position.y = mouse.y * 0.5;
    camera.lookAt(scene.position);

    // Subtle Breathing Animation
    const scale = 1 + Math.sin(elapsedTime * 0.5) * 0.02;
    krishnaMesh.scale.set(scale, scale, 1);

    // Animate Particles
    particles.rotation.y = elapsedTime * 0.05;
    particles.rotation.x = elapsedTime * 0.02;

    // Animate Aura
    aura.rotation.z = elapsedTime * 0.1;
    aura.scale.set(1 + Math.sin(elapsedTime) * 0.05, 1 + Math.sin(elapsedTime) * 0.05, 1);

    renderer.render(scene, camera);
}

animate();

// UI Interaction
document.getElementById('explore-btn').addEventListener('click', () => {
    // Zoom in effect
    const startZ = camera.position.z;
    const targetZ = 3;
    let progress = 0;
    
    const zoom = () => {
        progress += 0.01;
        if (progress < 1) {
            camera.position.z = startZ + (targetZ - startZ) * progress;
            requestAnimationFrame(zoom);
        }
    };
    zoom();
    
    // Hide UI box
    document.querySelector('.content-box').style.opacity = '0';
    document.querySelector('.content-box').style.pointerEvents = 'none';
});
