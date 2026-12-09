import * as THREE from 'three';
import { createDodecahedron } from './Dodecahedron';
import { createCube } from './Cube';
import { createPyramid } from './Pyramid';
import { createCylinder } from './Cylinder';

function setShapeColor(shapes: THREE.Group[], color: THREE.ColorRepresentation) {
    shapes.forEach(shape => {
        shape.traverse(object => {
            if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments)) return;
            const material = object.material;
            const updateMaterial = (item: THREE.Material) => {
                if ('color' in item && item.color instanceof THREE.Color) item.color.set(color);
            };
            if (Array.isArray(material)) material.forEach(updateMaterial);
            else updateMaterial(material);
        });
    });
}

export function initAmbientShapes(host: HTMLElement) {
    let renderer: THREE.WebGLRenderer;
    try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (error) {
        console.error('Could not initialize the ambient Three.js shapes:', error);
        return () => {};
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 8;

    const pyramid = createPyramid(0xffffff);
    const cube = createCube(0xffffff);
    const dodecahedron = createDodecahedron(0xffffff);
    const cylinder = createCylinder(0xffffff);
    const pyramidBasePosition = new THREE.Vector3();
    const cubeBasePosition = new THREE.Vector3();
    const dodecahedronBasePosition = new THREE.Vector3();
    const cylinderBasePosition = new THREE.Vector3();
    const orbitRadius = new THREE.Vector2();
    const upperOrbitRadius = new THREE.Vector2();
    const positionShapes = () => {
        const sideGutter = window.innerWidth <= 760 ? 18 : Math.max(48, (window.innerWidth - 1312) / 2);
        const verticalViewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const worldPerPixelX = (verticalViewHeight * camera.aspect) / window.innerWidth;
        const worldPerPixelY = verticalViewHeight / window.innerHeight;
        const positionAtGutter = (pixelX: number, depth: number) => {
            const halfViewWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth * camera.aspect;
            return ((pixelX / window.innerWidth) * 2 - 1) * halfViewWidth;
        };

        pyramid.scale.setScalar(THREE.MathUtils.clamp(sideGutter / 170, 0.1, 0.7));
        cube.scale.setScalar(THREE.MathUtils.clamp(sideGutter / 170, 0.1, 0.7));
        dodecahedron.scale.setScalar(THREE.MathUtils.clamp(sideGutter / 170, 0.1, 0.7));
        cylinder.scale.setScalar(THREE.MathUtils.clamp(sideGutter / 170, 0.1, 0.7));
        pyramidBasePosition.set(positionAtGutter(sideGutter / 2, 9.5), 1, -1.5);
        cubeBasePosition.set(positionAtGutter(window.innerWidth - sideGutter / 2, 10), -1.8, -2);
        dodecahedronBasePosition.set(positionAtGutter(sideGutter / 2, 9.5), -1.8, -1.5);
        cylinderBasePosition.set(positionAtGutter(window.innerWidth - sideGutter / 2, 10), 1, -2);
        pyramid.position.copy(pyramidBasePosition);
        cube.position.copy(cubeBasePosition);
        dodecahedron.position.copy(dodecahedronBasePosition);
        cylinder.position.copy(cylinderBasePosition);
        orbitRadius.set(worldPerPixelX * Math.min(sideGutter * 0.32, 20), worldPerPixelY * Math.min(sideGutter * 2, 112));
        upperOrbitRadius.set(orbitRadius.x, worldPerPixelY * Math.min(sideGutter * 2.5, 128));
    };
    positionShapes();
    scene.add(pyramid, cube, dodecahedron, cylinder);

    const shapes = [pyramid, cube, dodecahedron, cylinder];
    const focusViewport = window.matchMedia('(min-width: 851px) and (min-height: 700px)');
    const createMotion = (shape: THREE.Group, base: THREE.Vector3, bounds: THREE.Vector2) => {
        const angle = Math.PI / 6 + Math.random() * Math.PI / 3;
        const speed = bounds.x * (1.4 + Math.random() * 0.7);
        const horizontalDirection = Math.random() < 0.5 ? -1 : 1;
        const verticalDirection = Math.random() < 0.5 ? -1 : 1;
        const velocity = new THREE.Vector2(
            Math.cos(angle) * speed * horizontalDirection,
            Math.sin(angle) * speed * verticalDirection
        );
        return {
            shape,
            base,
            bounds,
            offset: new THREE.Vector2(),
            velocity,
            speed: velocity.length(),
            horizontalSpeed: Math.abs(velocity.x),
            verticalSpeed: Math.abs(velocity.y)
        };
    };
    const motions = [
        createMotion(pyramid, pyramidBasePosition, upperOrbitRadius),
        createMotion(cube, cubeBasePosition, orbitRadius),
        createMotion(dodecahedron, dodecahedronBasePosition, orbitRadius),
        createMotion(cylinder, cylinderBasePosition, upperOrbitRadius)
    ];
    const updateMotion = (motion: typeof motions[number], deltaSeconds: number) => {
        if (reducedMotion.matches) {
            motion.offset.set(0, 0);
        } else {
            const turnAtLimit = (offset: number, velocity: number, limit: number) => {
                if (offset * velocity <= 0) return 0;
                const proximity = THREE.MathUtils.clamp((Math.abs(offset) / limit - 0.6) / 0.4, 0, 1);
                return proximity * proximity * (3 - 2 * proximity);
            };
            const horizontalTurn = turnAtLimit(motion.offset.x, motion.velocity.x, motion.bounds.x);
            const verticalTurn = turnAtLimit(motion.offset.y, motion.velocity.y, motion.bounds.y);
            const turn = Math.max(horizontalTurn, verticalTurn);
            if (turn > 0) {
                const targetVelocity = motion.velocity.clone();
                if (horizontalTurn > 0) targetVelocity.x = -Math.sign(motion.offset.x) * motion.horizontalSpeed;
                if (verticalTurn > 0) targetVelocity.y = -Math.sign(motion.offset.y) * motion.verticalSpeed;
                const response = 1 - Math.exp(-8 * turn * deltaSeconds);
                motion.velocity.lerp(targetVelocity, response).setLength(motion.speed);
            }
            motion.offset.addScaledVector(motion.velocity, deltaSeconds);
            if (motion.offset.x > motion.bounds.x) {
                motion.offset.x = motion.bounds.x;
                motion.velocity.x = -Math.abs(motion.velocity.x);
            } else if (motion.offset.x < -motion.bounds.x) {
                motion.offset.x = -motion.bounds.x;
                motion.velocity.x = Math.abs(motion.velocity.x);
            }
            if (motion.offset.y > motion.bounds.y) {
                motion.offset.y = motion.bounds.y;
                motion.velocity.y = -Math.abs(motion.velocity.y);
            } else if (motion.offset.y < -motion.bounds.y) {
                motion.offset.y = -motion.bounds.y;
                motion.velocity.y = Math.abs(motion.velocity.y);
            }
        }

        motion.shape.position.set(
            motion.base.x + motion.offset.x,
            motion.base.y + motion.offset.y,
            motion.base.z
        );
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scrollProgress = window.scrollY / Math.max(window.innerHeight, 1);
    let frameId = 0;
    const startTime = performance.now();
    let lastFrameTime = startTime;

    const render = (time: number) => {
        const elapsed = reducedMotion.matches ? 0 : (time - startTime) * 0.00012;
        const deltaSeconds = Math.min(Math.max((time - lastFrameTime) / 1000, 0), 0.05);
        lastFrameTime = time;
        const progress = reducedMotion.matches ? 0 : scrollProgress;
        pyramid.rotation.set(0.35 + elapsed + progress * 0.48, elapsed * 0.72 + progress * 0.68, 0.18 + progress * 0.28);
        cube.rotation.set(elapsed * 0.68 + progress * 0.42, 0.35 + elapsed + progress * 0.62, progress * 0.25);
        dodecahedron.rotation.set(0.25 + elapsed * 0.76 + progress * 0.42, elapsed * 0.58 + progress * 0.54, 0.2 + progress * 0.2);
        cylinder.rotation.set(elapsed * 0.5 + progress * 0.3, 0.2 + elapsed * 0.8 + progress * 0.4, 0.15 + progress * 0.2);
        motions.forEach(motion => updateMotion(motion, deltaSeconds));

        renderer.render(scene, camera);
        frameId = !reducedMotion.matches && host.classList.contains('is-visible') ? window.requestAnimationFrame(render) : 0;
    };

    const updateVisibility = () => {
        const hero = document.getElementById('hero');
        const contentBottom = document.querySelector('main')?.getBoundingClientRect().bottom ?? document.documentElement.scrollHeight;
        const heroBottom = hero ? hero.getBoundingClientRect().bottom : window.innerHeight;
        const visible = focusViewport.matches && heroBottom <= window.innerHeight * 0.35 && contentBottom > 0;
        host.classList.toggle('is-visible', visible);
        scrollProgress = window.scrollY / Math.max(window.innerHeight, 1);
        if (visible && frameId === 0) frameId = window.requestAnimationFrame(render);
        else if (!visible && frameId !== 0) {
            window.cancelAnimationFrame(frameId);
            frameId = 0;
        }
    };

    const resize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        positionShapes();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(window.innerWidth, window.innerHeight);
        updateVisibility();
    };
    const updateTheme = () => {
        setShapeColor(shapes, document.documentElement.dataset.theme === 'light' ? 0x111111 : 0xffffff);
    };

    const themeObserver = new MutationObserver(updateTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    focusViewport.addEventListener('change', updateVisibility);
    updateTheme();
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', resize);

    return () => {
        window.cancelAnimationFrame(frameId);
        window.removeEventListener('scroll', updateVisibility);
        window.removeEventListener('resize', resize);
        themeObserver.disconnect();
        focusViewport.removeEventListener('change', updateVisibility);
        scene.traverse(object => {
            if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
                object.geometry.dispose();
                if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
                else object.material.dispose();
            }
        });
        renderer.dispose();
        host.removeChild(renderer.domElement);
    };
}
