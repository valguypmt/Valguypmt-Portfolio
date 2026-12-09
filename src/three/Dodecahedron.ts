import * as THREE from 'three';

export function createDodecahedron(color: THREE.ColorRepresentation) {
    const dodecahedron = new THREE.Group();
    const geometry = new THREE.DodecahedronGeometry(1, 0);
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

    dodecahedron.add(mesh, edges);
    return dodecahedron;
}