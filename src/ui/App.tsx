import { useEffect, useRef, useState } from "react";
import { DEFAULT_THEME, type BrandTheme } from "../config/theme";
import { GameEngine } from "../engine/GameEngine";
import { PromoModal } from "./components/PromoModal";

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [theme, setTheme] = useState<BrandTheme>(DEFAULT_THEME);
  const [score, setScore] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [status, setStatus] = useState<"idle" | "playing" | "gameover">("idle");
  const [studioOpen, setStudioOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current, theme, {
      onScoreChange: setScore,
      onTimeChange: setTimeLeft,
      onComboChange: (mult) => setMultiplier(mult),
      onGameOver: () => setStatus("gameover"),
    });

    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  useEffect(() => {
    engineRef.current?.updateTheme(theme);
  }, [theme]);

  const handleStart = () => {
    setStatus("playing");
    engineRef.current?.start();
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setTheme((prev) => ({ ...prev, logoUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#020617",
        color: "#fff",
        fontFamily: "sans-serif",
      }}
    >
      {/* Игровая зона (Mobile-First контейнер) */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            height: "90vh",
            position: "relative",
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
          }}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              touchAction: "none",
            }}
          />

          {/* HUD */}
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              right: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              pointerEvents: "none",
              fontWeight: "bold",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span>Очки: {score}</span>
              {multiplier > 1 && (
                <span
                  style={{
                    background: theme.colors.primary,
                    color: "#0f172a",
                    padding: "2px 8px",
                    borderRadius: 999,
                    fontSize: 13,
                  }}
                >
                  x{multiplier}
                </span>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span>Время: {timeLeft}с</span>
              <button
                onClick={toggleMute}
                title={isMuted ? "Включить звук" : "Выключить звук"}
                style={{
                  pointerEvents: "auto",
                  background: "rgba(15, 23, 42, 0.7)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "#fff",
                  borderRadius: 8,
                  padding: "4px 8px",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                {isMuted ? "🔇" : "🔊"}
              </button>
            </div>
          </div>

          {/* Стартовый экран */}
          {status === "idle" && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(15, 23, 42, 0.85)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: 24,
                textAlign: "center",
              }}
            >
              <h2>{theme.brandName}</h2>
              <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 8 }}>
                Ловите бонусы, собирайте комбо и выиграйте скидку до{" "}
                {theme.promo.tiers[theme.promo.tiers.length - 1]?.discount}
              </p>
              <button
                onClick={handleStart}
                style={{
                  marginTop: 20,
                  padding: "12px 28px",
                  borderRadius: 12,
                  border: "none",
                  background: theme.colors.primary,
                  color: "#0f172a",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Начать игру
              </button>
            </div>
          )}

          {/* Модальное окно промокода и лид-формы */}
          {status === "gameover" && (
            <PromoModal score={score} theme={theme} onRestart={handleStart} />
          )}
        </div>

        {/* Кнопка открытия студии бренда */}
        <button
          onClick={() => setStudioOpen((v) => !v)}
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            padding: "10px 16px",
            borderRadius: 10,
            border: "1px solid #334155",
            background: "#0f172a",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          {studioOpen ? "Закрыть студию" : "Примерить свой бренд"}
        </button>
      </div>

      {/* Панель кастомизации бренда (Brand Studio) */}
      {studioOpen && (
        <aside
          style={{
            width: 320,
            background: "#0f172a",
            borderLeft: "1px solid #1e293b",
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <h3>Brand Studio</h3>
          <label>
            Название бренда:
            <input
              type="text"
              value={theme.brandName}
              onChange={(e) =>
                setTheme({ ...theme, brandName: e.target.value })
              }
              style={{
                width: "100%",
                marginTop: 4,
                padding: 8,
                borderRadius: 6,
              }}
            />
          </label>
          <label>
            Логотип (PNG/SVG):
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              style={{ marginTop: 4 }}
            />
          </label>
          <label>
            Акцентный цвет:
            <input
              type="color"
              value={theme.colors.primary}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  colors: { ...theme.colors, primary: e.target.value },
                })
              }
              style={{ width: "100%", height: 36, marginTop: 4 }}
            />
          </label>
          <label>
            Базовый промокод:
            <input
              type="text"
              value={theme.promo.baseCode}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  promo: {
                    ...theme.promo,
                    baseCode: e.target.value.toUpperCase(),
                  },
                })
              }
              style={{
                width: "100%",
                marginTop: 4,
                padding: 8,
                borderRadius: 6,
              }}
            />
          </label>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            <input
              type="checkbox"
              checked={theme.promo.requireLeadContact}
              onChange={(e) =>
                setTheme({
                  ...theme,
                  promo: {
                    ...theme.promo,
                    requireLeadContact: e.target.checked,
                  },
                })
              }
            />
            Запрашивать Email/TG за промокод
          </label>
        </aside>
      )}
    </div>
  );
}

export default App;
