import * as THREE from 'three';
import * as CANNON from 'cannon-es';

import { createScene, createCamera, createRenderer, createLights, handleResize } from './scene.js';
import { createPhysicsWorld, createMaterials, syncMeshWithBody } from './physics.js';
import { Controls } from './controls.js';
import { Ball } from './objects/ball.js';
import { Table } from './objects/table.js';
import { Flipper } from './objects/flipper.js';
import { Bumper } from './objects/bumper.js';

class PinballGame {
  constructor() {
    // 游戏状态
    this.score = 0;
    this.ballsRemaining = 3;
    this.isGameOver = false;

    // 初始化系统
    this.initScene();
    this.initPhysics();
    this.initGameObjects();
    this.initControls();

    // UI 元素
    this.scoreElement = document.getElementById('score');
    this.ballsElement = document.getElementById('balls');

    // 时间追踪
    this.clock = new THREE.Clock();
    this.lastTime = 0;

    // 开始游戏循环
    this.animate();
  }

  initScene() {
    this.scene = createScene();
    this.camera = createCamera();
    this.renderer = createRenderer();

    // 添加到 DOM
    const container = document.getElementById('app');
    container.appendChild(this.renderer.domElement);

    // 创建光源
    this.lights = createLights(this.scene);

    // 处理窗口大小变化
    handleResize(this.camera, this.renderer);
  }

  initPhysics() {
    this.world = createPhysicsWorld();
    this.materials = createMaterials(this.world);
  }

  initGameObjects() {
    // 创建弹球台
    this.table = new Table(this.scene, this.world, this.materials);

    // 创建弹球
    this.ball = new Ball(this.scene, this.world, this.materials);

    // 创建挡板
    this.leftFlipper = new Flipper(this.scene, this.world, this.materials, true);
    this.rightFlipper = new Flipper(this.scene, this.world, this.materials, false);

    // 创建弹射器/障碍物
    this.bumpers = [
      new Bumper(this.scene, this.world, this.materials, { x: -1.5, z: -3 }, {
        color: 0xff00ff,
        scoreValue: 100
      }),
      new Bumper(this.scene, this.world, this.materials, { x: 1.5, z: -3 }, {
        color: 0x00ffff,
        scoreValue: 100
      }),
      new Bumper(this.scene, this.world, this.materials, { x: 0, z: -2 }, {
        color: 0xffff00,
        scoreValue: 150
      }),
      new Bumper(this.scene, this.world, this.materials, { x: -1, z: -1 }, {
        color: 0xff6600,
        scoreValue: 75,
        radius: 0.3
      }),
      new Bumper(this.scene, this.world, this.materials, { x: 1, z: -1 }, {
        color: 0x00ff66,
        scoreValue: 75,
        radius: 0.3
      })
    ];
  }

  initControls() {
    this.controls = new Controls();

    // 左挡板控制
    this.controls.onLeftFlipper((active) => {
      if (active) {
        this.leftFlipper.activate();
      } else {
        this.leftFlipper.deactivate();
      }
    });

    // 右挡板控制
    this.controls.onRightFlipper((active) => {
      if (active) {
        this.rightFlipper.activate();
      } else {
        this.rightFlipper.deactivate();
      }
    });

    // 发射弹球
    this.controls.onLaunch(() => {
      if (!this.ball.isActive && !this.isGameOver) {
        this.ball.launch(15);
      } else if (this.isGameOver) {
        this.resetGame();
      }
    });
  }

  addScore(points) {
    this.score += points;
    this.scoreElement.textContent = this.score;

    // 分数动画效果
    this.scoreElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
      this.scoreElement.style.transform = 'scale(1)';
    }, 100);
  }

  loseBall() {
    this.ballsRemaining--;
    this.ballsElement.textContent = this.ballsRemaining;

    if (this.ballsRemaining <= 0) {
      this.gameOver();
    } else {
      this.ball.reset();
    }
  }

  showDrainEffect() {
    // 创建视觉反馈当球进入排水孔
    const drainMessage = document.createElement('div');
    drainMessage.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #ff4444;
      font-size: 48px;
      font-weight: bold;
      text-shadow: 0 0 10px rgba(255, 68, 68, 0.8);
      pointer-events: none;
      z-index: 999;
      animation: drainFade 0.5s ease-out;
    `;
    drainMessage.textContent = '球已流失!';
    document.body.appendChild(drainMessage);

    setTimeout(() => drainMessage.remove(), 500);
  }

  gameOver() {
    this.isGameOver = true;

    // 显示游戏结束信息
    const gameOverDiv = document.createElement('div');
    gameOverDiv.id = 'game-over';
    gameOverDiv.innerHTML = `
      <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                  background: rgba(0,0,0,0.8); padding: 40px; border-radius: 20px;
                  text-align: center; color: white; font-family: Arial; z-index: 1000;">
        <h1 style="color: #ffd700; margin-bottom: 20px;">游戏结束</h1>
        <p style="font-size: 24px; margin-bottom: 20px;">最终分数: ${this.score}</p>
        <p style="font-size: 16px; color: #aaa;">按空格键重新开始</p>
      </div>
    `;
    document.body.appendChild(gameOverDiv);
  }

  resetGame() {
    // 移除游戏结束界面
    const gameOverDiv = document.getElementById('game-over');
    if (gameOverDiv) {
      gameOverDiv.remove();
    }

    // 重置状态
    this.score = 0;
    this.ballsRemaining = 3;
    this.isGameOver = false;

    // 更新 UI
    this.scoreElement.textContent = this.score;
    this.ballsElement.textContent = this.ballsRemaining;

    // 重置弹球
    this.ball.reset();
  }

  update(deltaTime) {
    // 更新物理世界
    this.world.step(1 / 60, deltaTime, 3);

    // 更新弹球
    this.ball.update();

    // 更新挡板
    this.leftFlipper.update(deltaTime);
    this.rightFlipper.update(deltaTime);

    // 更新弹射器并检测碰撞
    this.bumpers.forEach(bumper => {
      bumper.update(deltaTime);
      if (this.ball.isActive && bumper.checkCollision(this.ball.body)) {
        this.addScore(bumper.getScoreValue());
      }
    });

    // 检查弹球是否进入排水区或出界
    if (this.ball.isActive) {
      if (this.ball.isInDrain()) {
        // 视觉反馈：显示"球已流失！"消息
        this.showDrainEffect();
        // 延迟 300ms 后丢失球（让视觉效果播放）
        setTimeout(() => this.loseBall(), 300);
        this.ball.isActive = false; // 防止重复触发
      } else if (this.ball.isOutOfBounds()) {
        this.loseBall();
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const deltaTime = this.clock.getDelta();

    // 更新游戏逻辑
    if (!this.isGameOver) {
      this.update(deltaTime);
    }

    // 渲染场景
    this.renderer.render(this.scene, this.camera);
  }
}

// 启动游戏
window.addEventListener('DOMContentLoaded', () => {
  new PinballGame();
});
