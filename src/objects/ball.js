import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Ball {
  constructor(scene, world, materials) {
    this.scene = scene;
    this.world = world;
    this.materials = materials;
    this.radius = 0.2;
    this.isActive = false;

    this.createMesh();
    this.createBody();
  }

  createMesh() {
    const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: 0xc0c0c0,
      metalness: 0.9,
      roughness: 0.1,
      envMapIntensity: 1
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;

    // 初始位置在发球区
    this.mesh.position.set(2.5, 1, 4);

    this.scene.add(this.mesh);
  }

  createBody() {
    const shape = new CANNON.Sphere(this.radius);
    this.body = new CANNON.Body({
      mass: 1,
      shape: shape,
      material: this.materials.ballMaterial,
      linearDamping: 0.1,
      angularDamping: 0.3
    });

    // 初始位置
    this.body.position.set(2.5, 1, 4);

    // 初始时让球睡眠
    this.body.sleep();

    this.world.addBody(this.body);
  }

  launch(force = 15) {
    if (!this.isActive) {
      this.isActive = true;
      this.body.wakeUp();

      // 向上和向前发射
      this.body.velocity.set(0, 0, -force);
    }
  }

  reset() {
    this.isActive = false;

    // 重置位置
    this.body.position.set(2.5, 1, 4);
    this.body.velocity.set(0, 0, 0);
    this.body.angularVelocity.set(0, 0, 0);

    // 同步网格位置
    this.mesh.position.copy(this.body.position);
    this.mesh.quaternion.copy(this.body.quaternion);

    // 让球睡眠等待发射
    this.body.sleep();
  }

  update() {
    // 同步 Three.js 和 Cannon-es
    this.mesh.position.copy(this.body.position);
    this.mesh.quaternion.copy(this.body.quaternion);
  }

  // 检查球是否出界
  isOutOfBounds() {
    return this.body.position.z > 5.5 || this.body.position.y < -1;
  }

  // 检查球是否进入排水孔
  isInDrain() {
    const drainX = 0;
    const drainZ = 5.2;
    const drainWidth = 1.8;
    const drainDepth = 0.8;

    const inXRange = Math.abs(this.body.position.x - drainX) < drainWidth / 2;
    const inZRange = Math.abs(this.body.position.z - drainZ) < drainDepth / 2;
    const belowSurface = this.body.position.y < 0.2;

    return inXRange && inZRange && belowSurface;
  }

  // 获取当前位置
  getPosition() {
    return this.body.position;
  }

  // 施加冲量（用于弹射器）
  applyImpulse(impulse, worldPoint) {
    this.body.applyImpulse(impulse, worldPoint);
  }
}
