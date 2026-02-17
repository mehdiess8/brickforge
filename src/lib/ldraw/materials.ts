import * as THREE from 'three';

/**
 * Converts all materials in an Object3D hierarchy to flat MeshBasicMaterial.
 * This produces an instruction-manual style rendering without lighting effects.
 *
 * Preserves original color, opacity, and transparency settings.
 * Sets toneMapped = false for accurate flat color reproduction.
 */
export function convertToFlatColors(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;

    if (Array.isArray(child.material)) {
      child.material = child.material.map((mat) =>
        mat ? toFlatMaterial(mat) : new THREE.MeshBasicMaterial({ toneMapped: false })
      );
    } else if (child.material) {
      child.material = toFlatMaterial(child.material);
    } else {
      child.material = new THREE.MeshBasicMaterial({ toneMapped: false });
    }
  });
}

function toFlatMaterial(original: THREE.Material): THREE.MeshBasicMaterial {
  const flat = new THREE.MeshBasicMaterial();

  // Preserve color from the original material
  if ('color' in original && original.color instanceof THREE.Color) {
    flat.color.copy(original.color);
  }

  // Preserve transparency
  flat.transparent = original.transparent;
  flat.opacity = original.opacity;
  flat.side = original.side;
  flat.depthWrite = original.depthWrite;

  // Disable tone mapping for accurate flat colors
  flat.toneMapped = false;

  // Clean up original material
  original.dispose();

  return flat;
}
