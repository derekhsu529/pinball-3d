import * as THREE from 'three';

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  // 添加雾效果增加深度感
  scene.fog = new THREE.Fog(0x1a1a2e, 10, 50);

  return scene;
}

export function createCamera() {
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  // 俯视角度，稍微倾斜
  camera.position.set(0, 12, 8);
  camera.lookAt(0, 0, 0);

  return camera;
}

export function createRenderer() {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  return renderer;
}

export function createLights(scene) {
  // 环境光 - 提供基础照明
  const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
  scene.add(ambientLight);

  // 主光源 - 从上方照射
  const mainLight = new THREE.DirectionalLight(0xffffff, 1);
  mainLight.position.set(5, 15, 5);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.width = 2048;
  mainLight.shadow.mapSize.height = 2048;
  mainLight.shadow.camera.near = 0.5;
  mainLight.shadow.camera.far = 50;
  mainLight.shadow.camera.left = -10;
  mainLight.shadow.camera.right = 10;
  mainLight.shadow.camera.top = 10;
  mainLight.shadow.camera.bottom = -10;
  scene.add(mainLight);

  // 补光 - 从侧面
  const fillLight = new THREE.DirectionalLight(0x4080ff, 0.3);
  fillLight.position.set(-5, 10, -5);
  scene.add(fillLight);

  // 点光源 - 用于弹球台装饰效果
  const pointLight1 = new THREE.PointLight(0xff6600, 0.5, 10);
  pointLight1.position.set(-2, 2, -3);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0x00ff66, 0.5, 10);
  pointLight2.position.set(2, 2, -3);
  scene.add(pointLight2);

  return { ambientLight, mainLight, fillLight, pointLight1, pointLight2 };
}

export function handleResize(camera, renderer) {
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
