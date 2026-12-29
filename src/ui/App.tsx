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

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 768 : false,
  );

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (!engineRef.current || status !== "playing") return;

    if (isMobile && studioOpen) {
      engineRef.current.pause();
    } else {
      engineRef.current.resume();
    }
  }, [isMobile, studioOpen, status]);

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
      const fallbackSvg = `<svg xmlns="http://w3.org" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="${theme.colors.primary}"/></svg>`;
      link.href = `data:image/svg+xml;utf8,${encodeURIComponent(fallbackSvg)}`;
    }
  }, [theme.brandName, theme.logoUrl, theme.colors.primary]);

  const handleStart = () => {
    setStatus("playing");
    engineRef.current?.start();
  };

  useEffect(() => {
    if (status !== "idle" || studioOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        handleStart();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [status, studioOpen]);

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
        height: "100dvh",
        width: "100vw",
        background: "#020617",
        color: "#fff",
        fontFamily: "sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Игровая зона */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          padding: isMobile ? 0 : 16,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isMobile ? "100%" : 420,
            height: isMobile ? "100%" : "min(90dvh, 780px)",
            position: "relative",
            borderRadius: isMobile ? 0 : 20,
            overflow: "hidden",
            boxShadow: isMobile ? "none" : "0 20px 50px rgba(0,0,0,0.6)",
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
              top: "max(14px, env(safe-area-inset-top))",
              left: 16,
              right: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              pointerEvents: "none",
              fontWeight: "bold",
              fontSize: isMobile ? 14 : 15,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span>Очки: {score}</span>
              {multiplier > 1 && (
                <span
                  style={{
                    background: theme.colors.primary,
                    color: "#0f172a",
                    padding: "2px 7px",
                    borderRadius: 999,
                    fontSize: 12,
                  }}
                >
                  x{multiplier}
                </span>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span>{timeLeft}с</span>
              <button
                onClick={toggleMute}
                title={isMuted ? "Включить звук" : "Выключить звук"}
                style={{
                  pointerEvents: "auto",
                  background: "rgba(15, 23, 42, 0.75)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "#fff",
                  borderRadius: 8,
                  padding: "5px 8px",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                {isMuted ? "🔇" : "🔊"}
              </button>
              {isMobile && (
                <button
                  onClick={() => setStudioOpen((v) => !v)}
                  style={{
                    pointerEvents: "auto",
                    background: "rgba(15, 23, 42, 0.85)",
                    border: `1px solid ${theme.colors.primary}`,
                    color: "#fff",
                    borderRadius: 8,
                    padding: "5px 10px",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: "bold",
                  }}
                >
                  🎨 Бренд
                </button>
              )}
            </div>
          </div>
          {/* Экран старта */}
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
                padding: 20,
                textAlign: "center",
              }}
            >
              <h2 style={{ fontSize: 24 }}>{theme.brandName}</h2>
              <p style={{ color: "#94a3b8", fontSize: 13, marginTop: 6 }}>
                Ловите бонусы за 30 секунд и заберите скидку до{" "}
                <strong style={{ color: "#fff" }}>
                  {theme.promo.tiers[theme.promo.tiers.length - 1]?.discount}
                </strong>
              </p>

              {/* Легенда предметов */}
              <div
                style={{
                  width: "100%",
                  background: "rgba(30, 41, 59, 0.7)",
                  border: "1px solid #334155",
                  borderRadius: 14,
                  padding: 12,
                  marginTop: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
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
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: theme.colors.bonus,
                        display: "inline-block",
                      }}
                    />
                    <span>Обычный бонус</span>
                  </div>
                  <strong style={{ color: theme.colors.bonus }}>+10</strong>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: theme.colors.superBonus,
                        display: "inline-block",
                      }}
                    />
                    <span>Супер-бонус</span>
                  </div>
                  <strong style={{ color: theme.colors.superBonus }}>
                    +30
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
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: theme.colors.hazard,
                        display: "inline-block",
                      }}
                    />
                    <span>Опасность (сброс комбо)</span>
                  </div>
                  <strong style={{ color: theme.colors.hazard }}>-50</strong>
                </div>

                <div
                  style={{
                    borderTop: "1px solid #334155",
                    paddingTop: 6,
                    color: "#cbd5e1",
                    fontSize: 12,
                  }}
                >
                  🔥 3 бонуса подряд = <strong>комбо до x4</strong>
                </div>
              </div>

              <div style={{ marginTop: 12, fontSize: 12, color: "#94a3b8" }}>
                Управление: <strong>Тап / Свайп</strong> · <strong>Мышь</strong>{" "}
                · <strong>A / D</strong>
              </div>

              <button
                onClick={handleStart}
                style={{
                  marginTop: 16,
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

          {status === "gameover" && (
            <PromoModal score={score} theme={theme} onRestart={handleStart} />
          )}
        </div>

        {/* Кнопка открытия студии на десктопе */}
        {!isMobile && (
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
        )}
      </div>

      {/* Панель студии: боковая на десктопе, модальная шторка на мобильных */}
      {studioOpen && (
        <div
          style={
            isMobile
              ? {
                  position: "fixed",
                  inset: 0,
                  zIndex: 50,
                  background: "rgba(2, 6, 23, 0.8)",
                  display: "flex",
                  justifyContent: "flex-end",
                }
              : { display: "flex" }
          }
        >
          <BrandStudio
            theme={theme}
            onChange={setTheme}
            onClose={isMobile ? () => setStudioOpen(false) : undefined}
          />
        </div>
      )}
    </div>
  );
}

export default App;
