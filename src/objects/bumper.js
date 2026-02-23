import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Bumper {
  constructor(scene, world, materials, position, options = {}) {
    this.scene = scene;
    this.world = world;
    this.materials = materials;

    // 弹射器参数
    this.radius = options.radius || 0.4;
    this.height = options.height || 0.4;
    this.color = options.color || 0xff00ff;
    this.impulseStrength = options.impulseStrength || 8;
    this.scoreValue = options.scoreValue || 100;

    this.position = position;
    this.isActive = false;
    this.activeTimer = 0;

    this.createMesh();
    this.createBody();
  }

  createMesh() {
    // 主体圆柱
    const geometry = new THREE.CylinderGeometry(
      this.radius,
      this.radius * 1.1,
      this.height,
      32
    );

    this.material = new THREE.MeshStandardMaterial({
      color: this.color,
      metalness: 0.6,
      roughness: 0.3,
      emissive: this.color,
      emissiveIntensity: 0.3
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.position.set(this.position.x, this.height / 2, this.position.z);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.scene.add(this.mesh);

    // 顶部装饰环
    const ringGeometry = new THREE.TorusGeometry(this.radius * 0.8, 0.05, 16, 32);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.9,
      roughness: 0.1,
      emissive: 0xffffff,
      emissiveIntensity: 0.5
    });

    this.ring = new THREE.Mesh(ringGeometry, ringMaterial);
    this.ring.position.set(this.position.x, this.height + 0.05, this.position.z);
    this.ring.rotation.x = Math.PI / 2;
    this.scene.add(this.ring);
  }

  createBody() {
    const shape = new CANNON.Cylinder(
      this.radius,
      this.radius * 1.1,
      this.height,
      16
    );

    this.body = new CANNON.Body({
      mass: 0,  // 静态
      shape: shape,
      material: this.materials.bumperMaterial
    });

    this.body.position.set(this.position.x, this.height / 2, this.position.z);

    // 旋转以使圆柱体正确朝向
    this.body.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), 0);

    this.world.addBody(this.body);
  }

  // 检测与弹球的碰撞
  checkCollision(ballBody) {
    const dx = ballBody.position.x - this.position.x;
    const dz = ballBody.position.z - this.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    // 碰撞距离阈值
    const collisionThreshold = this.radius + 0.25;  // 弹球半径约0.2

    if (distance < collisionThreshold && !this.isActive) {
      this.onCollision(ballBody);
      return true;
    }
    return false;
  }

  onCollision(ballBody) {
    // 激活视觉效果
    this.isActive = true;
    this.activeTimer = 0.2;  // 持续0.2秒

    // 计算弹射方向
    const dx = ballBody.position.x - this.position.x;
    const dz = ballBody.position.z - this.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    // 归一化方向
    const nx = dx / distance;
    const nz = dz / distance;

    // 施加冲量
    const impulse = new CANNON.Vec3(
      nx * this.impulseStrength,
      2,  // 稍微向上
      nz * this.impulseStrength
    );

    ballBody.applyImpulse(impulse, ballBody.position);
  }

  update(deltaTime) {
    if (this.isActive) {
      this.activeTimer -= deltaTime;

      // 激活时的视觉效果
      const intensity = 1 + Math.sin(this.activeTimer * 30) * 0.5;
      this.material.emissiveIntensity = intensity;

      // 缩放效果
      const scale = 1 + (1 - this.activeTimer / 0.2) * 0.1;
      this.mesh.scale.set(scale, 1, scale);

      if (this.activeTimer <= 0) {
        this.isActive = false;
        this.material.emissiveIntensity = 0.3;
        this.mesh.scale.set(1, 1, 1);
      }
    }
  }

  getScoreValue() {
    return this.scoreValue;
  }
}
