import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Flipper {
  constructor(scene, world, materials, isLeft = true) {
    this.scene = scene;
    this.world = world;
    this.materials = materials;
    this.isLeft = isLeft;

    // 挡板参数
    this.length = 1.2;
    this.width = 0.25;
    this.height = 0.2;

    // 旋转参数
    this.restAngle = isLeft ? -Math.PI / 6 : Math.PI / 6;
    this.activeAngle = isLeft ? Math.PI / 4 : -Math.PI / 4;
    this.currentAngle = this.restAngle;
    this.targetAngle = this.restAngle;
    this.angularSpeed = 15;  // 旋转速度

    // 位置
    this.pivotX = isLeft ? -1.2 : 1.2;
    this.pivotZ = 3.5;

    this.createMesh();
    this.createBody();
  }

  createMesh() {
    // 创建挡板几何体 - 稍微锥形
    const shape = new THREE.Shape();
    shape.moveTo(0, -this.width / 2);
    shape.lineTo(this.length, -this.width / 4);
    shape.lineTo(this.length, this.width / 4);
    shape.lineTo(0, this.width / 2);
    shape.closePath();

    const extrudeSettings = {
      depth: this.height,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.rotateX(Math.PI / 2);
    geometry.translate(0, this.height / 2, 0);

    const material = new THREE.MeshStandardMaterial({
      color: 0xff6600,
      metalness: 0.7,
      roughness: 0.3,
      emissive: 0xff3300,
      emissiveIntensity: 0.2
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;

    // 创建枢轴点容器
    this.pivot = new THREE.Group();
    this.pivot.position.set(this.pivotX, 0.1, this.pivotZ);

    // 如果是右侧挡板，需要镜像
    if (!this.isLeft) {
      this.mesh.scale.x = -1;
    }

    this.pivot.add(this.mesh);
    this.pivot.rotation.y = this.restAngle;
    this.scene.add(this.pivot);

    // 添加枢轴点标记
    const pivotMarkerGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.3, 16);
    const pivotMarkerMaterial = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      metalness: 0.9,
      roughness: 0.1
    });
    const pivotMarker = new THREE.Mesh(pivotMarkerGeometry, pivotMarkerMaterial);
    pivotMarker.position.set(this.pivotX, 0.15, this.pivotZ);
    this.scene.add(pivotMarker);
  }

  createBody() {
    // 使用简化的盒子形状作为碰撞体
    const shape = new CANNON.Box(new CANNON.Vec3(this.length / 2, this.height / 2, this.width / 2));

    this.body = new CANNON.Body({
      mass: 0,  // 运动学物体
      shape: shape,
      material: this.materials.flipperMaterial,
      type: CANNON.Body.KINEMATIC
    });

    this.updateBodyPosition();
    this.world.addBody(this.body);
  }

  updateBodyPosition() {
    // 计算挡板中心位置
    const offsetX = (this.length / 2) * Math.cos(this.currentAngle);
    const offsetZ = (this.length / 2) * Math.sin(this.currentAngle);

    const centerX = this.pivotX + (this.isLeft ? offsetX : -offsetX);
    const centerZ = this.pivotZ + (this.isLeft ? -offsetZ : offsetZ);

    this.body.position.set(centerX, 0.1, centerZ);

    // 设置旋转
    const angle = this.isLeft ? -this.currentAngle : this.currentAngle;
    this.body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), angle);
  }

  activate() {
    this.targetAngle = this.activeAngle;
  }

  deactivate() {
    this.targetAngle = this.restAngle;
  }

  update(deltaTime) {
    // 平滑过渡到目标角度
    const angleDiff = this.targetAngle - this.currentAngle;

    if (Math.abs(angleDiff) > 0.01) {
      const direction = angleDiff > 0 ? 1 : -1;
      const step = this.angularSpeed * deltaTime * direction;

      if (Math.abs(step) > Math.abs(angleDiff)) {
        this.currentAngle = this.targetAngle;
      } else {
        this.currentAngle += step;
      }

      // 更新视觉
      this.pivot.rotation.y = this.currentAngle;

      // 更新物理
      this.updateBodyPosition();

      // 设置角速度用于碰撞响应
      const angularVelocity = this.angularSpeed * direction;
      this.body.angularVelocity.set(0, this.isLeft ? -angularVelocity : angularVelocity, 0);
    } else {
      this.body.angularVelocity.set(0, 0, 0);
    }
  }
}
