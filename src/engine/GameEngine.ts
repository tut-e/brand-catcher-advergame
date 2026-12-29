import type { BrandTheme } from "../config/theme";
import { EffectsManager } from "./systems/EffectsManager";

export interface GameCallbacks {
  onScoreChange: (score: number) => void;
  onTimeChange: (timeLeft: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface FallingItem {
  x: number;
  y: number;
  radius: number;
  speed: number;
  type: "bonus" | "super" | "hazard";
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: BrandTheme;
  private callbacks: GameCallbacks;

  private animationId: number | null = null;
  private lastTime = 0;
  private isRunning = false;

  private width = 0;
  private height = 0;

  // Игровое состояние
  private score = 0;
  private timeLeft = 30;
  private timerAccumulator = 0;
  private spawnAccumulator = 0;

  // Игрок
  private player = { x: 0, width: 90, height: 18 };
  private items: FallingItem[] = [];
  private effects = new EffectsManager();
  private logoImage: HTMLImageElement | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    initialTheme: BrandTheme,
    callbacks: GameCallbacks,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not initialize 2D context");
    this.ctx = context;

    this.theme = initialTheme;
    this.callbacks = callbacks;

    this.resize();
    this.bindEvents();
    this.loadLogo(initialTheme.logoUrl);
  }

  public updateTheme(newTheme: BrandTheme): void {
    const logoChanged = this.theme.logoUrl !== newTheme.logoUrl;
    this.theme = newTheme;
    if (logoChanged) {
      this.loadLogo(newTheme.logoUrl);
    }
    if (!this.isRunning) {
      this.render();
    }
  }

  private loadLogo(url: string | null): void {
    if (!url) {
      this.logoImage = null;
      return;
    }
    const img = new Image();
    img.src = url;
    img.onload = () => {
      this.logoImage = img;
      if (!this.isRunning) this.render();
    };
  }

  public start(): void {
    this.score = 0;
    this.timeLeft = 30;
    this.items = [];
    this.effects.clear();
    this.player.x = this.width / 2 - this.player.width / 2;
    this.isRunning = true;
    this.lastTime = performance.now();

    this.callbacks.onScoreChange(this.score);
    this.callbacks.onTimeChange(this.timeLeft);

    this.loop(this.lastTime);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public destroy(): void {
    this.stop();
    window.removeEventListener("resize", this.handleResize);
  }

  private handleResize = (): void => {
    this.resize();
    if (!this.isRunning) this.render();
  };

  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private bindEvents(): void {
    window.addEventListener("resize", this.handleResize);

    const movePlayer = (clientX: number) => {
      const rect = this.canvas.getBoundingClientRect();
      const relativeX = clientX - rect.left;
      this.player.x = Math.max(
        0,
        Math.min(
          this.width - this.player.width,
          relativeX - this.player.width / 2,
        ),
      );
    };

    this.canvas.addEventListener("mousemove", (e) => movePlayer(e.clientX));
    this.canvas.addEventListener(
      "touchmove",
      (e) => {
        e.preventDefault();
        if (e.touches[0]) movePlayer(e.touches[0].clientX);
      },
      { passive: false },
    );
  }

  private loop = (timestamp: number): void => {
    if (!this.isRunning) return;

    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.animationId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    // Таймер раунда
    this.timerAccumulator += dt;
    if (this.timerAccumulator >= 1) {
      this.timerAccumulator -= 1;
      this.timeLeft -= 1;
      this.callbacks.onTimeChange(this.timeLeft);

      if (this.timeLeft <= 0) {
        this.stop();
        this.callbacks.onGameOver(this.score);
        return;
      }
    }

    // Спавн предметов
    this.spawnAccumulator += dt;
    if (this.spawnAccumulator >= 0.55) {
      this.spawnAccumulator = 0;
      const rand = Math.random();
      const type: FallingItem["type"] =
        rand < 0.2 ? "hazard" : rand < 0.35 ? "super" : "bonus";

      this.items.push({
        x: Math.random() * (this.width - 40) + 20,
        y: -20,
        radius: type === "super" ? 14 : 16,
        speed: 220 + Math.random() * 140,
        type,
      });
    }

    // Движение и коллизии
    const playerY = this.height - 48;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.y += item.speed * dt;

      const hitPlayer =
        item.y + item.radius >= playerY &&
        item.y - item.radius <= playerY + this.player.height &&
        item.x >= this.player.x &&
        item.x <= this.player.x + this.player.width;

      if (hitPlayer) {
        if (item.type === "hazard") {
          this.score = Math.max(0, this.score - 50);
          this.effects.spawnBurst(item.x, item.y, this.theme.colors.hazard, 22);
          this.effects.spawnFloatingText(
            item.x,
            item.y - 10,
            "-50",
            this.theme.colors.hazard,
          );
        } else {
          const points = item.type === "super" ? 30 : 10;
          const color =
            item.type === "super"
              ? this.theme.colors.superBonus
              : this.theme.colors.bonus;
          this.score += points;
          this.effects.spawnBurst(
            item.x,
            item.y,
            color,
            item.type === "super" ? 20 : 12,
          );
          this.effects.spawnFloatingText(
            item.x,
            item.y - 10,
            `+${points}`,
            color,
          );
        }
        this.callbacks.onScoreChange(this.score);
        this.items.splice(i, 1);
        continue;
      }

      if (item.y - item.radius > this.height) {
        this.items.splice(i, 1);
      }
    }
    this.effects.update(dt);
  }

  private render(): void {
    const { colors, brandName } = this.theme;

    // Фон
    this.ctx.fillStyle = colors.background;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Водяной знак бренда в центре
    this.ctx.save();
    this.ctx.globalAlpha = 0.14;
    if (this.logoImage) {
      const size = Math.min(this.width, this.height) * 0.35;
      this.ctx.drawImage(
        this.logoImage,
        this.width / 2 - size / 2,
        this.height / 2 - size / 2,
        size,
        size,
      );
    } else {
      this.ctx.fillStyle = colors.text;
      this.ctx.font = "bold 28px sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText(
        brandName.toUpperCase(),
        this.width / 2,
        this.height / 2,
      );
    }
    this.ctx.restore();

    // Платформа игрока
    const playerY = this.height - 48;
    this.ctx.fillStyle = colors.primary;
    this.ctx.beginPath();
    this.ctx.roundRect(
      this.player.x,
      playerY,
      this.player.width,
      this.player.height,
      9,
    );
    this.ctx.fill();

    // Падающие предметы
    for (const item of this.items) {
      this.ctx.fillStyle =
        item.type === "hazard"
          ? colors.hazard
          : item.type === "super"
            ? colors.superBonus
            : colors.bonus;

      this.ctx.beginPath();
      this.ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.effects.render(this.ctx);
  }
}
