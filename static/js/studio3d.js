/* Saifur Rahman Digital Studio — procedural Three.js scene.
 * Three.js 0.180.0 is loaded by the pinned import map in home.html.
 * The HTML portfolio and room navigation remain usable if WebGL/CDN fails.
 */
(() => {
    const $ = (selector) => document.querySelector(selector);
    const host = $('#studio3d');
    if (!host) return;

    const fallback = host.querySelector('.scene-fallback');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const compact = matchMedia('(max-width: 720px)').matches || navigator.connection?.saveData ||
        (navigator.deviceMemory && navigator.deviceMemory <= 4);
    const activate = $('#enable3d');
    let started = false;
    function loadScene() {
    if (started) return;
    started = true;
    if (activate) activate.hidden = true;
    $('#tourStatus').textContent = 'Loading office…';
    import ('three').then((THREE) => {
        const width = Math.max(host.clientWidth, 320);
        const height = Math.max(host.clientHeight, 280);
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#242a30');
        scene.fog = new THREE.Fog('#242a30', 36, 76);
        const reflectionCanvas = document.createElement('canvas');
        reflectionCanvas.width = 1024;
        reflectionCanvas.height = 512;
        const reflectionContext = reflectionCanvas.getContext('2d');
        const reflectionGradient = reflectionContext.createLinearGradient(0, 0, 0, 512);
        reflectionGradient.addColorStop(0, '#3d484b');
        reflectionGradient.addColorStop(0.48, '#222a2c');
        reflectionGradient.addColorStop(1, '#121617');
        reflectionContext.fillStyle = reflectionGradient;
        reflectionContext.fillRect(0, 0, 1024, 512);
        for (let x = 70; x < 1024; x += 190) {
            reflectionContext.fillStyle = '#c5a66b18';
            reflectionContext.fillRect(x, 72, 90, 310);
            reflectionContext.fillStyle = '#ffe4ad';
            reflectionContext.fillRect(x, 66, 90, 8);
        }
        const reflectionTexture = new THREE.CanvasTexture(reflectionCanvas);
        reflectionTexture.mapping = THREE.EquirectangularReflectionMapping;
        reflectionTexture.colorSpace = THREE.SRGBColorSpace;
        scene.environment = reflectionTexture;
        scene.environmentIntensity = 0.42;

        const mobileView = width < 650;
        const camera = new THREE.PerspectiveCamera(mobileView ? 49 : 45, width / height, 0.1, 100);
        camera.position.set(0, 6.35, 15.8);
        const lookTarget = new THREE.Vector3(0, 2.15, -1.7);

        const renderer = new THREE.WebGLRenderer({ antialias: !compact, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact || mobileView ? 1 : 1.35));
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = !compact && !mobileView;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.24;
        host.appendChild(renderer.domElement);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        if (fallback) fallback.style.display = 'none';
        host.classList.add('scene-ready');
        $('#tourStatus').textContent = 'Choose a door or start a tour.';
        const signageLayer = document.createElement('div');
        signageLayer.className = 'room-sign-overlays';
        signageLayer.setAttribute('aria-hidden', 'true');
        host.appendChild(signageLayer);
        let signageHalfWidth = 0;
        const sizeSignage = (hostWidth) => {
            const signWidth = Math.max(32, Math.min(126, hostWidth * 0.104));
            signageHalfWidth = signWidth / hostWidth * 50;
            signageLayer.style.setProperty('--sign-font-size', `${Math.max(7.5, Math.min(14, hostWidth * 0.023))}px`);
            signageLayer.style.setProperty('--sign-width', `${signWidth}px`);
        };
        sizeSignage(width);

        scene.add(new THREE.HemisphereLight(0xe3e9ef, 0x4a4137, 2.25));
        const sunlight = new THREE.DirectionalLight(0xffe8c6, 2.1);
        sunlight.position.set(-7, 12, 8);
        sunlight.castShadow = true;
        sunlight.shadow.mapSize.set(1024, 1024);
        sunlight.shadow.camera.left = -13;
        sunlight.shadow.camera.right = 13;
        sunlight.shadow.camera.top = 12;
        sunlight.shadow.camera.bottom = -12;
        sunlight.shadow.bias = -0.00025;
        sunlight.shadow.normalBias = 0.025;
        sunlight.shadow.radius = 4;
        scene.add(sunlight);
        const warmLamp = new THREE.PointLight(0xffd294, 14, 16, 2);
        warmLamp.position.set(3.4, 4.1, 1.8);
        scene.add(warmLamp);
        const cyanWash = new THREE.PointLight(0x54bfc7, 3, 17, 2);
        cyanWash.position.set(-7.4, 3.1, -2.5);
        scene.add(cyanWash);
        const lobbyFill = new THREE.PointLight(0xf3dfbd, 12, 20, 2);
        lobbyFill.position.set(0, 5.8, 1.2);
        scene.add(lobbyFill);
        const warmFill = new THREE.PointLight(0xffd5a0, 9, 18, 2);
        warmFill.position.set(-1, 5, -5);
        scene.add(warmFill);

        const material = (color, roughness = 0.72, metalness = 0) =>
            new THREE.MeshStandardMaterial({ color, roughness, metalness });
        function walnutTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
            gradient.addColorStop(0, '#39251d');
            gradient.addColorStop(0.48, '#60402e');
            gradient.addColorStop(1, '#38241c');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < 38; i++) {
                const x = i * 14;
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.bezierCurveTo(x + Math.sin(i * 1.7) * 12, 160, x + Math.cos(i * 0.8) * 9, 340, x + Math.sin(i) * 8, 512);
                ctx.strokeStyle = i % 5 === 0 ? '#bd906126' : '#e4bd8d0c';
                ctx.lineWidth = i % 5 === 0 ? 3 : 1;
                ctx.stroke();
            }
            const texture = new THREE.CanvasTexture(canvas);
            texture.colorSpace = THREE.SRGBColorSpace;
            return texture;
        }
        const M = {
            ivory: material('#f7f2e8'),
            wall: material('#e8d8c3'),
            navy: material('#173347', 0.55),
            oak: material('#91643d', 0.58),
            oakLight: material('#bd9565', 0.55),
            walnut: new THREE.MeshStandardMaterial({ map: walnutTexture(), roughness: 0.52, metalness: 0.025 }),
            walnutLight: material('#745035', 0.38),
            brass: material('#c7a15d', 0.32, 0.55),
            bronze: material('#433a32', 0.34, 0.72),
            teal: material('#0f766e', 0.52),
            glass: new THREE.MeshPhysicalMaterial({ color: '#d5e2e6', roughness: 0.14, metalness: 0.04, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5, clearcoat: 0.9, clearcoatRoughness: 0.1 }),
            doorGlass: new THREE.MeshPhysicalMaterial({ color: '#d8e3e6', roughness: 0.16, metalness: 0.035, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.55, clearcoat: 0.92, clearcoatRoughness: 0.08 }),
            frostedGlass: new THREE.MeshPhysicalMaterial({ color: '#d7dedc', roughness: 0.36, metalness: 0.12, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.45 }),
            skin: material('#c9845b'),
            skin2: material('#e0a77e'),
            hair: material('#282321', 0.82),
            hair2: material('#211b1a'),
            shirt: material('#f7f6f1'),
            trousers: material('#c7b08d'),
            black: material('#202a31', 0.4),
            chairLeather: material('#46535a', 0.58),
            chairFrame: material('#927850', 0.48, 0.28),
            white: material('#fffdf8'),
            green: material('#4f806a'),
            soil: material('#514031'),
            floor: material('#ded2bf', 0.82),
            sofa: material('#c9c2b5'),
            rust: material('#b94722')
        };

        function mesh(geometry, mat, parent, x = 0, y = 0, z = 0, cast = true) {
            const object = new THREE.Mesh(geometry, mat);
            object.position.set(x, y, z);
            object.castShadow = cast;
            object.receiveShadow = true;
            parent.add(object);
            return object;
        }

        function box(parent, w, h, d, mat, x, y, z, cast = true) {
            return mesh(new THREE.BoxGeometry(w, h, d), mat, parent, x, y, z, cast);
        }

        function cylinder(parent, top, bottom, h, mat, x, y, z, segments = 16) {
            return mesh(new THREE.CylinderGeometry(top, bottom, h, segments), mat, parent, x, y, z);
        }

        function sphere(parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
            const item = mesh(new THREE.SphereGeometry(r, compact ? 12 : 18, compact ? 9 : 14), mat, parent, x, y, z);
            item.scale.set(sx, sy, sz);
            return item;
        }

        function marbleTexture(baseColor, veinColor, repeatX = 1, repeatY = 1) {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = baseColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            const glow = ctx.createRadialGradient(180, 120, 15, 260, 280, 420);
            glow.addColorStop(0, '#ffffff12');
            glow.addColorStop(1, '#00000024');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < 8; i++) {
                const startY = ((i * 73 + 31) % 570) - 30;
                const slope = ((i % 3) - 1) * 52;
                ctx.beginPath();
                ctx.moveTo(-30, startY);
                ctx.bezierCurveTo(120, startY + slope, 300, startY - slope * 0.7, 545, startY + slope * 0.3);
                ctx.strokeStyle = veinColor;
                ctx.globalAlpha = i % 3 === 0 ? 0.42 : 0.19;
                ctx.lineWidth = i % 3 === 0 ? 2.1 : 1;
                ctx.stroke();
                if (i % 2 === 0) {
                    ctx.beginPath();
                    ctx.moveTo(205 + i * 9, startY + slope * 0.15);
                    ctx.quadraticCurveTo(245 + i * 8, startY + 18, 286 + i * 7, startY + 36);
                    ctx.strokeStyle = veinColor;
                    ctx.globalAlpha = 0.13;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
            const texture = new THREE.CanvasTexture(canvas);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.repeat.set(repeatX, repeatY);
            return texture;
        }
        const blackMarble = marbleTexture('#292b2d', '#c8aa7b', 1.4, 1);
        const charcoalMarble = marbleTexture('#383633', '#c8aa7b', 2, 1.5);
        const ivoryMarble = marbleTexture('#d8d3c8', '#938c7e', 4, 3);
        const lobbyStone = marbleTexture('#57534d', '#b79a6a', 2.4, 1.8);

        // Architectural shell, polished floor, oak trims and large daylight window.
        const marbleFloor = new THREE.MeshStandardMaterial({ map: lobbyStone, roughness: 0.3, metalness: 0.045 });
        box(scene, 28, 0.28, 25, marbleFloor, 0, -0.18, -1.2, false);
        box(scene, 22, 0.08, 0.16, M.oak, 0, 0.02, -5.7, false);
        box(scene, 21.2, 7.4, 0.22, new THREE.MeshStandardMaterial({
            map: charcoalMarble,
            roughness: 0.38,
            metalness: 0.16
        }), 0, 3.7, -11.28, false);
        const coveLight = new THREE.MeshStandardMaterial({
            color: '#fff0d2',
            emissive: '#f2c987',
            emissiveIntensity: 0.8,
            roughness: 0.25,
            metalness: 0.12
        });
        box(scene, 20.8, 0.055, 0.045, coveLight, 0, 7.15, -11.12, false);
        box(scene, 20.8, 0.045, 0.04, M.brass, 0, 0.16, -11.12, false);
        [-10.35, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, 10.35].forEach((x) => {
            box(scene, 0.035, 7.1, 0.04, M.brass, x, 3.7, -11.12, false);
        });
        [-7, 0, 7].forEach((x) => {
            const wallWash = new THREE.PointLight(0xffd49a, 5.5, 9, 2);
            wallWash.position.set(x, 5.2, -8.7);
            scene.add(wallWash);
        });
        const ceilingDownlight = new THREE.MeshStandardMaterial({
            color: '#fff3dc',
            emissive: '#f6ddb0',
            emissiveIntensity: 0.65,
            roughness: 0.3
        });
        [-7.2, -3.6, 0, 3.6, 7.2].forEach((x) => {
            [-2.6, 1.7].forEach((z) => {
                box(scene, 1.65, 0.07, 0.62, M.bronze, x, 6.48, z, false);
                box(scene, 1.42, 0.035, 0.4, ceilingDownlight, x, 6.42, z, false);
                const downlight = new THREE.PointLight(0xffe0b2, 3.8, 9, 2);
                downlight.position.set(x, 6.16, z);
                if (x === 0) scene.add(downlight);
            });
        });
        // Glazed corner office with a procedural twilight cityscape.
        const city = document.createElement('canvas');
        city.width = 1024; city.height = 384;
        const sky = city.getContext('2d');
        const dusk = sky.createLinearGradient(0, 0, 0, 384);
        dusk.addColorStop(0, '#436693');
        dusk.addColorStop(0.54, '#fdcfac');
        dusk.addColorStop(1, '#799ba7');
        sky.fillStyle = dusk;
        sky.fillRect(0, 0, 1024, 384);
        for (let layer = 0; layer < 3; layer++) {
            for (let x = 0; x < 1024; x += 49 + layer * 22) {
                const roof = 78 + layer * 58 + 108 * Math.abs(Math.sin(x * 0.39 + layer));
                const w = 43 + 22 * layer;
                sky.fillStyle = ['#71849c', '#435e77', '#21394e'][layer];
                sky.fillRect(x, roof, w, 384);
                sky.fillRect(x + 6, roof - 8, w / 3, 10);
                for (let a = x + 5; a < x + w - 5; a += 11) {
                    for (let b = roof + 9; b < 384; b += 13) {
                        sky.fillStyle = Math.cos(a * b) > 0.48 ? '#ffdca8' : '#88aabb66';
                        sky.fillRect(a,b,6,5);
                    }
                }
            }
        }
        const skyline = new THREE.CanvasTexture(city);
        skyline.colorSpace = THREE.SRGBColorSpace;
        const view = new THREE.MeshBasicMaterial({map:skyline,side:THREE.DoubleSide});
        for (const side of [-1,1]) {
            const wall = side * 10.8;
            mesh(new THREE.PlaneGeometry(16,6.8),view,scene,wall,3.7,-3,false).rotation.y = -side * Math.PI / 2;
            for (const z of [-11,-8,-5,-2,1,4.95]) box(scene,0.12,7.25,0.14,M.navy,wall,3.6,z,false);
            for (const y of [0.45,4.95,7.08]) box(scene,0.19,0.14,16,M.navy,wall,y,-3,false);
            box(scene,0.32,0.5,16,M.walnut,wall,0.22,-3,false);
            box(scene,0.19,0.08,16,coveLight,wall-side*0.12,6.98,-3,false);
        }
        // Recessed lighting, acoustic beams and a runner through reception.
        for (const x of [-9,-5.4,-1.8,1.8,5.4,9]) {
            box(scene,0.16,0.18,16,M.walnut,x,7.12,-3,false);
            box(scene,0.055,0.025,16,coveLight,x,7.02,-3,false);
        }
        box(scene,5.2,0.035,8.6,M.navy,-2.35,-0.012,5.2,false);
        for (const x of [-4.8,0.1]) box(scene,0.035,0.015,8.6,M.brass,x,0.011,5.2,false);
        // Wall bays and doors. Each door is a real hinged group so it can open/close.
        const doorDefs = [
            { key: 'about', label: 'ABOUT & CAREER', x: -8.85, accent: '#54d9e8' },
            { key: 'projects', label: 'PROJECTS & INNOVATION', x: -6.32, accent: '#a78bfa' },
            { key: 'publications', label: 'PUBLICATIONS', x: -3.79, accent: '#55cdb6' },
            { key: 'outreach', label: 'OUTREACH', x: -1.26, accent: '#f2bd67' },
            { key: 'certificates', label: 'CERTIFICATES', x: 1.26, accent: '#67b7ff' },
            { key: 'trophies', label: 'TROPHY ROOM', x: 3.79, accent: '#f2a86b' },
            { key: 'gallery', label: 'EVENT GALLERY', x: 6.32, accent: '#df86d8' },
            { key: 'contact', label: 'CONTACT', x: 8.85, accent: '#69ddad' }
        ];
        const doorGroups = {};
        const pickableDoors = [];
        const signOverlays = [];

        function textTexture(text, accent = '#e8c98a') {
            const canvas = document.createElement('canvas');
            const welcomePlaque = ['RECEPTION','AI LAB'].includes(text);
            canvas.width = 1024;
            canvas.height = welcomePlaque ? 256 : 512;
            const ctx = canvas.getContext('2d');
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            ctx.fillStyle = welcomePlaque ? '#11151b' : '#111920';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
            ctx.strokeStyle = welcomePlaque ? '#c7a15d' : accent;
            ctx.lineWidth = welcomePlaque ? 8 : 10;
            ctx.strokeRect(8, 8, canvasWidth - 16, canvasHeight - 16);
            ctx.shadowColor = welcomePlaque ? '#c7a15d' : accent;
            ctx.shadowBlur = welcomePlaque ? 0 : 8;
            ctx.fillStyle = welcomePlaque ? '#f4d38d' : '#f4f7ff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const parts = text.split(' & ');
            const lines = welcomePlaque ? [text] :
                (parts.length > 1 ? [`${parts[0]} &`, parts[1]] :
                    (text.length > 9 && text.includes(' ') ? text.split(' ') : [text]));
            let fontSize = welcomePlaque ? 132 : (lines.length > 1 ? 140 : 132);
            const fontFamily = welcomePlaque ? '"Playfair Display", Georgia, serif' : 'Manrope, Arial, sans-serif';
            ctx.font = `700 ${fontSize}px ${fontFamily}`;
            while (fontSize > 90 && Math.max(...lines.map((line) => ctx.measureText(line).width)) > canvasWidth - 96) {
                fontSize -= 2;
                ctx.font = `700 ${fontSize}px ${fontFamily}`;
            }
            const lineHeight = lines.length > 1 ? 152 : 0;
            lines.forEach((line, index) => {
                ctx.fillText(
                    line,
                    canvasWidth / 2,
                    lines.length > 1 ? canvasHeight / 2 + (index - (lines.length - 1) / 2) * lineHeight : canvasHeight / 2,
                    canvasWidth - 96
                );
            });
            ctx.shadowBlur = 0;
            const texture = new THREE.CanvasTexture(canvas);
            texture.colorSpace = THREE.SRGBColorSpace;
            return new THREE.MeshBasicMaterial({ map: texture, depthWrite: true });
        }
        const roomBoundaries = [-10.18, ...doorDefs.slice(0, -1).map((door, index) => (door.x + doorDefs[index + 1].x) / 2), 10.18];
        roomBoundaries.forEach((x) => {
            box(scene, 0.1, 4.1, 5.35, M.glass, x, 2.05, -8.35, false);
            box(scene, 0.08, 4.15, 0.08, M.brass, x, 2.05, -5.78, false);
            box(scene, 0.08, 4.15, 0.08, M.brass, x, 2.05, -10.9, false);
            box(scene, 0.1, 0.08, 5.35, M.brass, x, 4.12, -8.35, false);
            box(scene, 0.06, 0.035, 5.25, M.bronze, x, 2.78, -8.35, false);
            box(scene, 0.06, 0.035, 5.25, M.bronze, x, 1.24, -8.35, false);
            box(scene, 0.1, 0.08, 5.35, M.brass, x, 0.08, -8.35, false);
        });
        box(scene, 20.36, 4.1, 0.1, M.glass, 0, 2.05, -11.0, false);
        box(scene, 20.4, 0.08, 0.08, M.brass, 0, 4.12, -11.0, false);
        box(scene, 20.3, 0.035, 0.06, M.bronze, 0, 2.78, -10.94, false);
        doorDefs.forEach((d, index) => {
            const halfWidth = 0.91;
            const leftEdge = index === 0 ? -10.18 : doorDefs[index - 1].x + halfWidth;
            const rightEdge = index === doorDefs.length - 1 ? 10.18 : doorDefs[index + 1].x - halfWidth;
            if (d.x - halfWidth > leftEdge) {
                box(scene, d.x - halfWidth - leftEdge, 4.1, 0.1, M.glass, (leftEdge + d.x - halfWidth) / 2, 2.05, -5.9, false);
            }
            if (rightEdge > d.x + halfWidth) {
                box(scene, rightEdge - d.x - halfWidth, 4.1, 0.1, M.glass, (rightEdge + d.x + halfWidth) / 2, 2.05, -5.9, false);
            }
            box(scene, 0.14, 4.2, 0.16, M.brass, d.x - 1.0, 2.1, -5.82, false);
            box(scene, 0.14, 4.2, 0.16, M.brass, d.x + 1.0, 2.1, -5.82, false);
            box(scene, 2.2, 0.28, 0.3, M.brass, d.x, 4.42, -5.82, false);
            const hinge = new THREE.Group();
            hinge.position.set(d.x - 0.91, 0, -5.68);
            scene.add(hinge);
            const doorLeaf = box(hinge, 1.68, 3.38, 0.07, M.doorGlass, 0.91, 1.78, 0, true);
            box(hinge, 0.075, 3.58, 0.1, M.bronze, 0.08, 1.78, 0.07, false);
            box(hinge, 0.075, 3.58, 0.1, M.bronze, 1.74, 1.78, 0.07, false);
            box(hinge, 1.72, 0.08, 0.1, M.bronze, 0.91, 0.02, 0.07, false);
            box(hinge, 1.72, 0.08, 0.1, M.bronze, 0.91, 3.54, 0.07, false);
            box(hinge, 0.045, 0.46, 0.08, M.brass, 1.55, 1.73, 0.12, false);
            box(scene, 1.75, 0.13, 0.28, M.brass, d.x, 0.08, -5.56, false);
            box(scene, 2.49, 1.29, 0.1, M.bronze, d.x, 5.26, -5.68, false);
            box(scene, 2.43, 1.23, 0.035, material('#111920', 0.5), d.x, 5.26, -5.61, false);
            const sign = mesh(new THREE.PlaneGeometry(2.4, 1.2), textTexture(d.label, d.accent), scene, d.x, 5.26, -5.585, false);
            sign.rotation.y = 0;
            const signOverlay = document.createElement('div');
            signOverlay.className = 'room-sign-overlay';
            signOverlay.textContent = String(signOverlays.length + 1).padStart(2, '0');
            signOverlay.style.setProperty('--sign-accent', d.accent);
            signageLayer.appendChild(signOverlay);
            signOverlays.push({
                element: signOverlay,
                position: new THREE.Vector3(d.x, 5.26, -5.585),
                projected: new THREE.Vector3()
            });
            const signGlow = new THREE.PointLight(d.accent, 1.1, 4.2, 2);
            signGlow.position.set(d.x, 4.55, -4.8);
            scene.add(signGlow);
            box(scene, 1.58, 0.035, 0.04, new THREE.MeshBasicMaterial({ color: d.accent }), d.x, 0.105, -5.48, false);
            doorGroups[d.key] = { hinge, sign, x: d.x, label: d.label };
            pickableDoors.push({ object: doorLeaf, id: d.key });
            pickableDoors.push({ object: sign, id: d.key });
        });

        const displayColors = [M.teal, M.brass, M.rust, M.navy, M.oakLight];
        doorDefs.forEach((room) => {
            const interior = new THREE.Group();
            interior.position.set(room.x, 0, -9.15);
            scene.add(interior);
            const interiorGlow = new THREE.PointLight(room.accent, 1.8, 4.6, 2);
            interiorGlow.position.set(room.x, 2.3, -8.15);
            scene.add(interiorGlow);
            box(interior, 2.2, 2.85, 0.1, M.walnut, 0, 1.58, -1.35, false);
            box(interior, 2.22, 0.14, 2.65, M.oak, 0, 0.07, 0.15, false);
            box(interior, 1.95, 0.055, 0.045, M.brass, 0, 2.78, -1.27, false);

            if (room.key === 'about') {
                for (let shelf = 0; shelf < 3; shelf++) {
                    const y = 0.88 + shelf * 0.56;
                    box(interior, 1.75, 0.07, 0.52, M.oakLight, 0, y, -0.72, false);
                    for (let book = 0; book < 6; book++) {
                        box(interior, 0.13, 0.28 + (book % 2) * 0.08, 0.28, displayColors[(book + shelf) % displayColors.length], -0.68 + book * 0.27, y + 0.16, -0.76, false);
                    }
                }
                [-0.68, 0, 0.68].forEach((x, index) => {
                    cylinder(interior, 0.025, 0.025, 0.72, M.brass, x, 0.46, 0.02, 8);
                    sphere(interior, 0.09, displayColors[index], x, 0.86, 0.02, 1.0, 0.85, 0.45);
                });
            } else if (room.key === 'projects') {
                box(interior, 1.55, 1.02, 0.08, M.black, 0, 1.92, -0.75, false);
                box(interior, 1.42, 0.88, 0.025, material('#145b5b', 0.24), 0, 1.94, -0.69, false);
                for (let bar = 0; bar < 4; bar++) {
                    box(interior, 0.92 - bar * 0.12, 0.055, 0.025, displayColors[bar], -0.2 + bar * 0.04, 2.2 - bar * 0.18, -0.65, false);
                }
                [-0.62, 0, 0.62].forEach((x, index) => {
                    box(interior, 0.46, 0.42, 0.42, M.oakLight, x, 0.37, 0.05, false);
                    sphere(interior, 0.18, displayColors[index], x, 0.76, 0.05, 1.0, 0.7, 1.0);
                });
            } else if (room.key === 'publications') {
                for (let shelf = 0; shelf < 4; shelf++) {
                    const y = 0.62 + shelf * 0.48;
                    box(interior, 1.76, 0.07, 0.56, M.oakLight, 0, y, -0.73, false);
                    for (let book = 0; book < 7; book++) {
                        box(interior, 0.15, 0.26 + ((book + shelf) % 3) * 0.045, 0.3, displayColors[(book + shelf * 2) % displayColors.length], -0.7 + book * 0.23, y + 0.15, -0.74, false);
                    }
                }
                box(interior, 1.15, 0.12, 0.55, M.navy, 0, 0.38, 0.28, false);
                box(interior, 0.88, 0.1, 0.48, M.rust, 0, 0.49, 0.28, false);
            } else if (room.key === 'outreach') {
                cylinder(interior, 0.72, 0.78, 0.14, M.oakLight, 0, 0.88, -0.05, 28);
                cylinder(interior, 0.08, 0.12, 0.76, M.bronze, 0, 0.43, -0.05, 16);
                for (let seat = 0; seat < 4; seat++) {
                    const angle = (seat / 4) * Math.PI * 2;
                    const x = Math.cos(angle) * 0.92;
                    const z = Math.sin(angle) * 0.92;
                    box(interior, 0.42, 0.12, 0.42, M.teal, x, 0.52, z, false);
                    box(interior, 0.42, 0.58, 0.12, M.navy, x, 0.86, z - 0.1, false);
                }
                cylinder(interior, 0.15, 0.2, 0.32, M.brass, 0, 1.13, -0.05, 16);
                sphere(interior, 0.18, M.teal, 0, 1.39, -0.05, 1.1, 0.75, 1.1);
            } else if (room.key === 'certificates') {
                [-0.66, 0, 0.66].forEach((x, index) => {
                    box(interior, 0.5, 0.72, 0.08, M.brass, x, 1.8, -0.72, false);
                    box(interior, 0.42, 0.64, 0.035, M.ivory, x, 1.8, -0.66, false);
                    box(interior, 0.25, 0.045, 0.018, displayColors[index], x, 1.95, -0.63, false);
                    box(interior, 0.3, 0.025, 0.018, M.oakLight, x, 1.78, -0.63, false);
                    box(interior, 0.22, 0.025, 0.018, M.oakLight, x, 1.68, -0.63, false);
                });
                box(interior, 1.6, 0.11, 0.56, M.oakLight, 0, 0.62, 0.2, false);
                box(interior, 1.08, 0.09, 0.42, M.navy, 0, 0.73, 0.2, false);
            } else if (room.key === 'trophies') {
                [-0.64, 0, 0.64].forEach((x, index) => {
                    const height = 0.42 + index * 0.22;
                    box(interior, 0.46, height, 0.48, M.navy, x, height / 2 + 0.12, 0.06, false);
                    cylinder(interior, 0.055, 0.09, 0.3 + index * 0.05, M.brass, x, height + 0.38, 0.06, 14);
                    sphere(interior, 0.13, M.brass, x, height + 0.58, 0.06, 1, 1.2, 0.55);
                });
            } else if (room.key === 'gallery') {
                [-0.68, 0, 0.68].forEach((x, index) => {
                    box(interior, 0.55, 1.0, 0.08, M.brass, x, 1.72, -0.78, false);
                    box(interior, 0.46, 0.9, 0.035, displayColors[index], x, 1.72, -0.72, false);
                    sphere(interior, 0.16, M.ivory, x, 1.8, -0.68, 1.0, 1.2, 0.35);
                    box(interior, 0.3, 0.05, 0.02, M.oakLight, x, 1.42, -0.68, false);
                    cylinder(interior, 0.12, 0.18, 0.26, M.walnut, x, 0.27, 0.13, 14);
                });
            } else if (room.key === 'contact') {
                box(interior, 1.65, 0.18, 0.76, M.walnut, 0, 0.92, -0.05, false);
                box(interior, 0.12, 0.86, 0.65, M.bronze, -0.62, 0.44, -0.05, false);
                box(interior, 0.12, 0.86, 0.65, M.bronze, 0.62, 0.44, -0.05, false);
                box(interior, 0.42, 0.34, 0.28, M.black, -0.25, 1.18, -0.12, false);
                cylinder(interior, 0.05, 0.08, 0.46, M.brass, 0.45, 1.22, -0.12, 12);
                sphere(interior, 0.2, M.green, 0.45, 1.57, -0.12, 0.8, 1.4, 0.8);
            }
        });

        // Reception area: marble counter, walnut slats, brass details and workstation.
        const desk = new THREE.Group();
        desk.position.set(3.4, 0, 1.5);
        desk.scale.set(1.35, 0.8, 1.2);
        scene.add(desk);
        box(desk, 5.7, 1.18, 1.55, new THREE.MeshStandardMaterial({
            map: blackMarble,
            roughness: 0.24,
            metalness: 0.2
        }), 0, 0.68, 0);
        box(desk, 5.88, 0.18, 1.72, new THREE.MeshStandardMaterial({
            map: blackMarble,
            roughness: 0.12,
            metalness: 0.24
        }), 0, 1.34, 0);
        box(desk, 5.34, 0.82, 0.07, M.walnut, 0, 0.69, 0.79);
        for (let x = -2.5; x <= 2.5; x += 0.18) {
            const slatMaterial = Math.round((x + 2.5) * 10) % 3 === 0 ? M.walnutLight : M.walnut;
            box(desk, 0.055, 0.76, 0.055, slatMaterial, x, 0.69, 0.855, false);
        }
        box(desk, 5.5, 0.035, 0.045, M.brass, 0, 1.14, 0.89, false);
        box(desk, 5.55, 0.09, 0.14, M.brass, 0, 0.12, 0.81, false);
        const led = new THREE.MeshStandardMaterial({
            color: '#ffd579',
            emissive: '#f2a92f',
            emissiveIntensity: 1.8,
            roughness: 0.22
        });
        box(desk, 5.28, 0.035, 0.035, led, 0, 0.2, 0.91, false);
        const counterGlow = new THREE.PointLight(0xffbd59, 4.5, 6, 2);
        counterGlow.position.set(0, 0.22, 1.03);
        desk.add(counterGlow);
        box(desk, 2.9, 0.5, 0.055, M.brass, 0, 0.72, 0.94, false);
        const deskPlaque = mesh(new THREE.PlaneGeometry(2.8, 0.42), textTexture('RECEPTION'), desk, 0, 0.72, 0.975, false);
        deskPlaque.rotation.x = 0;
        // Monitor angled slightly toward the receptionist so screen and bezel stay aligned.
        const monitorBezel = box(desk, 1.28, 0.84, 0.12, M.black, 0.15, 2.0, -0.64);
        monitorBezel.rotation.y = -0.3;
        const monitorScreen = box(desk, 1.16, 0.7, 0.025, material('#8fd9e7', 0.25), 0.15, 2.02, -0.7, false);
        monitorScreen.rotation.y = -0.3;
        box(desk, 0.13, 0.3, 0.13, M.black, 0.15, 1.45, -0.6);
        box(desk, 0.68, 0.08, 0.42, M.black, 0.15, 1.31, -0.6);
        box(desk, 2.0, 0.1, 0.52, M.black, 0.3, 1.34, -0.67, false);
        box(desk, 0.9, 0.035, 0.32, M.black, 0.15, 1.46, -1.08, false);
        for (let row = 0; row < 3; row++) {
            for (let column = 0; column < 10; column++) {
                box(desk, 0.055, 0.012, 0.045, M.oakLight, -0.24 + column * 0.085, 1.486, -0.65 + row * 0.075, false);
            }
        }
        // Books, small lamp and plant on desk.
        box(desk, 0.72, 0.09, 0.48, M.navy, 1.4, 1.42, -0.3);
        box(desk, 0.65, 0.08, 0.44, M.rust, 1.42, 1.51, -0.3);
        cylinder(desk, 0.05, 0.05, 0.55, M.brass, 2.05, 1.62, -0.3, 12);
        sphere(desk, 0.23, M.brass, 2.05, 1.95, -0.3, 1, 0.65, 1);

        function makePlant(x, z, scale = 1) {
            const g = new THREE.Group();
            g.position.set(x, 0, z);
            g.scale.setScalar(scale);
            scene.add(g);
            cylinder(g, 0.24, 0.32, 0.42, M.oakLight, 0, 0.21, 0, 14);
            cylinder(g, 0.24, 0.24, 0.05, M.soil, 0, 0.43, 0, 14);
            for (let i = 0; i < 7; i++) {
                const leaf = sphere(g, 0.18, M.green, Math.sin(i * 0.9) * 0.2, 0.68 + (i % 3) * 0.16, Math.cos(i * 0.9) * 0.13, 0.55, 1.75, 0.5);
                leaf.rotation.z = Math.sin(i * 0.9) * 0.65;
            }
        }
        makePlant(-8.9, 3.1, 1.25);
        makePlant(8.6, -0.5, 1.1);
        makePlant(7.9, 3.2, 0.8);

        // Exhibit 01: a layered neural network on a brass and glass plinth.
        function neuralExhibit() {
            const exhibit = new THREE.Group();
            exhibit.position.set(-7.1, 0, 2);
            scene.add(exhibit);
            const cyan = new THREE.MeshBasicMaterial({color:0x6affe3});
            const amber = new THREE.MeshBasicMaterial({color:0xffc375});
            cylinder(exhibit, 1.53, 1.63, 0.28, M.bronze, 0, .14, 0, 40);
            cylinder(exhibit, 1.44, 1.45, 0.63, M.navy, 0, .58, 0, 40);
            cylinder(exhibit, 1.47, 1.47, 0.045, cyan, 0, .92, 0, 40);
            cylinder(exhibit, 1.4, 1.4, 0.06, M.black, 0, .97, 0, 40);
            const network = new THREE.Group();
            exhibit.add(network);
            network.position.y = 2.28;
            const nodes = [], edges = [];
            const layers = [3,5,4,2];
            const geometry = new THREE.IcosahedronGeometry(.098,1);
            let previous=[];
            layers.forEach((count,i)=>{
                const layer=[];
                for (let j=0;j<count;j++){
                    const pos = new THREE.Vector3((i-1.5)*.78,(j-(count-1)/2)*.47,Math.cos(j*2)*.23);
                    layer.push(pos);
                    previous.forEach(point=>edges.push(point,pos));
                    const node=new THREE.Mesh(geometry,i===3 ? amber : cyan);
                    node.position.copy(pos);
                    network.add(node);
                    nodes.push([node,i]);
                }
                previous=layer;
            });
            const paths=new THREE.BufferGeometry().setFromPoints(edges);
            network.add(new THREE.LineSegments(paths,new THREE.LineBasicMaterial({
                color:0x83fff4,transparent:true,opacity:.62
            })));
            const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.41,1.41,2.75,40,1,true),
                new THREE.MeshBasicMaterial({color:0x18617a,transparent:true,opacity:.23,depthWrite:false}));
            glass.position.y=2.41;
            exhibit.add(glass);
            for (const y of [1.09,3.79]){
                const ring = new THREE.Mesh(new THREE.TorusGeometry(1.41,.021,6,48),cyan);
                ring.rotation.x=Math.PI/2;
                ring.position.y=y;
                exhibit.add(ring);
            }
            const label = mesh(new THREE.PlaneGeometry(1.8,.46),textTexture('AI LAB'),exhibit,0,.56,1.48,false);
            label.rotation.x=-.17;
            return (time)=>{
                network.rotation.y=.34+.24*Math.sin(time*1.8);
                nodes.forEach(([node,index])=>node.scale.setScalar(1+.46*Math.pow(Math.max(0,Math.cos(time*4-index*1.4)),5)));
            };
        }
        const updateExhibit=neuralExhibit();
        // Overhead rails and acoustic baffles frame the entrance.
        box(scene,21.6,.12,16,M.navy,0,7.32,-3,false);
        for(const x of [-10.5,-7.2,-3.6,0,3.6,7.2,10.5]){
            box(scene,.22,.13,16,M.bronze,x,7.1,-3,false);
            box(scene,.045,.02,16,led,x,7.02,-3,false);
        }
        for (const side of [-1,1]) {
            const column=side*10.44;
            box(scene,.34,6.98,.36,M.navy,column,3.49,2.32);
            box(scene,.042,6.58,.06,led,column-side*.12,3.5,2.52,false);
        }
        // Adult stylized character with a readable face, hair, collar, hands and shoes.
        function makeCharacter({ x, z, guide = false, seated = false }) {
            const root = new THREE.Group();
            root.position.set(x, 0, z);
            scene.add(root);
            const body = new THREE.Group();
            root.add(body);
            const skin = guide ? M.skin2 : M.skin;
            const jacket = guide ? M.navy : M.teal;
            // torso and neck
            box(body, seated ? 0.72 : 0.66, seated ? 0.78 : 0.88, 0.36, jacket, 0, seated ? 1.56 : 1.23, 0);
            box(body, 0.23, 0.58, 0.055, M.shirt, 0, seated ? 1.56 : 1.28, 0.205);
            box(body, 0.18, 0.1, 0.07, M.brass, 0, seated ? 1.3 : 1.12, 0.24, false);
            cylinder(body, 0.105, 0.11, 0.22, skin, 0, seated ? 1.87 : 1.78, 0, 12);
            // head, ears, hair cap and side hair
            sphere(body, 0.37, skin, 0, seated ? 2.23 : 2.15, 0.02, 0.9, 1.05, 0.86);
            sphere(body, 0.375, guide ? M.hair : M.hair2, 0, seated ? 2.43 : 2.35, -0.015, 1.02, 0.6, 0.92);
            sphere(body, 0.19, guide ? M.hair : M.hair2, -0.25, seated ? 2.32 : 2.25, 0.035, 0.65, 1.0, 0.88);
            sphere(body, 0.065, skin, -0.34, seated ? 2.22 : 2.14, 0.02, 0.55, 1.0, 0.8);
            sphere(body, 0.065, skin, 0.34, seated ? 2.22 : 2.14, 0.02, 0.55, 1.0, 0.8);
            // eyes, brows, nose and smile
            [-0.13, 0.13].forEach((ex) => {
                sphere(body, 0.058, M.white, ex, seated ? 2.24 : 2.16, 0.326, 0.9, 1.0, 0.42);
                sphere(body, 0.028, M.black, ex, seated ? 2.235 : 2.155, 0.351, 0.8, 1.0, 0.4);
                box(body, 0.12, 0.025, 0.035, M.hair, ex, seated ? 2.33 : 2.25, 0.33, false);
            });
            sphere(body, 0.045, skin, 0, seated ? 2.13 : 2.05, 0.35, 0.65, 0.9, 0.7);
            const smile = mesh(new THREE.TorusGeometry(0.105, 0.018, 6, 16, Math.PI), M.hair, body, 0, seated ? 2.045 : 1.965, 0.33, false);
            smile.rotation.z = Math.PI;
            if (guide) {
                // Spectacles sit in front of the curved face. Pins sit on the jacket.
                for (const side of [-1, 1]) {
                    const rim = mesh(new THREE.TorusGeometry(0.105, 0.012, 6, 20),
                        M.brass, body, side * 0.133, 2.159, 0.377, false);
                    rim.scale.y = 0.88;
                    box(body, 0.018, 0.018, 0.31, M.brass, side * 0.247, 2.177, 0.22, false);
                    sphere(body, 0.012, M.white, side * 0.13 - 0.011, 2.169, 0.364);
                    const lapel = box(body, 0.085, 0.34, 0.05, M.teal, side * 0.148, 1.49, 0.2, false);
                    lapel.rotation.z = -side * 0.38;
                }
                box(body, 0.07, 0.015, 0.02, M.brass, 0, 2.176, 0.377, false);
                sphere(body, 0.18, M.hair, 0.085, 2.446, 0.156, 1.45, 0.74, 1).rotation.z = 0.22;
                box(body, 0.12, 0.045, 0.028, M.white, 0.237, 1.327, 0.201, false);
            }
            // Arms with pivot points for a gentle wave/typing animation.
            const arms = [];
            [-1, 1].forEach((side) => {
                const arm = new THREE.Group();
                arm.position.set(side * 0.38, seated ? 1.78 : 1.5, 0);
                if (seated) arm.rotation.x = -0.75;
                body.add(arm);
                arms.push(arm);
                cylinder(arm, 0.105, 0.12, 0.52, jacket, side * 0.03, -0.2, 0, 12).rotation.z = side * -0.14;
                sphere(arm, 0.105, skin, side * 0.06, -0.48, 0.02, 0.95, 0.9, 0.9);
            });
            const legs = [];
            // Legs and shoes: seated receptionist legs extend toward desk, guide stands upright.
            if (seated) {
                box(body, 0.25, 0.28, 0.62, M.trousers, -0.2, 0.72, 0.32).rotation.x = Math.PI / 2;
                box(body, 0.25, 0.28, 0.62, M.trousers, 0.2, 0.72, 0.32).rotation.x = Math.PI / 2;
                box(body, 0.23, 0.46, 0.23, M.trousers, -0.2, 0.43, 0.57);
                box(body, 0.23, 0.46, 0.23, M.trousers, 0.2, 0.43, 0.57);
                box(body, 0.3, 0.12, 0.42, M.black, -0.2, 0.13, 0.69);
                box(body, 0.3, 0.12, 0.42, M.black, 0.2, 0.13, 0.69);
                box(body, 1.06, 0.16, 0.78, M.chairLeather, 0, 1.02, -0.08);
                const chairBack = box(body, 1.12, 1.18, 0.18, M.chairLeather, 0, 1.55, -0.48);
                chairBack.rotation.x = -0.08;
                box(body, 0.88, 0.24, 0.16, M.chairLeather, 0, 2.3, -0.51);
                box(body, 0.04, 1.12, 0.045, M.chairFrame, -0.59, 1.55, -0.365, false);
                box(body, 0.04, 1.12, 0.045, M.chairFrame, 0.59, 1.55, -0.365, false);
                box(body, 0.88, 0.035, 0.045, M.chairFrame, 0, 2.12, -0.365, false);
                box(body, 0.66, 0.3, 0.055, M.black, 0, 1.33, -0.365);
                box(body, 0.1, 0.38, 0.1, M.black, -0.59, 1.13, -0.05);
                box(body, 0.1, 0.38, 0.1, M.black, 0.59, 1.13, -0.05);
                box(body, 0.14, 0.1, 0.52, M.chairLeather, -0.59, 1.2, 0.14);
                box(body, 0.14, 0.1, 0.52, M.chairLeather, 0.59, 1.2, 0.14);
                cylinder(body, 0.1, 0.13, 0.72, M.black, 0, 0.58, -0.2, 20);
                const chairBase = new THREE.Group();
                chairBase.position.set(0, 0.12, -0.2);
                body.add(chairBase);
                sphere(chairBase, 0.13, M.black, 0, 0, 0, 1, 0.5, 1);
                for (let spoke = 0; spoke < 5; spoke++) {
                    const angle = (spoke / 5) * Math.PI * 2;
                    const casterX = Math.cos(angle) * 0.42;
                    const casterZ = Math.sin(angle) * 0.42;
                    const spokeMesh = box(chairBase, 0.46, 0.045, 0.065, M.black, casterX / 2, 0, casterZ / 2, false);
                    spokeMesh.rotation.y = angle;
                    cylinder(chairBase, 0.055, 0.055, 0.16, M.black, casterX, -0.04, casterZ, 10);
                }
            } else {
                [-0.17, 0.17].forEach((lx) => {
                    const hip = new THREE.Group();
                    hip.position.set(lx, 0.79, 0);
                    body.add(hip);
                    legs.push(hip);
                    cylinder(hip, 0.115, 0.14, 0.72, M.trousers, 0, -0.36, 0, 12);
                    box(hip, 0.26, 0.12, 0.42, M.black, 0, -0.71, 0.1);
                });
            }
            root.userData = { body, arms, legs, guide, seated, home: new THREE.Vector3(x, 0, z) };
            return root;
        }
        // Two desks frame the tour aisle without obstructing the doors.
        function workPod(side) {
            const pod = new THREE.Group();
            pod.position.set(side*7.95,0,side<0 ? -1.1 : -2.3);
            pod.rotation.y = -side*0.55;
            scene.add(pod);
            box(pod,3.35,0.1,1.35,M.oakLight,0,1.03,0);
            for(const x of [-1.46,1.46]) box(pod,0.1,1.0,1.17,M.navy,x,0.5,0);
            const staff = makeCharacter({x:0,z:0,seated:true});
            pod.add(staff);
            staff.position.set(0.42,0,1.12);
            staff.rotation.y = Math.PI + side*0.23;
            staff.scale.setScalar(0.94);
            box(pod,0.44,0.06,0.32,M.black,-0.15,1.12,-0.14);
            box(pod,0.09,0.55,0.09,M.black,-0.15,1.36,-0.19);
            box(pod,1.6,0.94,0.09,M.black,-0.15,1.95,-0.18);
            box(pod,1.52,0.87,0.02,M.navy,-0.15,1.95,-0.12);
            for(let i=0;i<7;i++){
                const h=0.16+0.055*i+0.11*Math.sin(i*4);
                box(pod,0.105,h,0.02,i===6?M.brass:led,-0.74+i*0.19,1.63+h/2,-0.097,false);
            }
            box(pod,0.92,0.04,0.29,M.black,0,1.102,0.4);
            cylinder(pod,0.11,0.09,0.24,M.ivory,1.1,1.2,0.25,12);
            for(let i=0;i<3;i++) box(pod,0.4,0.072,0.57,[M.navy,M.teal,M.rust][i],-1.26,1.12+i*0.08,0.15);
        }
        workPod(-1);
        workPod(1);
        // The guide is separate and walks in front of reception; the receptionist stays seated at the computer.
        const guide = makeCharacter({ x: -2.8, z: 2.7, guide: true });
        guide.scale.setScalar(1.26);
        const receptionist = makeCharacter({ x: 3.05, z: -0.1, seated: true });
        receptionist.position.y = 0;
        receptionist.scale.setScalar(0.96);
        receptionist.rotation.y = 0.62;

        const researchNote = 'My TumorXAI work involved model analysis and documentation.';
        const projectNote = 'The attrition model scored 86.39% accuracy, but caught just 15 of 47 departures. In the lab, see why that matters.';
        const operationsNote = 'Which records are ready to report, and which ones need a second look? See how I approach that in my operations work.';
        const roomUrl = (id) => document.querySelector(`a[data-room="${id}"]`)?.href;
        function openRoom(id) {
            const url = roomUrl(id);
            if (url) window.location.assign(url);
        }
        const roomMap = {
            about: { x: -8.85, z: -9.1, label: 'About & Career', door: 'about', section: 'about' },
            projects: { x: -6.32, z: -9.1, label: 'Projects & Innovation', door: 'projects', section: 'projects' },
            publications: { x: -3.79, z: -9.1, label: 'Publications', door: 'publications', section: 'publications' },
            outreach: { x: -1.26, z: -9.1, label: 'Partnerships & Outreach', door: 'outreach', section: 'outreach' },
            certificates: { x: 1.26, z: -9.1, label: 'Certificates', door: 'certificates', section: 'certificates' },
            trophies: { x: 3.79, z: -9.1, label: 'Trophy Room', door: 'trophies', section: 'trophies' },
            gallery: { x: 6.32, z: -9.1, label: 'Event Gallery', door: 'gallery', section: 'gallery' },
            contact: { x: 8.85, z: -9.1, label: 'Contact', door: 'contact', section: 'contact' }
        };

        let state = 'idle';
        let route = [];
        let target = null;
        let doorState = null;
        let lastTime = performance.now();
        let elapsed = 0;
        let cameraX = camera.position.x;
        let cameraZ = camera.position.z;
        let cameraY = camera.position.y;
        let cameraLookX = lookTarget.x;
        let cameraLookZ = lookTarget.z;

        function setStatus(message, speech) {
            const status = $('#tourStatus');
            if (status) status.textContent = message;
            const bubble = $('#guideSpeech');
            if (bubble) bubble.textContent = speech;
        }

        function go(id) {
            const room = roomMap[id];
            if (!room || state !== 'idle') return false;
            closeUp=false;demo.textContent='Run classifier';demo.setAttribute('aria-pressed','false');lookTarget.y=2.15;
            target = { id, ...room };
            state = 'walking';
            schedule();
            // Clear, unobstructed aisle: cross the front lane first, then approach the selected doorway.
            route = [
                { x: -2.8, z: 2.7 },
                { x: -2.8, z: 3.0 },
                { x: room.x, z: 3.6 },
                { x: room.x, z: -4.65 }
            ];
            setStatus('Opening the guided route to ' + room.label + '.', id === 'projects' ? projectNote : id === 'publications' ? researchNote : operationsNote);
            const skip = $('#skipTour');
            if (skip) {
                skip.href = roomUrl(id);
                skip.hidden = false;
            }
            return true;
        }
        window.sr3dReady = true;
        window.addEventListener('pageshow', event => {
            if (!event.persisted) return;
            state = 'idle';
            route = [];
            target = null;
            Object.values(doorGroups).forEach(d => { d.hinge.rotation.y = 0; });
            guide.position.copy(guide.userData.home);
            guide.rotation.y = 0;
            $('#skipTour').hidden = true;
            elapsed = 0;
            resize();
            refresh();
        });

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const pickableObjects = pickableDoors.map((door) => door.object);

        // A miniature nearest-centroid lesson drawn into one GPU texture.
        const demo = $('#labDemo');
        let closeUp = false;
        const rig = guide.userData.body;
        const head = new THREE.Group();
        head.position.y = 1.82;
        rig.add(head);
        rig.children.slice().forEach(part=>{
            if(part!==head && part.position.y>1.88){
                head.add(part);
                part.position.y-=1.82;
            }
        });
        const tablet = new THREE.Group();
        rig.add(tablet);
        tablet.position.set(-.41,1.25,.46);
        tablet.rotation.x=-.48;
        tablet.rotation.z=.15;
        box(tablet,.54,.37,.047,M.brass,0,0,0);
        box(tablet,.51,.34,.05,M.teal,0,0,0);
        box(tablet,.18,.02,.01,M.white,0,0,.027);
        const chart=document.createElement('canvas');
        chart.width=720; chart.height=480;
        const ctx=chart.getContext('2d');
        const texture=new THREE.CanvasTexture(chart);
        texture.colorSpace=THREE.SRGBColorSpace;
        const panel=new THREE.Group();
        guide.add(panel);
        panel.position.set(1.89,1.88,.25);
        panel.rotation.y=-.12;
        box(panel,1.89,1.28,.06,M.brass,0,0,-.035);
        mesh(new THREE.PlaneGeometry(1.86,1.24),new THREE.MeshBasicMaterial({map:texture}),panel,0,0,0,false);
        const points=[[[95,290],[184,345],[268,257],[181,197],[314,322]],[[386,172],[468,110],[555,204],[627,139],[506,299]]];
        const means=points.map(group=>[0,1].map(k=>group.reduce((sum,p)=>sum+p[k],0)/group.length));
        const score=(x,y)=>means.reduce((sum,[a,b],i)=>sum+(i?-1:1)*((x-a)**2+(y-b)**2),0);
        const boundary=y=>-score(0,y)/(score(1,y)-score(0,y));
        let lastStep=-1;
        function lesson(){
            const t=reducedMotion?6:Math.min(6,elapsed);
            const step=Math.floor(t*10);
            if(step===lastStep)return;
            lastStep=step;
            ctx.fillStyle='#071e2b';ctx.fillRect(0,0,720,480);
            ctx.fillStyle='#d2f6ec';ctx.font='bold 31px Segoe UI';
            ctx.fillText('01   /   NEAREST CENTROID',35,52);
            ctx.fillStyle='#214050';
            for(let x=40;x<700;x+=40)for(let y=90;y<400;y+=40)ctx.fillRect(x,y,3,3);
            points.forEach((group,i)=>{
                ctx.fillStyle=ctx.strokeStyle=i?'#ffc673':'#52f5da';
                group.forEach(([x,y],j)=>{
                    if(j>t*3)return;
                    if(i) ctx.fillRect(x-12,y-12,24,24);
                    else {ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();}
                });
                if(t>2){ctx.lineWidth=5;ctx.beginPath();ctx.arc(...means[i],22,0,Math.PI*2);ctx.stroke();}
            });
            if(t>3){
                const y=84+Math.min(1,(t-3)/1.5)*305;
                ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(boundary(84),84);ctx.lineTo(boundary(y),y);ctx.stroke();
            }
            ctx.font='28px Segoe UI';ctx.fillStyle='#fff';
            ctx.fillText(t<2?'Plot two classes':t<3?'Find each class centre':t<4.5?'Draw the equal-distance line':'Predict the closest centre',35,448);
            texture.needsUpdate=true;
        }
        host.appendChild(demo);
        demo.hidden=false;
        function focusLesson(on){
            closeUp=on;elapsed=0;cameraLookX=0;
            demo.textContent=on?'Back to office':'Run classifier';
            demo.setAttribute('aria-pressed',String(on));
            demo.setAttribute('aria-label',on?'Back to office':'Run classifier: see how the nearest class centre predicts a label');
            refresh();
        }
        demo.addEventListener('click',()=>focusLesson(!closeUp));

        function roomAtPointer(event) {
            const bounds = renderer.domElement.getBoundingClientRect();
            pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
            pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const intersection = raycaster.intersectObjects(pickableObjects, false)[0];
            const selectedDoor = intersection && intersection.object;
            return pickableDoors.find((door) => door.object === selectedDoor);
        }
        renderer.domElement.addEventListener('pointermove', (event) => {
            renderer.domElement.style.cursor = roomAtPointer(event) ? 'pointer' : 'grab';
        });
        renderer.domElement.addEventListener('pointerleave', () => {
            renderer.domElement.style.cursor = 'grab';
        });
        renderer.domElement.addEventListener('click', (event) => {
            const room = roomAtPointer(event);
            if (closeUp) return;
            if (room) { if (reducedMotion) openRoom(room.id); else go(room.id); }
        });
        const startTour = $('#startTour');
        if (startTour) startTour.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            const activeRoute = document.querySelector('[data-route][aria-pressed="true"]');
            const selectedRoute = activeRoute && activeRoute.dataset.route;
            const id = selectedRoute === 'journey' ? 'about' : selectedRoute === 'papers' ? 'publications' : 'projects';
            if (reducedMotion) openRoom(id);
            else if (state === 'idle') go(id);
        }, true);
        document.querySelectorAll('[data-route]').forEach((button) => button.addEventListener('click', () => {
            document.querySelectorAll('[data-route]').forEach((b) => b.classList.toggle('active', b === button));
            const firstRoom = button.dataset.route === 'papers' ? 'publications' : button.dataset.route === 'research' ? 'projects' : 'about';
            setStatus(button.dataset.route === 'research' ? 'Projects & Research route selected.' : 'Professional Journey route selected.', 'Welcome! I can show you ' + (button.dataset.route === 'research' ? 'projects and publications.' : 'my journey and experience.'));
            if (firstRoom === 'publications') setStatus('Research selected.', 'Explore TumorXAI and my research contributions.');
            if (!reducedMotion && state === 'idle') {
                cameraLookX = roomMap[firstRoom].x * 0.12;
                elapsed = 0;
                refresh();
            }
        }));

        function finishTour() {
            const finished = target;
            state = 'navigating';
            route = [];
            doorState = null;
            openRoom(finished.id);
        }

        let visible = true, pending = false, dirty = true;
        function schedule() {
            if (!pending && !document.hidden && visible) {
                pending = true;
                requestAnimationFrame(animate);
            }
        }
        function refresh() { dirty = true; schedule(); }
        document.addEventListener('visibilitychange', refresh);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                if (visible) refresh();
            }).observe(host);
        }
        function animate(now) {
            pending = false;
            if (document.hidden || !visible) return;
            const idle = state === 'idle';
            const rate = idle ? 15 : (compact ? 24 : 30);
            if (!dirty && now - lastTime < 1000 / rate - 1) { schedule(); return; }
            dirty = false;
            const dt = Math.min((now - lastTime) / 1000, 0.20);
            lastTime = now;
            elapsed += dt;
            updateExhibit(reducedMotion ? 0 : elapsed);
            const walking = state === 'walking' || state === 'entering';
            demo.hidden=!idle;
            panel.visible=idle;
            tablet.visible=idle;
            const t=reducedMotion?6:Math.min(elapsed,6);
            const explain=idle?Math.sin(Math.PI*Math.min(1,t/6)):0;
            head.rotation.y=idle ? 0.18+.72*explain:0;
            head.rotation.x=idle ? 0.25*Math.max(0,1-t/1.7):0;
            rig.rotation.y=idle ? 0.13*explain:0;
            if(idle){
                lesson();
                cameraX=closeUp?-1.83:0;
                cameraY=closeUp?2.35:6.35;
                cameraZ=closeUp?3.05+Math.max(4.55,3.2/camera.aspect):15.8;
                if(closeUp)cameraLookX=-1.85;
                cameraLookZ=closeUp?2.95:-1.7;
                lookTarget.y+=((closeUp?1.91:2.15)-lookTarget.y)*(reducedMotion?1:Math.min(1,dt*2));
                if(reducedMotion){camera.position.set(cameraX,cameraY,cameraZ);lookTarget.set(cameraLookX,lookTarget.y,cameraLookZ);}
            }
            guide.userData.legs.forEach((leg,i)=>{
                const swing=walking?Math.sin(elapsed*12+i*Math.PI):0;
                leg.rotation.x=swing*.48;
                const arm=guide.userData.arms[i];
                arm.rotation.x=idle?(i?-.24:-1.10):-swing*.38;
                arm.rotation.z=idle?(i?1.23+.86*explain+.16*Math.sin(t*4)*explain:.03):0;
            });
            if (!reducedMotion) {
                guide.userData.body.position.y = Math.sin(elapsed * 2.5) * 0.018;
                receptionist.userData.arms[0].rotation.z = Math.sin(elapsed * 2.1) * 0.035;
                receptionist.userData.arms[1].rotation.z = Math.sin(elapsed * 2.1 + 1.4) * 0.035;
                receptionist.rotation.y = -0.08 + Math.sin(elapsed * 0.7) * 0.035;
            }
            if (state === 'walking' && route.length) {
                const next = route[0];
                const dx = next.x - guide.position.x;
                const dz = next.z - guide.position.z;
                const distance = Math.hypot(dx, dz);
                if (distance < 0.11) {
                    guide.position.x = next.x;
                    guide.position.z = next.z;
                    route.shift();
                    if (!route.length && target) {
                        state = 'opening';
                        const door = doorGroups[target.door];
                        doorState = { door, started: now, phase: 'open' };
                        setStatus('Opening the ' + target.label + ' door.', target.id === 'projects' ? projectNote : target.id === 'publications' ? researchNote : operationsNote);
                    }
                } else {
                    const step = Math.min(distance, dt * 7.5);
                    guide.position.x += dx / distance * step;
                    guide.position.z += dz / distance * step;
                    guide.rotation.y = Math.atan2(dx, dz);
                    if (!reducedMotion) {
                        const stride = Math.sin(elapsed * 10) * 0.05;
                        guide.userData.body.rotation.z = stride;
                    }
                }
            } else if (state === 'opening' && doorState) {
                const t = Math.min((now - doorState.started) / (reducedMotion ? 1 : 650), 1);
                doorState.door.hinge.rotation.y = -1.12 * t;
                if (t >= 1) {
                    state = 'entering';
                    route = [{ x: target.x, z: target.z }];
                    setStatus('Entering ' + target.label + '.', target.id === 'projects' ? projectNote : target.id === 'publications' ? researchNote : operationsNote);
                }
            } else if (state === 'entering' && route.length) {
                const next = route[0];
                const dx = next.x - guide.position.x,
                    dz = next.z - guide.position.z;
                const distance = Math.hypot(dx, dz);
                if (distance < 0.12) {
                    guide.position.x = next.x;
                    guide.position.z = next.z;
                    route = [];
                    finishTour();
                } else {
                    const step = Math.min(distance, dt * 8.5);
                    guide.position.x += dx / distance * step;
                    guide.position.z += dz / distance * step;
                    guide.rotation.y = Math.atan2(dx, dz);
                }
            }
            if (state === 'walking' || state === 'opening' || state === 'entering') {
                // Camera tracks the guide with a gentle eased follow; the look
                // target leads slightly ahead so the room door stays in frame.
                cameraX = guide.position.x;
                cameraZ = guide.position.z + 1.7;
                cameraY = 4.6;
                cameraLookX = guide.position.x;
                cameraLookZ = guide.position.z - 1.2;
            } else if (state === 'resetting' || state === 'idle') {
                guide.userData.body.rotation.z = 0;
            }
            camera.position.x += (cameraX - camera.position.x) * Math.min(1, dt * 1.8);
            camera.position.z += (cameraZ - camera.position.z) * Math.min(1, dt * 1.8);
            camera.position.y += (cameraY - camera.position.y) * Math.min(1, dt * 1.4);
            lookTarget.x += (cameraLookX - lookTarget.x) * Math.min(1, dt * 1.5);
            lookTarget.z += (cameraLookZ - lookTarget.z) * Math.min(1, dt * 1.5);
            camera.lookAt(lookTarget);
            signOverlays.forEach(({ element, position, projected }) => {
                projected.copy(position).project(camera);
                const visible = projected.z >= -1 && projected.z <= 1 &&
                    projected.x >= -1 && projected.x <= 1 &&
                    projected.y >= -1 && projected.y <= 1;
                element.style.visibility = visible ? 'visible' : 'hidden';
                if (visible) {
                    const screenX = (projected.x * 0.5 + 0.5) * 100;
                    element.style.left = `${Math.max(signageHalfWidth, Math.min(100 - signageHalfWidth, screenX))}%`;
                    element.style.top = `${(-projected.y * 0.5 + 0.5) * 100}%`;
                }
            });
            renderer.render(scene, camera);
            if (!idle || (!reducedMotion && elapsed < 6.15)) schedule();
        }

        const resize = () => {
            const w = host.clientWidth,
                h = host.clientHeight;
            if (!w || !h) return;
            const isMobile = w < 650;
            camera.fov = Math.max(43, Math.min(65, 2 * Math.atan(0.58 * h / w) * 180 / Math.PI));
            if (state === 'idle') {
                cameraX = 0;
                cameraZ = 15.8;
                cameraY = 6.35;
                cameraLookX = 0;
                cameraLookZ = -1.7;
            }
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            sizeSignage(w);
            refresh();
        };
        if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
        else window.addEventListener('resize', resize);
        schedule();
    }).catch((error) => {
        console.warn('3D reception unavailable; accessible portfolio fallback remains active.', error);
        if (fallback) fallback.style.display = 'block';
        host.classList.add('scene-fallback-active');
        host.querySelectorAll('canvas,.room-sign-overlays').forEach(node => node.remove());
        $('#tourStatus').textContent = 'Use the links below to explore the portfolio.';
    });
    }
    activate?.addEventListener('click', loadScene);
    if (compact || reducedMotion) {
        if (activate) activate.hidden = false;
    } else {
        if (window.requestIdleCallback) requestIdleCallback(loadScene, {timeout:1200});
        else setTimeout(loadScene, 120);
    }
})();
