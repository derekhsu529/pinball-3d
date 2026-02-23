import * as CANNON from 'cannon-es';

export function createPhysicsWorld() {
  const world = new CANNON.World();

  // 设置重力 - 稍微向后倾斜模拟弹球台角度
  world.gravity.set(0, -9.82, 2);

  // 碰撞检测优化
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = true;

  // 求解器迭代次数
  world.solver.iterations = 10;

  return world;
}

// 创建物理材质
export function createMaterials(world) {
  const ballMaterial = new CANNON.Material('ball');
  const tableMaterial = new CANNON.Material('table');
  const bumperMaterial = new CANNON.Material('bumper');
  const flipperMaterial = new CANNON.Material('flipper');

  // 弹球与球台的接触材质
  const ballTableContact = new CANNON.ContactMaterial(
    ballMaterial,
    tableMaterial,
    {
      friction: 0.3,
      restitution: 0.5
    }
  );
  world.addContactMaterial(ballTableContact);

  // 弹球与弹射器的接触材质 - 高弹性
  const ballBumperContact = new CANNON.ContactMaterial(
    ballMaterial,
    bumperMaterial,
    {
      friction: 0.1,
      restitution: 1.5  // 超过1会增加能量，模拟弹射器效果
    }
  );
  world.addContactMaterial(ballBumperContact);

  // 弹球与挡板的接触材质
  const ballFlipperContact = new CANNON.ContactMaterial(
    ballMaterial,
    flipperMaterial,
    {
      friction: 0.5,
      restitution: 0.8
    }
  );
  world.addContactMaterial(ballFlipperContact);

  return {
    ballMaterial,
    tableMaterial,
    bumperMaterial,
    flipperMaterial
  };
}

// 同步 Three.js 和 Cannon-es 对象
export function syncMeshWithBody(mesh, body) {
  mesh.position.copy(body.position);
  mesh.quaternion.copy(body.quaternion);
}
