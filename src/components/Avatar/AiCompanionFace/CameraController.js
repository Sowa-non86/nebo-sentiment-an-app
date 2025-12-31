/**
 * Face-centric camera framing.
 * Minimal port from AI_COMPANION_FACE for dashboard embedding.
 */

class CameraController {
  constructor(camera) {
    this.camera = camera;
  }

  init() {
    if (!this.camera) return;

    this.camera.position.set(0, 1.55, 1.18);
    this.camera.lookAt(0, 1.48, 0);
    this.camera.updateProjectionMatrix();
  }

  update() {}
}

export default CameraController;
