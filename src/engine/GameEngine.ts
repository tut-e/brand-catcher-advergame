import type { BrandTheme } from "../config/theme";
import { SoundManager } from "./core/SoundManager";
import { EffectsManager } from "./systems/EffectsManager";

export interface GameCallbacks {
  onScoreChange: (score: number) => void;
  onTimeChange: (timeLeft: number) => void;
  onComboChange: (multiplier: number, streak: number) => void;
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
  private isPaused = false;

  private width = 0;
  private height = 0;

  // Игровое состояние
  private score = 0;
  private streak = 0;
  private multiplier = 1;
  private shakeTime = 0;
  private shakeIntensity = 0;

  private timeLeft = 30;
  private timerAccumulator = 0;
  private spawnAccumulator = 0;

  // Игрок
  private player = {
    x: 0,
    targetX: 0,
    width: 90,
    height: 18,
    speed: 560,
    smoothing: 18,
  };
  private keys = { left: false, right: false };
  private items: FallingItem[] = [];
  private effects = new EffectsManager();
  private sound = new SoundManager();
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
    if (!this.isRunning || this.isPaused) {
      this.render();
    }
  }

  public setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  private loadLogo(url: string | null): void {
    if (!url) {
      this.logoImage = null;
      return;
    }
    const img = new Image();
    img.src = url;
    img.onload = () => {
      if (this.theme.logoUrl === url) {
        this.logoImage = img;
        if (!this.isRunning || this.isPaused) this.render();
      }
    };
  }

  public start(): void {
    this.score = 0;
    this.timeLeft = 30;
    this.timerAccumulator = 0;
    this.spawnAccumulator = 0;
    this.items = [];
    this.effects.clear();

    this.streak = 0;
    this.multiplier = 1;
    this.shakeTime = 0;
    this.callbacks.onComboChange(this.multiplier, this.streak);

    const centerX = this.width / 2 - this.player.width / 2;
    this.player.x = centerX;
    this.player.targetX = centerX;

    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();

    this.callbacks.onScoreChange(this.score);
    this.callbacks.onTimeChange(this.timeLeft);

    this.loop(this.lastTime);
  }

  public stop(): void {
    this.isRunning = false;
    this.isPaused = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public pause(): void {
    if (!this.isRunning || this.isPaused) return;
    this.isPaused = true;
    this.keys.left = false;
    this.keys.right = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public resume(): void {
    if (!this.isRunning || !this.isPaused) return;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public destroy(): void {
    this.stop();
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.canvas.removeEventListener("mousemove", this.handleMouseMove);
    this.canvas.removeEventListener("touchstart", this.handleTouchMove);
    this.canvas.removeEventListener("touchmove", this.handleTouchMove);
  }

  private handleResize = (): void => {
    this.resize();
    if (!this.isRunning || this.isPaused) this.render();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      this.keys.left = true;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      this.keys.right = true;
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      this.keys.left = false;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      this.keys.right = false;
    }
  };

  private movePlayer(clientX: number): void {
    const rect = this.canvas.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    this.player.targetX = Math.max(
      0,
      Math.min(
        this.width - this.player.width,
        relativeX - this.player.width / 2,
      ),
    );
  }

  private handleMouseMove = (e: MouseEvent): void => {
    this.movePlayer(e.clientX);
  };

  private handleTouchMove = (e: TouchEvent): void => {
    e.preventDefault();
    if (e.touches[0]) {
      this.movePlayer(e.touches[0].clientX);
    }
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
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    this.canvas.addEventListener("mousemove", this.handleMouseMove);
    this.canvas.addEventListener("touchstart", this.handleTouchMove, {
      passive: false,
    });
    this.canvas.addEventListener("touchmove", this.handleTouchMove, {
      passive: false,
    });
  }

  private loop = (timestamp: number): void => {
    if (!this.isRunning || this.isPaused) return;

    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.animationId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    // Затухание тряски камеры
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    // 1. Управление с клавиатуры (сдвигаем целевую координату)
    const dir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (dir !== 0) {
      this.player.targetX = Math.max(
        0,
        Math.min(
          this.width - this.player.width,
          this.player.targetX + dir * this.player.speed * dt,
        ),
      );
    }

    // 2. Плавная интерполяция (Lerp) с ограничением максимальной скорости
    const diff = this.player.targetX - this.player.x;
    if (Math.abs(diff) > 0.1) {
      const factor = 1 - Math.exp(-this.player.smoothing * dt);
      const step = diff * factor;
      const maxStep = this.player.speed * 1.45 * dt;
      const clampedStep = Math.max(-maxStep, Math.min(maxStep, step));
      this.player.x += clampedStep;
    } else {
      this.player.x = this.player.targetX;
    }

    // Таймер раунда
    this.timerAccumulator += dt;
    if (this.timerAccumulator >= 1) {
      this.timerAccumulator -= 1;
      this.timeLeft -= 1;
      this.callbacks.onTimeChange(this.timeLeft);

      if (this.timeLeft <= 0) {
        this.sound.playGameOver();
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
        item.x + item.radius >= this.player.x &&
        item.x - item.radius <= this.player.x + this.player.width;

      if (hitPlayer) {
        if (item.type === "hazard") {
          this.score = Math.max(0, this.score - 50);
          this.streak = 0;
          this.multiplier = 1;
          this.shakeTime = 0.25;
          this.shakeIntensity = 9;
          this.sound.playExplosion();
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(100);
          }

          this.callbacks.onComboChange(this.multiplier, this.streak);
          this.effects.spawnBurst(item.x, item.y, this.theme.colors.hazard, 22);
          this.effects.spawnFloatingText(
            item.x,
            item.y - 10,
            "-50",
            this.theme.colors.hazard,
          );
        } else {
          this.streak += 1;
          const newMultiplier = Math.min(4, 1 + Math.floor(this.streak / 3));
          const leveledUp = newMultiplier > this.multiplier;
          this.multiplier = newMultiplier;
          this.sound.playCatch(item.type === "super", this.multiplier);

          const basePoints = item.type === "super" ? 30 : 10;
          const points = basePoints * this.multiplier;
          const color =
            item.type === "super"
              ? this.theme.colors.superBonus
              : this.theme.colors.bonus;

          this.score += points;
          this.callbacks.onComboChange(this.multiplier, this.streak);
          this.effects.spawnBurst(
            item.x,
            item.y,
            color,
            item.type === "super" ? 20 : 12,
          );

          const label = leveledUp ? `COMBO x${this.multiplier}!` : `+${points}`;
          this.effects.spawnFloatingText(item.x, item.y - 10, label, color);
        }

        this.callbacks.onScoreChange(this.score);
        this.items.splice(i, 1);
        continue;
      }

      // Если предмет улетел вниз за экран
      if (item.y - item.radius > this.height) {
        if (item.type !== "hazard" && this.streak > 0) {
          this.streak = 0;
          this.multiplier = 1;
          this.callbacks.onComboChange(this.multiplier, this.streak);
        }
        this.items.splice(i, 1);
      }
    }

    this.effects.update(dt);
  }

  private render(): void {
    const { colors, brandName } = this.theme;

    this.ctx.save();
    if (this.shakeTime > 0) {
      const dx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const dy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      this.ctx.translate(dx, dy);
    }

    // Фон (заливаем с небольшим запасом, чтобы при тряске не было белых краёв)
    this.ctx.fillStyle = colors.background;
    this.ctx.fillRect(-15, -15, this.width + 30, this.height + 30);

    // Водяной знак бренда в центре (с сохранением пропорций)
    this.ctx.save();
    this.ctx.globalAlpha = 0.14;
    if (this.logoImage && this.logoImage.naturalWidth > 0) {
      const maxSize = Math.min(this.width, this.height) * 0.42;
      const scale = Math.min(
        maxSize / this.logoImage.naturalWidth,
        maxSize / this.logoImage.naturalHeight,
      );
      const drawWidth = this.logoImage.naturalWidth * scale;
      const drawHeight = this.logoImage.naturalHeight * scale;

      this.ctx.drawImage(
        this.logoImage,
        this.width / 2 - drawWidth / 2,
        this.height / 2 - drawHeight / 2,
        drawWidth,
        drawHeight,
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
    this.ctx.restore();
  }
}
