// 3D Face Viewer using Three.js
class FaceViewer3D {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error('Container not found:', containerId);
            return;
        }

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.faceMesh = null;
        this.controls = null;
        this.animationId = null;

        this.init();
    }

    init() {
        // Clear placeholder
        while (this.container.firstChild) {
            this.container.removeChild(this.container.firstChild);
        }

        this.statusDiv = document.createElement('div');
        this.statusDiv.style.position = 'absolute';
        this.statusDiv.style.top = '10px';
        this.statusDiv.style.left = '10px';
        this.statusDiv.style.color = '#fff';
        this.statusDiv.style.background = 'rgba(0, 0, 0, 0.7)';
        this.statusDiv.style.padding = '8px 12px';
        this.statusDiv.style.borderRadius = '5px';
        this.statusDiv.style.fontFamily = 'monospace';
        this.statusDiv.style.zIndex = '1000';
        this.container.appendChild(this.statusDiv);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xdcecf5);

        const width = this.container.clientWidth || 1;
        const height = this.container.clientHeight || 500;
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        this.camera.position.z = 5; // Closer start

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.container.appendChild(this.renderer.domElement);

        // CONTROLS - ENABLE MOUSE INTERACTION
        if (typeof THREE.OrbitControls !== 'undefined') {
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
        }

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
        dirLight.position.set(5, 10, 7);
        this.scene.add(dirLight);

        // Debug Grid
        this.scene.add(new THREE.GridHelper(10, 10));

        // Initial Status
        this.statusDiv.innerHTML = 'Initializing 3D Environment...';

        // Load Default Model (Placeholder)
        this.createFaceGeometry();

        if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(() => this.onWindowResize()).observe(this.container);
        } else {
            window.addEventListener('resize', () => this.onWindowResize());
        }

        this.animate();
    }

    createFaceGeometry() {
        try {
            if (typeof THREE.GLTFLoader === 'undefined') {
                throw new Error("GLTFLoader not loaded");
            }

            const loader = new THREE.GLTFLoader();

            // Load Model with Timeout
            const timeoutId = setTimeout(() => {
                console.warn("Model loading timed out!");
                this.statusDiv.innerHTML = "Loading took too long. Using generated wireframe.";
                this.createFallbackGeometry();
            }, 5000); // 5 seconds timeout for better UX

            this.statusDiv.innerHTML = "Loading High-Res Model...";

            // Proceed with loading...
            this.loadGLBWithLoader(loader, timeoutId);

        } catch (e) {
            console.error("3D Loader Error:", e);
            this.statusDiv.innerHTML = "3D Loader Missing. Using fallback.";
            this.statusDiv.style.color = 'orange';
            this.createFallbackGeometry();
        }
    }

    loadGLBWithLoader(loader, timeoutId) {
        // Use absolute path to ensure correct loading
        loader.load('/face.glb', (gltf) => {
            // ... success callback ...
            // We need to move the inner success logic here or just keep the original structure 
            // but I can't easily move the big callback in a replace without replacing mostly everything.
            // So I will just invoke the original logic by keeping it here in the replacement?
            // No, 'ReplacementContent' must contain the text.

            // Let's rewrite the logic cleanly:
            clearTimeout(timeoutId);
            console.log('Loaded face.glb');
            this.faceMesh = gltf.scene;

            // 1. Analyze Hierarchy
            let meshCount = 0;
            let bounds = new THREE.Box3().setFromObject(this.faceMesh);
            const size = new THREE.Vector3();
            bounds.getSize(size);
            const center = new THREE.Vector3();
            bounds.getCenter(center);

            this.faceMesh.traverse(c => { if (c.isMesh) meshCount++; });

            // 2. Center and Scale
            this.faceMesh.position.x = -center.x;
            this.faceMesh.position.y = -center.y;
            this.faceMesh.position.z = -center.z;

            // Scale to be ~4 units high
            const maxDim = Math.max(size.x, size.y, size.z);
            let scale = 1;
            if (maxDim > 0) {
                scale = 4 / maxDim;
                this.faceMesh.scale.set(scale, scale, scale);
            }

            const group = new THREE.Group();
            group.add(this.faceMesh);
            this.scene.add(group);
            this.faceMesh = group;

            this.statusDiv.innerHTML = "Standard Model Loaded. Ready for Scan.";
            this.statusDiv.style.color = '#4ade80';

            // Auto-fit camera
            this.fitCameraToObject(this.faceMesh);

        }, (xhr) => {
            if (xhr.lengthComputable) {
                const percent = Math.round((xhr.loaded / xhr.total) * 100);
                this.statusDiv.innerHTML = `Downloading Model: ${percent}%`;
            } else {
                this.statusDiv.innerHTML = "Downloading Model...";
            }
        }, (error) => {
            clearTimeout(timeoutId);
            console.error(error);
            this.statusDiv.innerHTML = "Could not load standard model. Using wireframe.";
            this.statusDiv.style.color = 'orange';
            this.createFallbackGeometry();
        });
    }

    createFallbackGeometry() {
        console.log("Creating fallback geometry");
        if (this.statusDiv) {
            this.statusDiv.innerHTML += ' (Using fallback)';
        }
        // Create a stylized 3D face mesh (Original Logic)
        const geometry = new THREE.SphereGeometry(2, 32, 32);

        // Modify geometry to look more like a face
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            const z = positions.getZ(i);

            // Flatten the back
            if (z < 0) {
                positions.setZ(i, z * 0.3);
            }

            // Add face-like features
            if (y > 0) {
                positions.setY(i, y * 1.1); // Elongate top
            }
        }
        positions.needsUpdate = true;

        // Material with PBR Skin effect
        const material = new THREE.MeshStandardMaterial({
            color: 0xeecfaf, // Skin tone base
            roughness: 0.4,
            metalness: 0.0,
            flatShading: false
        });

        this.faceMesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.faceMesh);

        // Add wireframe overlay (SUBTLE)
        const wireframe = new THREE.WireframeGeometry(geometry);
        const line = new THREE.LineSegments(wireframe);
        line.material.color.setHex(0xffffff);
        line.material.opacity = 0.1; // Very subtle
        line.material.transparent = true;
        this.faceMesh.add(line);

        // Add feature points (eyes, nose, mouth)
        this.addFeaturePoints();
    }

    addFeaturePoints() {
        const pointGeometry = new THREE.SphereGeometry(0.08, 16, 16);
        const pointMaterial = new THREE.MeshBasicMaterial({ color: 0xEC4899 });

        // Eye positions
        const leftEye = new THREE.Mesh(pointGeometry, pointMaterial);
        leftEye.position.set(-0.6, 0.5, 1.8);
        this.faceMesh.add(leftEye);

        const rightEye = new THREE.Mesh(pointGeometry, pointMaterial);
        rightEye.position.set(0.6, 0.5, 1.8);
        this.faceMesh.add(rightEye);

        // Nose
        const nose = new THREE.Mesh(pointGeometry, pointMaterial);
        nose.position.set(0, 0, 2);
        this.faceMesh.add(nose);

        // Mouth corners
        const mouthLeft = new THREE.Mesh(pointGeometry, pointMaterial);
        mouthLeft.position.set(-0.4, -0.5, 1.8);
        this.faceMesh.add(mouthLeft);

        const mouthRight = new THREE.Mesh(pointGeometry, pointMaterial);
        mouthRight.position.set(0.4, -0.5, 1.8);
        this.faceMesh.add(mouthRight);

        // Cheekbones
        const leftCheek = new THREE.Mesh(pointGeometry, pointMaterial);
        leftCheek.position.set(-1, 0.2, 1.5);
        this.faceMesh.add(leftCheek);

        const rightCheek = new THREE.Mesh(pointGeometry, pointMaterial);
        rightCheek.position.set(1, 0.2, 1.5);
        this.faceMesh.add(rightCheek);
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        if (this.controls) {
            this.controls.update();
        }

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        if (!this.container || !this.camera || !this.renderer) return;

        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        if (width === 0 || height === 0) {
            // Hidden tab
            if (this.statusDiv) this.statusDiv.innerHTML = "Hidden (Size 0x0)";
            return;
        }

        // If we were hidden, restore status
        if (this.statusDiv && this.statusDiv.innerHTML === "Hidden (Size 0x0)") {
            this.statusDiv.innerHTML = "Visible!";
        }

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    updateWithAnalysis(analysisData) {
        if (!this.faceMesh) return;

        // Update colors based on analysis
        const healthScore = analysisData.health_score || 85;
        const color = this.getHealthColor(healthScore);
        this.faceMesh.material.color.setHex(color);

        // Add analysis-specific markers
        if (analysisData.issues && analysisData.issues.length > 0) {
            this.addIssueMarkers(analysisData.issues);
        }
    }

    getHealthColor(score) {
        if (score >= 80) return 0x10B981; // Green
        if (score >= 60) return 0xF59E0B; // Orange
        return 0xEF4444; // Red
    }

    addIssueMarkers(issues) {
        // Add visual markers for skin issues
        const markerGeometry = new THREE.SphereGeometry(0.1, 16, 16);
        const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xFF0000 });

        issues.forEach((issue, index) => {
            const marker = new THREE.Mesh(markerGeometry, markerMaterial);
            // Random positions for demo
            const theta = (index / issues.length) * Math.PI * 2;
            marker.position.set(
                Math.cos(theta) * 1.5,
                Math.sin(theta * 2) * 0.5,
                1.5
            );
            this.faceMesh.add(marker);
        });
    }

    loadFromImage(imageUrl) {
        console.log('Loading 3D model from image:', imageUrl);

        // Apply image as texture to the 3D face
        const loader = new THREE.TextureLoader();
        loader.load(imageUrl, (texture) => {
            if (this.faceMesh) {
                // Optimize texture for GLTF model
                texture.encoding = THREE.sRGBEncoding;
                texture.flipY = false; // GLTF UVs usually expect this for external textures

                this.faceMesh.traverse((child) => {
                    if (child.isMesh && child.material) {
                        child.material.map = texture;
                        child.material.color.setHex(0xffffff); // Reset color to white so texture explains itself
                        child.material.roughness = 0.5; // Ensure skin-like roughness
                        child.material.metalness = 0.0;
                        child.material.needsUpdate = true;
                    }
                });
                console.log('Texture applied successfully with sRGB encoding');
            }
        }, undefined, (err) => {
            console.error('Error loading texture:', err);
        });
    }

    loadModel(url) {
        console.log('Loading 3D model from:', url);
        const extension = url.split('.').pop().toLowerCase();

        if (extension === 'glb' || extension === 'gltf') {
            this.loadGLTF(url);
        } else if (extension === 'obj') {
            this.loadOBJ(url);
        } else {
            console.error('Unsupported model format:', extension);
            this.statusDiv.innerHTML = "Error: Unsupported 3D format";
            this.statusDiv.style.color = 'red';
        }
    }

    loadGLTF(url) {
        const loader = new THREE.GLTFLoader();

        this.statusDiv.innerHTML = "Loading High-Quality 3D Model...";

        loader.load(url, (gltf) => {
            // Remove existing
            if (this.faceMesh) this.scene.remove(this.faceMesh);

            this.faceMesh = gltf.scene;

            // Normalize Scale/Position similar to loadOBJ
            const box = new THREE.Box3().setFromObject(this.faceMesh);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            // Center
            this.faceMesh.position.x = -center.x;
            this.faceMesh.position.y = -center.y;
            this.faceMesh.position.z = -center.z;

            // Scale (fit to ~4 units)
            const maxDim = Math.max(size.x, size.y, size.z);
            if (maxDim > 0) {
                const scale = 4 / maxDim;
                this.faceMesh.scale.set(scale, scale, scale);
            }

            const group = new THREE.Group();
            group.add(this.faceMesh);
            this.scene.add(group);
            this.faceMesh = group;

            // Fit Camera
            this.fitCameraToObject(this.faceMesh);

            this.statusDiv.innerHTML = "3D Scan Loaded!";
            this.statusDiv.style.color = '#4ade80';

        }, (xhr) => {
            if (xhr.lengthComputable) {
                const percent = Math.round((xhr.loaded / xhr.total) * 100);
                this.statusDiv.innerHTML = `Downloading: ${percent}%`;
            }
        }, (error) => {
            console.error(error);
            this.statusDiv.innerHTML = "Error loading GLB/GLTF";
            this.statusDiv.style.color = 'red';
        });
    }

    fitCameraToObject(object) {
        const box = new THREE.Box3().setFromObject(object);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        if (this.controls) this.controls.target.copy(center);

        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = this.camera.fov * (Math.PI / 180);
        let cameraZ = Math.abs(maxDim / 2 * Math.tan(fov * 2));
        cameraZ *= 1.5;

        this.camera.position.set(center.x, center.y, center.z + cameraZ);
        if (this.camera.position.z < 2) this.camera.position.z = 5;

        if (this.controls) this.controls.update();
    }

    loadOBJ(url) {
        console.log('Loading OBJ...');

        const loader = new THREE.OBJLoader();
        loader.load(url, (object) => {
            if (this.faceMesh) {
                this.scene.remove(this.faceMesh);
            }

            this.faceMesh = object;

            // Re-use logic or simple set
            // OBJ might need specific material as before
            this.faceMesh.traverse((child) => {
                if (child.isMesh || child.isLineSegments) {
                    if (child.isLineSegments) {
                        child.material.color.set(0x667eea);
                    } else {
                        child.material = new THREE.MeshPhongMaterial({
                            color: 0xeecfaf,
                            side: THREE.DoubleSide,
                            flatShading: true
                        });
                    }
                }
            });

            this.scene.add(this.faceMesh);
            this.fitCameraToObject(this.faceMesh);

            this.statusDiv.innerHTML = "3D Scan Loaded (Mesh)";
            this.statusDiv.style.color = '#4ade80';

        }, (xhr) => {
            //...
        }, (error) => {
            console.error(error);
            this.statusDiv.innerHTML = "Error loading OBJ";
        });
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        if (this.renderer) {
            this.renderer.dispose();
            if (this.container && this.renderer.domElement) {
                this.container.removeChild(this.renderer.domElement);
            }
        }

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.faceMesh = null;
    }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.FaceViewer3D = FaceViewer3D;
}
