import * as THREE from 'three';

export function createCube(color: THREE.ColorRepresentation) {
    const cube = new THREE.Group();
    const geometry = new THREE.BoxGeometry(1.55, 1.55, 1.55);
    const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.08,
        depthWrite: false
    });
    const mesh = new THREE.Mesh(geometry, material);
    const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.24 })
    );

    cube.add(mesh, edges);
    return cube;
}