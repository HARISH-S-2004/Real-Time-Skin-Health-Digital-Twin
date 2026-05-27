// ========================================
// 3D Visualization using Three.js
// ========================================

let scene, camera, renderer, model;
let currentView = 'front';
let isRotating = false;

function init3DViewer() {
    const container = document.getElementById('threeDViewer');
    if (!container) return;

    // Setup scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f0f1e);

    // Setup camera
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 5;

    // Setup renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x667eea, 1, 100);
    pointLight.position.set(0, 2, 2);
    scene.add(pointLight);

    // Create placeholder face mesh
    createPlaceholderMesh();

    // Animation loop
    animate();

    // Handle resize
    window.addEventListener('resize', onWindowResize);
}

function createPlaceholderMesh() {
    // Create a simple sphere as placeholder for face
    const geometry = new THREE.SphereGeometry(1.5, 32, 32);

    // Create material with gradient-like effect
    const material = new THREE.MeshPhongMaterial({
        color: 0xf5cba7,
        emissive: 0x442211,
        specular: 0x333333,
        shininess: 30,
        flatShading: false
    });

    model = new THREE.Mesh(geometry, material);
    scene.add(model);

    // Add wireframe overlay for tech look
    const wireframeGeometry = new THREE.EdgesGeometry(geometry);
    const wireframeMaterial = new THREE.LineBasicMaterial({
        color: 0x667eea,
        transparent: true,
        opacity: 0.3
    });
    const wireframe = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
    model.add(wireframe);

    // Add analysis points
    addAnalysisPoints();
}

function addAnalysisPoints() {
    // Add glowing points for skin analysis locations
    const pointGeometry = new THREE.SphereGeometry(0.05, 16, 16);
    const pointMaterial = new THREE.MeshBasicMaterial({
        color: 0x667eea,
        emissive: 0x667eea,
        emissiveIntensity: 2
    });

    const positions = [
        [0, 0.5, 1.4],    // Forehead
        [-0.5, 0, 1.4],   // Left cheek
        [0.5, 0, 1.4],    // Right cheek
        [0, -0.3, 1.5],   // Nose
        [0, -0.8, 1.3]    // Chin
    ];

    positions.forEach(pos => {
        const point = new THREE.Mesh(pointGeometry, pointMaterial.clone());
        point.position.set(...pos);
        model.add(point);

        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(0.08, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x667eea,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.copy(point.position);
        model.add(glow);
    });
}

function animate() {
    requestAnimationFrame(animate);

    if (model) {
        if (isRotating) {
            model.rotation.y += 0.005;
        }

        // Slight floating animation
        model.position.y = Math.sin(Date.now() * 0.001) * 0.1;
    }

    renderer.render(scene, camera);
}

function change3DView(view) {
    if (!model) return;

    currentView = view;
    isRotating = false;

    const duration = 1000;
    const startRotation = model.rotation.y;
    let targetRotation = 0;

    switch (view) {
        case 'front':
            targetRotation = 0;
            break;
        case 'side':
            targetRotation = Math.PI / 2;
            break;
        case 'rotate':
            isRotating = true;
            return;
    }

    // Smooth rotation animation
    const startTime = Date.now();
    function animateRotation() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function
        const eased = 1 - Math.pow(1 - progress, 3);

        model.rotation.y = startRotation + (targetRotation - startRotation) * eased;

        if (progress < 1) {
            requestAnimationFrame(animateRotation);
        }
    }
    animateRotation();
}

function onWindowResize() {
    const container = document.getElementById('threeDViewer');
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

function render3DModel(analysisData) {
    // Initialize viewer if not already done
    if (!scene) {
        init3DViewer();
    }

    // In a real implementation, this would:
    // 1. Process the facial landmarks from the image
    // 2. Create a detailed 3D mesh from the 2D image
    // 3. Apply skin texture mapping
    // 4. Highlight problem areas based on analysis
    // 5. Show improvement suggestions as overlay

    console.log('Rendering 3D model with analysis data:', analysisData);

    // For demo, just show the placeholder mesh
    const placeholder = document.querySelector('.three-d-placeholder');
    if (placeholder) {
        placeholder.style.display = 'none';
    }
}

// Initialize when the scan section becomes active
document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target.classList.contains('content-section') &&
                mutation.target.id === 'scan-section' &&
                mutation.target.classList.contains('active') &&
                !scene) {
                setTimeout(() => init3DViewer(), 100);
            }
        });
    });

    const scanSection = document.getElementById('scan-section');
    if (scanSection) {
        observer.observe(scanSection, { attributes: true, attributeFilter: ['class'] });
    }
});
