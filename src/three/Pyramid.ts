import * as THREE from 'three';

export function createPyramid(color: THREE.ColorRepresentation) {
    const pyramid = new THREE.Group();
    const geometry = new THREE.ConeGeometry(1, 1.8, 4);
    geometry.rotateY(Math.PI / 4);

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

    pyramid.add(mesh, edges);
    return pyramid;
}