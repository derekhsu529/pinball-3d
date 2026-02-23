import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Table {
  constructor(scene, world, materials) {
    this.scene = scene;
    this.world = world;
    this.materials = materials;

    // 弹球台尺寸
    this.width = 6;
    this.length = 10;
    this.wallHeight = 0.5;
    this.wallThickness = 0.2;

    this.createTable();
    this.createWalls();
    this.createLaunchLane();
    this.createDrainArea();
    this.createDecorations();
  }

  createTable() {
    // 创建弹球台面
    const tableGeometry = new THREE.BoxGeometry(this.width, 0.3, this.length);
    const tableMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a472a,  // 深绿色
      metalness: 0.1,
      roughness: 0.8
    });

    this.tableMesh = new THREE.Mesh(tableGeometry, tableMaterial);
    this.tableMesh.receiveShadow = true;
    this.tableMesh.position.set(0, -0.15, 0);
    this.scene.add(this.tableMesh);

    // 物理刚体
    const tableShape = new CANNON.Box(new CANNON.Vec3(this.width / 2, 0.15, this.length / 2));
    this.tableBody = new CANNON.Body({
      mass: 0,  // 静态
      shape: tableShape,
      material: this.materials.tableMaterial
    });
    this.tableBody.position.set(0, -0.15, 0);
    this.world.addBody(this.tableBody);
  }

  createWalls() {
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513,  // 棕色木质效果
      metalness: 0.2,
      roughness: 0.6
    });

    // 墙壁配置: [宽度, 高度, 深度, x, y, z, rotationY]
    const walls = [
      // 左墙
      [this.wallThickness, this.wallHeight, this.length, -this.width / 2, this.wallHeight / 2, 0, 0],
      // 右墙（发球道左侧 - 缩短以打开发球道出口）
      [this.wallThickness, this.wallHeight, this.length - 5.5, this.width / 2 - 0.8, this.wallHeight / 2, -0.25, 0],
      // 右墙（发球道右侧）
      [this.wallThickness, this.wallHeight, this.length, this.width / 2, this.wallHeight / 2, 0, 0],
      // 上墙
      [this.width, this.wallHeight, this.wallThickness, 0, this.wallHeight / 2, -this.length / 2, 0],
      // 下方斜墙左 - 形成漏斗引导球到排水孔
      [3.2, this.wallHeight, this.wallThickness, -1.9, this.wallHeight / 2, this.length / 2 - 1.1, Math.PI / 4],
      // 下方斜墙右 - 形成漏斗引导球到排水孔
      [3.2, this.wallHeight, this.wallThickness, 1.9, this.wallHeight / 2, this.length / 2 - 1.1, -Math.PI / 4],
    ];

    walls.forEach(([w, h, d, x, y, z, rotY]) => {
      // Three.js 网格
      const geometry = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geometry, wallMaterial);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Cannon-es 刚体
      const shape = new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2));
      const body = new CANNON.Body({
        mass: 0,
        shape: shape,
        material: this.materials.tableMaterial
      });
      body.position.set(x, y, z);
      body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), rotY);
      this.world.addBody(body);
    });
  }

  createLaunchLane() {
    // 发球道 - 右侧的狭窄通道
    const laneMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a3e,
      metalness: 0.3,
      roughness: 0.5
    });

    // 发球道地面（稍高）
    const laneGeometry = new THREE.BoxGeometry(0.6, 0.1, 4);
    const laneMesh = new THREE.Mesh(laneGeometry, laneMaterial);
    laneMesh.position.set(2.5, 0.05, 3);
    laneMesh.receiveShadow = true;
    this.scene.add(laneMesh);

    // 发球道末端弹簧指示
    const springGeometry = new THREE.BoxGeometry(0.4, 0.15, 0.3);
    const springMaterial = new THREE.MeshStandardMaterial({
      color: 0xff4444,
      emissive: 0xff0000,
      emissiveIntensity: 0.3
    });
    const springMesh = new THREE.Mesh(springGeometry, springMaterial);
    springMesh.position.set(2.5, 0.1, 4.5);
    this.scene.add(springMesh);
  }

  createDrainArea() {
    // 创建排水孔视觉效果
    const drainWidth = 1.8;
    const drainDepth = 0.8;

    // 视觉排水孔（深色下沉的矩形）
    const drainGeometry = new THREE.BoxGeometry(drainWidth, 0.2, drainDepth);
    const drainMaterial = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      metalness: 0.1,
      roughness: 0.9,
      emissive: 0x000000,
      emissiveIntensity: 1.0
    });

    this.drainMesh = new THREE.Mesh(drainGeometry, drainMaterial);
    this.drainMesh.position.set(0, -0.25, this.length / 2 + 0.2);
    this.drainMesh.receiveShadow = true;
    this.scene.add(this.drainMesh);

    // 添加警告条纹
    const stripeGeometry = new THREE.BoxGeometry(drainWidth + 0.3, 0.01, 0.05);
    const stripeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffff00,
      emissive: 0xffaa00,
      emissiveIntensity: 0.5
    });

    const stripe1 = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe1.position.set(0, 0.01, this.length / 2 - 0.4);
    this.scene.add(stripe1);

    const stripe2 = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe2.position.set(0, 0.01, this.length / 2 - 0.2);
    this.scene.add(stripe2);

    // 创建物理触发区（不可见，仅用于检测）
    const drainTriggerShape = new CANNON.Box(new CANNON.Vec3(drainWidth / 2, 0.3, drainDepth / 2));
    this.drainTriggerBody = new CANNON.Body({
      mass: 0,
      shape: drainTriggerShape,
      isTrigger: true,
      collisionResponse: false
    });
    this.drainTriggerBody.position.set(0, -0.1, this.length / 2 + 0.2);
    this.world.addBody(this.drainTriggerBody);

    // 添加标记用于识别
    this.drainTriggerBody.userData = { isDrain: true };
  }

  getDrainTriggerBody() {
    return this.drainTriggerBody;
  }

  createDecorations() {
    // 添加一些装饰性条纹
    const stripeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffa500,
      emissiveIntensity: 0.2
    });

    // 中心装饰线
    const stripeGeometry = new THREE.BoxGeometry(0.05, 0.02, 6);
    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe.position.set(0, 0.01, -1);
    this.scene.add(stripe);

    // 添加分数区域标记
    const zoneGeometry = new THREE.RingGeometry(0.3, 0.4, 32);
    const zoneMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide
    });

    const positions = [
      [-1.5, 0.01, -3],
      [1.5, 0.01, -3],
      [0, 0.01, -2]
    ];

    positions.forEach(([x, y, z]) => {
      const zone = new THREE.Mesh(zoneGeometry, zoneMaterial);
      zone.position.set(x, y, z);
      zone.rotation.x = -Math.PI / 2;
      this.scene.add(zone);
    });
  }
}
