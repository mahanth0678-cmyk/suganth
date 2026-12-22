const GAME_CONFIG = Object.freeze({
  title: "Suganth",
  targetFps: 60,
  maxDeltaTime: 0.1,
});

const gameState = {
  running: false,
  elapsedTime: 0,
  deltaTime: 0,
  fps: 0,
  activeScene: null,
};

class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");

    if (!this.context) {
      throw new Error("Canvas 2D rendering is not supported.");
    }

    this.width = 0;
    this.height = 0;
    this.resize();
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.width = Math.max(1, bounds.width);
    this.height = Math.max(1, bounds.height);
    this.canvas.width = Math.round(this.width * pixelRatio);
    this.canvas.height = Math.round(this.height * pixelRatio);
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  beginFrame() {
    this.context.clearRect(0, 0, this.width, this.height);
  }

  drawBackground() {
    const gradient = this.context.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, "#1d2940");
    gradient.addColorStop(1, "#080a0f");
    this.context.fillStyle = gradient;
    this.context.fillRect(0, 0, this.width, this.height);
  }

  drawTitle(title, subtitle) {
    const context = this.context;
    context.save();
    context.textAlign = "center";
    context.fillStyle = "#f4f7ff";
    context.font = "700 48px system-ui";
    context.fillText(title, this.width / 2, this.height / 2 - 16);
    context.fillStyle = "#9ba8c2";
    context.font = "400 18px system-ui";
    context.fillText(subtitle, this.width / 2, this.height / 2 + 24);
    context.restore();
  }
}

class Scene {
  constructor(name, game) {
    this.name = name;
    this.game = game;
  }

  enter() {}

  exit() {}

  update() {}

  render() {}
}

class CryogenicVaultScene extends Scene {
  constructor(game) {
    super("vault", game);
    this.elapsed = 0;
  }

  update(deltaTime) {
    this.elapsed += deltaTime;
  }

  drawPipe(context, x, y, length, vertical, pulse) {
    const width = 42;
    const end = length;

    context.save();
    context.shadowColor = `rgba(65, 216, 255, ${0.24 + pulse * 0.22})`;
    context.shadowBlur = 16 + pulse * 12;
    context.fillStyle = "#1d3441";
    context.strokeStyle = "#65dfff";
    context.lineWidth = 3;

    if (vertical) {
      context.fillRect(x - width / 2, y, width, end);
      context.strokeRect(x - width / 2, y, width, end);
      context.fillStyle = "#91efff";
      context.fillRect(x - 3, y, 6, end);
    } else {
      context.fillRect(x, y - width / 2, end, width);
      context.strokeRect(x, y - width / 2, end, width);
      context.fillStyle = "#91efff";
      context.fillRect(x, y - 3, end, 6);
    }

    context.restore();
  }

  drawValve(context, x, y, pulse) {
    context.save();
    context.translate(x, y);
    context.rotate(pulse * 0.08);
    context.strokeStyle = "#8aacc0";
    context.fillStyle = "#253947";
    context.lineWidth = 8;
    context.beginPath();
    context.arc(0, 0, 26, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(-20, 0);
    context.lineTo(20, 0);
    context.moveTo(0, -20);
    context.lineTo(0, 20);
    context.stroke();
    context.restore();
  }

  drawFrostCrystal(context, x, y, size, phase) {
    context.save();
    context.translate(x, y);
    context.rotate(Math.sin(phase) * 0.08);
    context.shadowColor = "#a9efff";
    context.shadowBlur = 12;
    context.fillStyle = "rgba(154, 238, 255, 0.32)";
    context.strokeStyle = "rgba(218, 251, 255, 0.72)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, -size);
    context.lineTo(size * 0.38, 0);
    context.lineTo(0, size * 0.24);
    context.lineTo(-size * 0.38, 0);
    context.closePath();
    context.fill();
    context.stroke();
    context.beginPath();
    context.moveTo(0, -size);
    context.lineTo(0, size * 0.24);
    context.moveTo(-size * 0.38, 0);
    context.lineTo(size * 0.38, 0);
    context.stroke();
    context.restore();
  }

  drawFrozenWall(context, time) {
    const wallGradient = context.createLinearGradient(0, 0, 0, 500);
    wallGradient.addColorStop(0, "#4b7182");
    wallGradient.addColorStop(0.45, "#243d4b");
    wallGradient.addColorStop(1, "#13232d");
    context.fillStyle = wallGradient;
    context.fillRect(0, 0, 1280, 505);

    context.strokeStyle = "rgba(126, 224, 245, 0.22)";
    context.lineWidth = 2;
    for (let x = 0; x <= 1280; x += 160) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, 505);
      context.stroke();
    }

    context.fillStyle = "rgba(160, 240, 255, 0.08)";
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 137 + 40) % 1280;
      const y = (i * 71 + 22) % 430;
      const length = 36 + (i * 19) % 90;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 7, y + length);
      context.lineTo(x + 15, y + length * 0.55);
      context.lineTo(x + 22, y + length);
      context.lineTo(x + 29, y + 8);
      context.closePath();
      context.fill();
    }

    context.strokeStyle = "rgba(190, 247, 255, 0.28)";
    for (let i = 0; i < 9; i += 1) {
      const x = 90 + i * 145;
      const drift = Math.sin(time * 0.8 + i) * 6;
      context.beginPath();
      context.moveTo(x + drift, 0);
      context.bezierCurveTo(x - 15, 110, x + 24, 190, x + drift, 300);
      context.stroke();
    }
  }

  drawFloor(context, time) {
    const floorGradient = context.createLinearGradient(0, 410, 0, 720);
    floorGradient.addColorStop(0, "#2d5768");
    floorGradient.addColorStop(0.38, "#183744");
    floorGradient.addColorStop(1, "#08151d");
    context.fillStyle = floorGradient;
    context.beginPath();
    context.moveTo(0, 410);
    context.lineTo(1280, 410);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();

    context.strokeStyle = "rgba(99, 219, 240, 0.19)";
    context.lineWidth = 2;
    for (let i = 0; i < 13; i += 1) {
      const x = i * 110 - 60;
      context.beginPath();
      context.moveTo(640 + (x - 640) * 0.12, 410);
      context.lineTo(x, 720);
      context.stroke();
    }

    for (let i = 0; i < 9; i += 1) {
      const y = 420 + i * i * 4.2;
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(1280, y);
      context.stroke();
    }

    context.fillStyle = "rgba(155, 245, 255, 0.1)";
    context.beginPath();
    context.moveTo(0, 568);
    context.lineTo(1280, 530);
    context.lineTo(1280, 585);
    context.lineTo(0, 625);
    context.closePath();
    context.fill();

    const shine = (Math.sin(time * 1.4) + 1) * 0.5;
    context.fillStyle = `rgba(113, 227, 255, ${0.04 + shine * 0.04})`;
    context.fillRect(0, 408, 1280, 3);
  }

  drawMechanicalDetails(context, time) {
    const pulse = (Math.sin(time * 2.4) + 1) * 0.5;

    context.fillStyle = "#142934";
    context.strokeStyle = "#668e9e";
    context.lineWidth = 4;
    context.fillRect(48, 122, 248, 310);
    context.strokeRect(48, 122, 248, 310);
    context.fillRect(984, 122, 248, 310);
    context.strokeRect(984, 122, 248, 310);

    for (const panelX of [72, 1008]) {
      for (let row = 0; row < 3; row += 1) {
        context.fillStyle = row === 1 ? "#1c4b5a" : "#1d3440";
        context.fillRect(panelX, 156 + row * 82, 200, 58);
        context.strokeRect(panelX, 156 + row * 82, 200, 58);
        context.fillStyle = "#91efff";
        context.fillRect(panelX + 18, 176 + row * 82, 64 + (row * 19) % 40, 4);
      }
    }

    this.drawPipe(context, 32, 82, 350, true, pulse);
    this.drawPipe(context, 1248, 82, 350, true, pulse);
    this.drawPipe(context, 192, 72, 820, false, pulse);
    this.drawPipe(context, 190, 456, 900, false, pulse);
    this.drawValve(context, 110, 280, time);
    this.drawValve(context, 1170, 280, time + 1.8);

    context.fillStyle = "#6b8995";
    for (let i = 0; i < 12; i += 1) {
      const x = i < 6 ? 68 + i * 38 : 1004 + (i - 6) * 38;
      const y = 410;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();
    }
  }

  drawVaultDoor(context, time) {
    const glow = (Math.sin(time * 2.1) + 1) * 0.5;
    context.save();
    context.shadowColor = `rgba(81, 229, 255, ${0.18 + glow * 0.2})`;
    context.shadowBlur = 24;
    context.fillStyle = "#102632";
    context.strokeStyle = "#73d8ea";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(420, 126);
    context.lineTo(860, 126);
    context.lineTo(920, 206);
    context.lineTo(920, 505);
    context.lineTo(360, 505);
    context.lineTo(360, 206);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#1a3945";
    context.fillRect(446, 182, 388, 323);
    context.strokeRect(446, 182, 388, 323);

    context.fillStyle = "#6bc8dd";
    context.fillRect(462, 198, 356, 6);
    context.fillRect(462, 478, 356, 6);
    context.fillStyle = "#c2f7ff";
    context.fillRect(610, 326, 70, 8);

    context.font = "700 20px system-ui";
    context.textAlign = "center";
    context.fillStyle = "rgba(196, 247, 255, 0.72)";
    context.fillText("CRYO VAULT // 07", 640, 224);
    context.restore();
  }

  drawFrostAndMist(context, time) {
    for (let i = 0; i < 14; i += 1) {
      const x = (i * 113 + time * (12 + (i % 3) * 5)) % 1280;
      const y = 540 + (i * 37) % 155;
      const alpha = 0.03 + (i % 4) * 0.012;
      context.fillStyle = `rgba(191, 240, 255, ${alpha})`;
      context.beginPath();
      context.arc(x, y, 28 + (i % 5) * 12, 0, Math.PI * 2);
      context.fill();
    }

    const crystals = [
      [164, 492, 52],
      [248, 566, 34],
      [1040, 530, 46],
      [1112, 622, 31],
      [356, 650, 28],
      [936, 670, 24],
    ];

    crystals.forEach(([x, y, size], index) => {
      this.drawFrostCrystal(context, x, y, size, time + index);
    });

    const glint = (Math.sin(time * 3.2) + 1) * 0.5;
    context.fillStyle = `rgba(220, 253, 255, ${0.2 + glint * 0.35})`;
    context.fillRect(510 + glint * 120, 452, 74, 2);
  }

  drawWorld(context) {
    this.drawFrozenWall(context, this.elapsed);
    this.drawFloor(context, this.elapsed);
    this.drawMechanicalDetails(context, this.elapsed);
    this.drawVaultDoor(context, this.elapsed);
    this.drawFrostAndMist(context, this.elapsed);
  }

  render() {
    const { renderer } = this.game;
    const context = renderer.context;
    const scale = Math.min(renderer.width / 1280, renderer.height / 720);
    const offsetX = (renderer.width - 1280 * scale) / 2;
    const offsetY = (renderer.height - 720 * scale) / 2;

    context.save();
    context.fillStyle = "#081019";
    context.fillRect(0, 0, renderer.width, renderer.height);
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    this.drawWorld(context);
    context.restore();
  }
}

class SceneManager {
  constructor(game) {
    this.game = game;
    this.currentScene = null;
  }

  switchTo(scene) {
    if (this.currentScene) {
      this.currentScene.exit();
    }

    this.currentScene = scene;
    gameState.activeScene = scene.name;
    scene.enter();
  }

  update(deltaTime) {
    if (this.currentScene) {
      this.currentScene.update(deltaTime);
    }
  }

  render() {
    if (this.currentScene) {
      this.currentScene.render();
    }
  }
}

class Game {
  constructor(canvas) {
    this.renderer = new Renderer(canvas);
    this.sceneManager = new SceneManager(this);
    this.lastTimestamp = 0;
    this.frameRequest = null;
    this.fpsFrameCount = 0;
    this.fpsElapsedTime = 0;

    this.onResize = this.onResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  initialize() {
    this.sceneManager.switchTo(new CryogenicVaultScene(this));
    window.addEventListener("resize", this.onResize);
    document.addEventListener("visibilitychange", () => {
      this.lastTimestamp = 0;
    });
    gameState.running = true;
    this.frameRequest = requestAnimationFrame(this.loop);
  }

  onResize() {
    this.renderer.resize();
  }

  loop(timestamp) {
    if (!gameState.running) {
      return;
    }

    const deltaTime = this.lastTimestamp
      ? Math.min((timestamp - this.lastTimestamp) / 1000, GAME_CONFIG.maxDeltaTime)
      : 0;

    this.lastTimestamp = timestamp;
    gameState.deltaTime = deltaTime;
    gameState.elapsedTime += deltaTime;

    this.updateFps(deltaTime);
    this.sceneManager.update(deltaTime);
    this.renderer.beginFrame();
    this.sceneManager.render();

    this.frameRequest = requestAnimationFrame(this.loop);
  }

  updateFps(deltaTime) {
    this.fpsFrameCount += 1;
    this.fpsElapsedTime += deltaTime;

    if (this.fpsElapsedTime >= 1) {
      gameState.fps = Math.round(this.fpsFrameCount / this.fpsElapsedTime);
      this.fpsFrameCount = 0;
      this.fpsElapsedTime = 0;
    }
  }

  stop() {
    gameState.running = false;

    if (this.frameRequest !== null) {
      cancelAnimationFrame(this.frameRequest);
      this.frameRequest = null;
    }
  }
}

const canvas = document.querySelector("#game-canvas");

if (!canvas) {
  throw new Error("Game canvas was not found.");
}

const game = new Game(canvas);
game.initialize();
