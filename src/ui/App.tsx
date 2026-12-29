import { useEffect, useRef, useState } from "react";
import { DEFAULT_THEME, type BrandTheme } from "../config/theme";
import { GameEngine } from "../engine/GameEngine";
import { BrandStudio } from "./components/BrandStudio";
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

  useEffect(() => {
    // 1. Обновляем заголовок вкладки под имя бренда
    document.title = `${theme.brandName} — Promo Game`;

    // 2. Обновляем фавиконку вкладки
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    if (theme.logoUrl) {
      link.href = theme.logoUrl;
    } else {
      // Фолбэк на цветной кружок в акцентном цвете, если логотип удалён
      const fallbackSvg = `<svg xmlns="http://w3.org" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="${theme.colors.primary}"/></svg>`;
      link.href = `data:image/svg+xml;utf8,${encodeURIComponent(fallbackSvg)}`;
    }
  }, [theme.brandName, theme.logoUrl, theme.colors.primary]);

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
                background: "rgba(15, 23, 42, 0.88)",
                backdropFilter: "blur(4px)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: 24,
                textAlign: "center",
              }}
            >
              <h2 style={{ fontSize: 26 }}>{theme.brandName}</h2>
              <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 6 }}>
                Ловите бонусы за 30 секунд и заберите скидку до{" "}
                <strong style={{ color: "#fff" }}>
                  {theme.promo.tiers[theme.promo.tiers.length - 1]?.discount}
                </strong>
              </p>

              {/* Визуальная легенда предметов */}
              <div
                style={{
                  width: "100%",
                  background: "rgba(30, 41, 59, 0.7)",
                  border: "1px solid #334155",
                  borderRadius: 14,
                  padding: 14,
                  marginTop: 18,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  fontSize: 13,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        background: theme.colors.bonus,
                        display: "inline-block",
                      }}
                    />
                    <span>Обычный бонус</span>
                  </div>
                  <strong style={{ color: theme.colors.bonus }}>
                    +10 очков
                  </strong>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        background: theme.colors.superBonus,
                        display: "inline-block",
                      }}
                    />
                    <span>Супер-бонус</span>
                  </div>
                  <strong style={{ color: theme.colors.superBonus }}>
                    +30 очков
                  </strong>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        background: theme.colors.hazard,
                        display: "inline-block",
                      }}
                    />
                    <span>Опасность (сброс комбо)</span>
                  </div>
                  <strong style={{ color: theme.colors.hazard }}>
                    -50 очков
                  </strong>
                </div>

                <div
                  style={{
                    borderTop: "1px solid #334155",
                    paddingTop: 8,
                    color: "#cbd5e1",
                    fontSize: 12,
                  }}
                >
                  🔥 3 бонуса подряд без промаха = <strong>комбо до x4</strong>
                </div>
              </div>

              {/* Подсказка по управлению */}
              <div style={{ marginTop: 14, fontSize: 12, color: "#94a3b8" }}>
                Управление: <strong>Свайп пальцем</strong> ·{" "}
                <strong>Мышь</strong> · клавиши <strong>A / D</strong> или{" "}
                <strong>← / →</strong>
              </div>

              <button
                onClick={handleStart}
                style={{
                  marginTop: 18,
                  width: "100%",
                  padding: "13px 28px",
                  borderRadius: 12,
                  border: "none",
                  background: theme.colors.primary,
                  color: "#0f172a",
                  fontWeight: "bold",
                  fontSize: 15,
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
      {studioOpen && <BrandStudio theme={theme} onChange={setTheme} />}
    </div>
  );
}

export default App;
