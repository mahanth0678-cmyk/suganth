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

class MainScene extends Scene {
  constructor(game) {
    super("main", game);
  }

  render() {
    const { renderer } = this.game;
    renderer.drawBackground();
    renderer.drawTitle(GAME_CONFIG.title, "Game foundation ready");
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
    this.sceneManager.switchTo(new MainScene(this));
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
