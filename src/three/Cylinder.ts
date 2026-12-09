import * as THREE from 'three';

export function createCylinder(color: THREE.ColorRepresentation) {
    const cylinder = new THREE.Group();
    const geometry = new THREE.CylinderGeometry(0.75, 0.75, 1.8, 6);
    const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.08,
        depthWrite: false
    });
    const mesh = new THREE.Mesh(geometry, material);
    const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.18 })
    );

    cylinder.add(mesh, edges);
    return cylinder;
}