import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
  interpolate,
  Easing,
  spring,
  Sequence,
} from "remotion";

export const durationInFrames = 510; // 17s at 30fps

// ═══════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════
const THEME = {
  bg: "#000000",
  bgLight: "#FAFAFA",
  bgCard: "#FFFFFF",
  primary: "#3B82F6",
  primaryDark: "#2563EB",
  text: "#FFFFFF",
  textDark: "#111111",
  textMuted: "#999999",
  textSubtle: "#666666",
  shadow: "rgba(0,0,0,0.08)",
  shadowStrong: "rgba(0,0,0,0.15)",
  accent: "#3B82F6",
  fontMain: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  grain: "rgba(255,255,255,0.015)",
};

// ═══════════════════════════════════════════
// ANIMATION HELPERS
// ═══════════════════════════════════════════
const fadeIn = (frame: number, start: number, dur = 25) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

const fadeOut = (frame: number, start: number, dur = 25) =>
  interpolate(frame, [start, start + dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

const fadeInOut = (frame: number, inStart: number, inDur: number, outStart: number, outDur: number) =>
  interpolate(
    frame,
    [inStart, inStart + inDur, outStart, outStart + outDur],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

const slideUp = (frame: number, fps: number, delay = 0, distance = 40) => {
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 80, mass: 1.2 },
  });
  return {
    opacity: interpolate(p, [0, 1], [0, 1]),
    transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px)`,
  };
};

const slideInFromRight = (frame: number, fps: number, delay = 0, distance = 120) => {
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 20, stiffness: 60, mass: 1.5 },
  });
  return {
    opacity: interpolate(p, [0, 1], [0, 1]),
    transform: `translateX(${interpolate(p, [0, 1], [distance, 0])}px)`,
  };
};

const blurToFocus = (frame: number, start: number, dur = 30) => {
  const blur = interpolate(frame, [start, start + dur], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  return `blur(${blur}px)`;
};

const stagger = (index: number, baseDelay = 0, gap = 10) => baseDelay + index * gap;

const easeOutCubic = Easing.bezier(0.33, 1, 0.68, 1);

// ═══════════════════════════════════════════
// GRAIN OVERLAY COMPONENT
// ═══════════════════════════════════════════
const GrainOverlay: React.FC<{ opacity: number }> = ({ opacity }) => {
  const frame = useCurrentFrame();
  // Pseudo-random grain using frame-based offset
  const seed = frame % 3;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: opacity * 0.4,
        mixBlendMode: "overlay" as const,
        background: `repeating-conic-gradient(
          rgba(255,255,255,${0.03 + seed * 0.005}) 0%,
          transparent 0.5%,
          transparent 1%
        )`,
        backgroundSize: "4px 4px",
        pointerEvents: "none" as const,
        zIndex: 100,
      }}
    />
  );
};

// ═══════════════════════════════════════════
// VIGNETTE COMPONENT
// ═══════════════════════════════════════════
const Vignette: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)`,
      opacity,
      pointerEvents: "none" as const,
      zIndex: 99,
    }}
  />
);

// ═══════════════════════════════════════════
// SCENE 1: CINEMATIC OPENING (0s – 2s, frames 0–60)
// ═══════════════════════════════════════════
const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–15 — black with grain/vignette appearing
  const grainOpacity = fadeIn(frame, 5, 20);
  const vignetteOpacity = fadeIn(frame, 0, 30);

  // Phase: frames 15–55 — typewriter "Design that moves."
  const text = "Design that moves.";
  const typeStart = 15;
  const typeEnd = 52;
  const charsToShow = Math.floor(
    interpolate(frame, [typeStart, typeEnd], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    })
  );
  const displayText = text.slice(0, charsToShow);

  // Cursor blink
  const showCursor = frame >= typeStart && (frame < typeEnd + 15 ? true : frame % 20 < 10);

  // Text opacity
  const textOpacity = fadeIn(frame, typeStart, 5);

  return (
    <AbsoluteFill style={{ background: THEME.bg }}>
      <Vignette opacity={vignetteOpacity} />
      <GrainOverlay opacity={grainOpacity} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        <h1
          style={{
            fontFamily: THEME.fontMain,
            fontSize: 82,
            fontWeight: 700,
            color: THEME.text,
            letterSpacing: "-2px",
            opacity: textOpacity,
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          {displayText}
          <span
            style={{
              opacity: showCursor ? 0.9 : 0,
              color: THEME.accent,
              fontWeight: 300,
              marginLeft: 2,
            }}
          >
            |
          </span>
        </h1>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 2: SUBTITLE REVEAL (2s – 4s, frames 60–120)
// ═══════════════════════════════════════════
const SubtitleScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Phase: frames 0–60 — hold title + fade in subtitle
  const titleOpacity = 1;
  const subtitleOpacity = fadeIn(frame, 10, 35);
  const subtitleY = interpolate(frame, [10, 45], [15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  // Cursor for title settled
  const showCursor = frame % 22 < 11;

  // Fade everything out toward end of scene
  const sceneOut = fadeOut(frame, 50, 10);

  return (
    <AbsoluteFill style={{ background: THEME.bg }}>
      <Vignette opacity={0.8} />
      <GrainOverlay opacity={0.5} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 10,
          opacity: sceneOut,
        }}
      >
        <h1
          style={{
            fontFamily: THEME.fontMain,
            fontSize: 82,
            fontWeight: 700,
            color: THEME.text,
            letterSpacing: "-2px",
            opacity: titleOpacity,
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          Design that moves.
          <span
            style={{
              opacity: showCursor ? 0.7 : 0,
              color: THEME.accent,
              fontWeight: 300,
              marginLeft: 2,
            }}
          >
            |
          </span>
        </h1>
        <p
          style={{
            fontFamily: THEME.fontMain,
            fontSize: 28,
            fontWeight: 400,
            color: THEME.textMuted,
            marginTop: 24,
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleY}px)`,
            letterSpacing: "0.5px",
          }}
        >
          Crafted entirely in pure TypeScript.
        </p>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 3: UI MATERIALIZING (4s – 7s, frames 120–210)
// ═══════════════════════════════════════════
const UIMaterializeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–90 — transition from dark to light, UI elements appear
  const bgTransition = interpolate(frame, [0, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  const bgColor = `rgb(${Math.round(interpolate(bgTransition, [0, 1], [0, 250]))}, ${Math.round(interpolate(bgTransition, [0, 1], [0, 250]))}, ${Math.round(interpolate(bgTransition, [0, 1], [0, 250]))})`;

  // Button slide up with blur
  const buttonAnim = slideUp(frame, fps, 20, 50);
  const buttonBlur = blurToFocus(frame, 20, 35);

  // Phone mockup slide from right
  const phoneAnim = slideInFromRight(frame, fps, 30, 200);

  // Cards
  const card1Anim = slideUp(frame, fps, 40, 35);
  const card2Anim = slideUp(frame, fps, 50, 35);
  const card3Anim = slideUp(frame, fps, 60, 35);

  return (
    <AbsoluteFill style={{ background: bgColor }}>
      {/* Subtle grid background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: interpolate(bgTransition, [0.5, 1], [0, 0.03], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Primary CTA Button */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 420,
          ...buttonAnim,
          filter: buttonBlur,
          zIndex: 20,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.primaryDark})`,
            color: "#FFFFFF",
            fontFamily: THEME.fontMain,
            fontSize: 20,
            fontWeight: 600,
            padding: "18px 48px",
            borderRadius: 16,
            boxShadow: `0 8px 32px rgba(59, 130, 246, 0.3), 0 2px 8px rgba(59, 130, 246, 0.2)`,
            letterSpacing: "0.3px",
          }}
        >
          Get Started →
        </div>
      </div>

      {/* Phone Mockup */}
      <div
        style={{
          position: "absolute",
          right: 120,
          top: 180,
          ...phoneAnim,
          zIndex: 15,
        }}
      >
        <div
          style={{
            width: 280,
            height: 560,
            borderRadius: 36,
            background: "#FFFFFF",
            border: "3px solid #E5E7EB",
            boxShadow: "0 24px 80px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.06)",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Phone notch */}
          <div
            style={{
              position: "absolute",
              top: 12,
              left: "50%",
              transform: "translateX(-50%)",
              width: 100,
              height: 28,
              borderRadius: 14,
              background: "#F3F4F6",
            }}
          />
          {/* Phone content bars */}
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 70 + i * 85,
                left: 24,
                right: 24,
                height: 55,
                borderRadius: 12,
                background: i === 0 ? `linear-gradient(135deg, ${THEME.primary}22, ${THEME.primary}44)` : "#F9FAFB",
                border: i === 0 ? `1px solid ${THEME.primary}33` : "1px solid #F3F4F6",
              }}
            />
          ))}
        </div>
      </div>

      {/* UI Cards */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 160 + i * 220,
            top: 560,
            ...(i === 0 ? card1Anim : i === 1 ? card2Anim : card3Anim),
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: 190,
              height: 140,
              borderRadius: 20,
              background: "#FFFFFF",
              boxShadow: "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
              border: "1px solid #F3F4F6",
              padding: 20,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background:
                  i === 0
                    ? `linear-gradient(135deg, #3B82F6, #60A5FA)`
                    : i === 1
                    ? `linear-gradient(135deg, #8B5CF6, #A78BFA)`
                    : `linear-gradient(135deg, #10B981, #34D399)`,
              }}
            />
            <div>
              <div
                style={{
                  height: 10,
                  width: "70%",
                  background: "#E5E7EB",
                  borderRadius: 5,
                  marginBottom: 8,
                }}
              />
              <div
                style={{
                  height: 8,
                  width: "90%",
                  background: "#F3F4F6",
                  borderRadius: 4,
                }}
              />
            </div>
          </div>
        </div>
      ))}

      {/* Section title */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 260,
          ...slideUp(frame, fps, 10, 30),
          zIndex: 20,
        }}
      >
        <h2
          style={{
            fontFamily: THEME.fontMain,
            fontSize: 52,
            fontWeight: 700,
            color: THEME.textDark,
            letterSpacing: "-1.5px",
            lineHeight: 1.15,
            margin: 0,
          }}
        >
          Interfaces that
          <br />
          <span style={{ color: THEME.primary }}>feel alive.</span>
        </h2>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 4: MICROINTERACTIONS (7s – 10s, frames 210–300)
// ═══════════════════════════════════════════
const MicrointeractionsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–90 — hover effects, interactions
  // Simulated hover on button: scale pulse + click effect at frame 28
  const buttonHoverScale = interpolate(
    frame,
    [15, 30, 45, 60],
    [1, 1.05, 1.05, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOutCubic }
  );
  // Click: quick scale down then spring back
  const buttonClickDown = interpolate(
    frame,
    [28, 30],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const buttonClickUp = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.8 },
  });
  const buttonClickScale = frame < 28 ? 1 : frame < 30 ? interpolate(buttonClickDown, [0, 1], [1, 0.92]) : interpolate(buttonClickUp, [0, 1], [0.92, 1]);
  const buttonScale = buttonHoverScale * buttonClickScale;

  const buttonShadowIntensity = interpolate(
    frame,
    [15, 28, 30, 35, 60],
    [0.3, 0.5, 0.7, 0.5, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Card tilt simulation
  const cardTilt = interpolate(
    frame,
    [20, 40, 60, 80],
    [0, -3, 2, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cardTilt2 = interpolate(
    frame,
    [25, 45, 65, 85],
    [0, 2, -2, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Text shift for depth
  const textShift = interpolate(
    frame,
    [30, 50, 70],
    [0, -3, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene transition after click on Get Started (frame 30+)
  const sceneZoom = interpolate(frame, [30, 55], [1, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });
  const sceneFadeOut = interpolate(frame, [35, 60], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  // Simulated cursor — stays on button, no further movement
  const cursorX = interpolate(
    frame,
    [0, 15, 30, 50],
    [960, 380, 380, 380],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOutCubic }
  );
  const cursorY = interpolate(
    frame,
    [0, 15, 30, 50],
    [540, 445, 445, 445],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOutCubic }
  );
  const cursorOpacity = fadeIn(frame, 0, 10) * sceneFadeOut;

  return (
    <AbsoluteFill style={{ background: THEME.bgLight, opacity: sceneFadeOut }}>
      <div style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${sceneZoom})`,
        transformOrigin: "center center",
      }}>
      {/* Grid bg */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.03,
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Title */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 260,
          zIndex: 20,
          transform: `translateY(${textShift}px)`,
        }}
      >
        <h2
          style={{
            fontFamily: THEME.fontMain,
            fontSize: 52,
            fontWeight: 700,
            color: THEME.textDark,
            letterSpacing: "-1.5px",
            lineHeight: 1.15,
            margin: 0,
          }}
        >
          Interfaces that
          <br />
          <span style={{ color: THEME.primary }}>feel alive.</span>
        </h2>
      </div>

      {/* Animated Button */}
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 420,
          zIndex: 20,
          transform: `scale(${buttonScale})`,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.primaryDark})`,
            color: "#FFFFFF",
            fontFamily: THEME.fontMain,
            fontSize: 20,
            fontWeight: 600,
            padding: "18px 48px",
            borderRadius: 16,
            boxShadow: `0 8px 32px rgba(59, 130, 246, ${buttonShadowIntensity}), 0 2px 8px rgba(59, 130, 246, ${buttonShadowIntensity * 0.7})`,
            letterSpacing: "0.3px",
          }}
        >
          Get Started →
        </div>
      </div>

      {/* Tilting Cards */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 160 + i * 220,
            top: 560,
            transform: `perspective(800px) rotateY(${i === 0 ? cardTilt : i === 1 ? cardTilt2 : -cardTilt}deg)`,
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: 190,
              height: 140,
              borderRadius: 20,
              background: "#FFFFFF",
              boxShadow: "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
              border: "1px solid #F3F4F6",
              padding: 20,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background:
                  i === 0
                    ? "linear-gradient(135deg, #3B82F6, #60A5FA)"
                    : i === 1
                    ? "linear-gradient(135deg, #8B5CF6, #A78BFA)"
                    : "linear-gradient(135deg, #10B981, #34D399)",
              }}
            />
            <div>
              <div style={{ height: 10, width: "70%", background: "#E5E7EB", borderRadius: 5, marginBottom: 8 }} />
              <div style={{ height: 8, width: "90%", background: "#F3F4F6", borderRadius: 4 }} />
            </div>
          </div>
        </div>
      ))}

      {/* Phone mockup (static for this scene) */}
      <div style={{ position: "absolute", right: 120, top: 180, zIndex: 15 }}>
        <div
          style={{
            width: 280,
            height: 560,
            borderRadius: 36,
            background: "#FFFFFF",
            border: "3px solid #E5E7EB",
            boxShadow: "0 24px 80px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.06)",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 12,
              left: "50%",
              transform: "translateX(-50%)",
              width: 100,
              height: 28,
              borderRadius: 14,
              background: "#F3F4F6",
            }}
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 70 + i * 85,
                left: 24,
                right: 24,
                height: 55,
                borderRadius: 12,
                background: i === 0 ? `${THEME.primary}22` : "#F9FAFB",
                border: i === 0 ? `1px solid ${THEME.primary}33` : "1px solid #F3F4F6",
              }}
            />
          ))}
        </div>
      </div>

      {/* Cursor */}
      <div
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          zIndex: 50,
          opacity: cursorOpacity,
          transform: "translate(-2px, -2px)",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 3L19 12L12 13.5L9 20L5 3Z"
            fill="#111111"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 5: SCROLL SIMULATION (10s – 14s, frames 300–420)
// ═══════════════════════════════════════════
const ScrollSimScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–120 — scroll simulation with sections revealing
  const scrollY = interpolate(frame, [0, 100], [0, -600], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  // Parallax background shift
  const bgShift = interpolate(frame, [0, 100], [0, -200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  // Section reveal thresholds
  const sections = [
    { title: "Motion Design", desc: "Every transition tells a story", color: "#3B82F6", y: 800 },
    { title: "Pixel Perfect", desc: "Crafted with mathematical precision", color: "#8B5CF6", y: 980 },
    { title: "Pure Performance", desc: "No dependencies, no compromises", color: "#10B981", y: 1160 },
  ];

  // Caption
  const captionOpacity = fadeIn(frame, 70, 30);

  return (
    <AbsoluteFill style={{ background: "#F8F9FA", overflow: "hidden" }}>
      {/* Parallax background circles */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${bgShift}px)`,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 400 + i * 100,
              height: 400 + i * 100,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${["rgba(59,130,246,0.04)", "rgba(139,92,246,0.03)", "rgba(16,185,129,0.03)"][i]} 0%, transparent 70%)`,
              left: [100, 900, 500][i],
              top: [200, 600, 1000][i],
            }}
          />
        ))}
      </div>

      {/* Scrolling content */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${scrollY}px)`,
        }}
      >
        {/* Hero section (visible initially) */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              fontFamily: THEME.fontMain,
              fontSize: 56,
              fontWeight: 700,
              color: THEME.textDark,
              letterSpacing: "-1.5px",
              textAlign: "center",
              margin: 0,
            }}
          >
            Scroll-driven
            <br />
            <span style={{ color: THEME.primary }}>animations.</span>
          </h2>
        </div>

        {/* Sections that scroll into view */}
        {sections.map((section, i) => {
          // Calculate when this section enters the viewport based on frame
          // scrollY goes from 0 to -600 over frames 0-100
          // Section is visible when scrollY offsets it into view
          const sectionThresholdStart = ((section.y - 900) / 600) * 100;
          const sectionThresholdEnd = ((section.y - 600) / 600) * 100;
          const startFrame = Math.max(0, Math.min(99, sectionThresholdStart));
          const endFrame = Math.max(startFrame + 1, Math.min(100, sectionThresholdEnd));
          const visibleFrame = interpolate(frame, [startFrame, endFrame], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const sectionOpacity = interpolate(visibleFrame, [0, 1], [0, 1]);
          const sectionSlide = interpolate(visibleFrame, [0, 1], [40, 0], {
            easing: easeOutCubic,
          });

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: section.y,
                display: "flex",
                justifyContent: "center",
                opacity: sectionOpacity,
                transform: `translateY(${sectionSlide}px)`,
              }}
            >
              <div
                style={{
                  width: 800,
                  padding: 48,
                  background: "#FFFFFF",
                  borderRadius: 24,
                  boxShadow: "0 4px 32px rgba(0,0,0,0.06)",
                  border: "1px solid #F0F0F0",
                  display: "flex",
                  alignItems: "center",
                  gap: 32,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    background: `linear-gradient(135deg, ${section.color}, ${section.color}88)`,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <h3
                    style={{
                      fontFamily: THEME.fontMain,
                      fontSize: 28,
                      fontWeight: 700,
                      color: THEME.textDark,
                      margin: 0,
                      marginBottom: 8,
                    }}
                  >
                    {section.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: THEME.fontMain,
                      fontSize: 18,
                      color: THEME.textSubtle,
                      margin: 0,
                    }}
                  >
                    {section.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Caption overlay */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 30,
          opacity: captionOpacity,
        }}
      >
        <div
          style={{
            background: "rgba(17, 17, 17, 0.85)",
            color: "#FFFFFF",
            fontFamily: THEME.fontMain,
            fontSize: 17,
            fontWeight: 500,
            padding: "12px 28px",
            borderRadius: 12,
            backdropFilter: "blur(10px)",
            letterSpacing: "0.3px",
          }}
        >
          Every pixel, animated with JavaScript.
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: "absolute",
          right: 40,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 20,
        }}
      >
        <div style={{ width: 4, height: 80, background: "#E5E7EB", borderRadius: 2, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              top: interpolate(frame, [0, 100], [0, 56], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              width: 4,
              height: 24,
              background: THEME.primary,
              borderRadius: 2,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 6: COLOR PALETTE (14s – 18s, frames 420–540)
// ═══════════════════════════════════════════
const ColorPaletteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–120 — refined UI with stable palette, slowing motion
  const sceneOpacity = fadeIn(frame, 0, 20) * fadeOut(frame, 110, 25);

  // Neumorphic card
  const cardAnim = slideUp(frame, fps, 10, 30);

  // Palette bars staggered
  const colors = [
    { name: "Primary", hex: "#3B82F6", w: "85%" },
    { name: "Light", hex: "#EFF6FF", w: "65%" },
    { name: "Dark", hex: "#1E3A5F", w: "45%" },
    { name: "Gray", hex: "#F3F4F6", w: "75%" },
    { name: "Accent", hex: "#60A5FA", w: "55%" },
  ];

  // Gentle floating animation on main card
  const floatY = interpolate(
    frame,
    [0, 60, 120],
    [0, -6, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ background: "#FAFAFA", opacity: sceneOpacity }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 80,
        }}
      >
        {/* Left: Design system preview */}
        <div style={{ ...cardAnim }}>
          <div
            style={{
              width: 520,
              background: "#FFFFFF",
              borderRadius: 28,
              padding: 48,
              boxShadow: "0 2px 40px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)",
              transform: `translateY(${floatY}px)`,
            }}
          >
            <h3
              style={{
                fontFamily: THEME.fontMain,
                fontSize: 16,
                fontWeight: 600,
                color: THEME.textMuted,
                textTransform: "uppercase" as const,
                letterSpacing: "2px",
                margin: 0,
                marginBottom: 32,
              }}
            >
              Color Palette
            </h3>
            {colors.map((c, i) => {
              const barWidth = fadeIn(frame, stagger(i, 20, 12), 30);
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: 18,
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: c.hex,
                      border: c.hex === "#F3F4F6" || c.hex === "#EFF6FF" ? "1px solid #E5E7EB" : "none",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: THEME.fontMain,
                          fontSize: 14,
                          fontWeight: 600,
                          color: THEME.textDark,
                        }}
                      >
                        {c.name}
                      </span>
                      <span
                        style={{
                          fontFamily: THEME.fontMain,
                          fontSize: 13,
                          color: THEME.textMuted,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {c.hex}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        background: "#F3F4F6",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: c.w,
                          background: c.hex === "#F3F4F6" || c.hex === "#EFF6FF" ? "#D1D5DB" : c.hex,
                          borderRadius: 3,
                          transform: `scaleX(${barWidth})`,
                          transformOrigin: "left",
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Typography preview */}
        <div style={{ ...slideUp(frame, fps, 25, 30) }}>
          <div
            style={{
              width: 480,
              background: "#FFFFFF",
              borderRadius: 28,
              padding: 48,
              boxShadow: "0 2px 40px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)",
              transform: `translateY(${-floatY}px)`,
            }}
          >
            <h3
              style={{
                fontFamily: THEME.fontMain,
                fontSize: 16,
                fontWeight: 600,
                color: THEME.textMuted,
                textTransform: "uppercase" as const,
                letterSpacing: "2px",
                margin: 0,
                marginBottom: 32,
              }}
            >
              Typography
            </h3>
            {[
              { label: "Display", size: 42, weight: 700 },
              { label: "Heading", size: 28, weight: 700 },
              { label: "Body", size: 18, weight: 400 },
              { label: "Caption", size: 14, weight: 500 },
            ].map((t, i) => {
              const itemOpacity = fadeIn(frame, stagger(i, 30, 10), 20);
              return (
                <div
                  key={i}
                  style={{
                    marginBottom: 24,
                    opacity: itemOpacity,
                    borderBottom: i < 3 ? "1px solid #F3F4F6" : "none",
                    paddingBottom: 20,
                  }}
                >
                  <div
                    style={{
                      fontFamily: THEME.fontMain,
                      fontSize: 12,
                      color: THEME.textMuted,
                      marginBottom: 6,
                      letterSpacing: "1px",
                    }}
                  >
                    {t.label} — {t.size}px
                  </div>
                  <div
                    style={{
                      fontFamily: THEME.fontMain,
                      fontSize: Math.min(t.size, 36),
                      fontWeight: t.weight,
                      color: THEME.textDark,
                      letterSpacing: t.size > 30 ? "-1px" : "0",
                    }}
                  >
                    Designed to move
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 7: FINAL CTA (18s – 22s, frames 540–660)
// ═══════════════════════════════════════════
const FinalCTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–120 — centered CTA block
  const sceneOpacity = fadeIn(frame, 0, 30);

  // Title
  const titleAnim = slideUp(frame, fps, 15, 40);

  // Button with pulse
  const buttonAnim = slideUp(frame, fps, 35, 30);
  const pulsePhase = Math.max(0, frame - 55);
  const pulse = 1 + 0.03 * Math.sin((pulsePhase / 30) * Math.PI * 2) * Math.min(1, pulsePhase / 20);

  // Background gradient animation
  const gradientAngle = interpolate(frame, [0, 120], [135, 165], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${gradientAngle}deg, #0B1120 0%, #111827 50%, #0F172A 100%)`,
        opacity: sceneOpacity,
      }}
    >
      {/* Subtle radial glow */}
      <div
        style={{
          position: "absolute",
          top: "30%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        {/* Title */}
        <div style={{ ...titleAnim, textAlign: "center", marginBottom: 48 }}>
          <h1
            style={{
              fontFamily: THEME.fontMain,
              fontSize: 64,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-2px",
              lineHeight: 1.15,
              margin: 0,
            }}
          >
            Build motion.
            <br />
            <span
              style={{
                background: `linear-gradient(135deg, ${THEME.primary}, #60A5FA)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Not just interfaces.
            </span>
          </h1>
        </div>

        {/* CTA Button */}
        <div
          style={{
            ...buttonAnim,
            transform: `${buttonAnim.transform} scale(${pulse})`,
          }}
        >
          <div
            style={{
              background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.primaryDark})`,
              color: "#FFFFFF",
              fontFamily: THEME.fontMain,
              fontSize: 22,
              fontWeight: 600,
              padding: "22px 64px",
              borderRadius: 18,
              boxShadow: `0 12px 40px rgba(59, 130, 246, 0.35), 0 4px 12px rgba(59, 130, 246, 0.2)`,
              letterSpacing: "0.3px",
              cursor: "pointer",
            }}
          >
            Start Building →
          </div>
        </div>
      </div>

      <GrainOverlay opacity={0.3} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// SCENE 8: FINAL EMPHASIS (22s – 25s, frames 660–750)
// ═══════════════════════════════════════════
const FinalEmphasisScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase: frames 0–105 — final line + settle
  const bgOpacity = fadeIn(frame, 0, 30);

  // Pulse continues on button
  const pulse = 1 + 0.03 * Math.sin((frame / 30) * Math.PI * 2);

  // Final line fade in
  const finalLineOpacity = fadeIn(frame, 15, 35);
  const finalLineY = interpolate(frame, [15, 50], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOutCubic,
  });

  // Everything settling — slight fade to stable
  const settleOpacity = interpolate(frame, [60, 90], [1, 0.97], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const gradientAngle = interpolate(frame, [0, 90], [165, 180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${gradientAngle}deg, #0B1120 0%, #111827 50%, #0F172A 100%)`,
        opacity: bgOpacity,
      }}
    >
      {/* Subtle radial glow */}
      <div
        style={{
          position: "absolute",
          top: "30%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.06) 0%, transparent 70%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 10,
          opacity: settleOpacity,
        }}
      >
        {/* Title (static) */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h1
            style={{
              fontFamily: THEME.fontMain,
              fontSize: 64,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-2px",
              lineHeight: 1.15,
              margin: 0,
            }}
          >
            Build motion.
            <br />
            <span
              style={{
                background: `linear-gradient(135deg, ${THEME.primary}, #60A5FA)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Not just interfaces.
            </span>
          </h1>
        </div>

        {/* Final emphasis line */}
        <div
          style={{
            opacity: finalLineOpacity,
            transform: `translateY(${finalLineY}px)`,
          }}
        >
          <p
            style={{
              fontFamily: THEME.fontMain,
              fontSize: 20,
              fontWeight: 400,
              color: "rgba(255,255,255,0.5)",
              letterSpacing: "1px",
              margin: 0,
            }}
          >
            Powered entirely by pure TypeScript.
          </p>
        </div>
      </div>

      {/* Subtle line at bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: "50%",
          transform: "translateX(-50%)",
          width: interpolate(frame, [40, 70], [0, 200], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOutCubic,
          }),
          height: 1,
          background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.3), transparent)",
          zIndex: 10,
        }}
      />

      <GrainOverlay opacity={0.25} />
      <Vignette opacity={0.4} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════
// MAIN COMPOSITION — thin orchestrator
// ═══════════════════════════════════════════
const GeneratedVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: THEME.bg }}>
      {/* Phase: frames 0–60 (0s–2s) — Cinematic opening with typewriter */}
      <Sequence name="Opening - Typewriter" from={0} durationInFrames={60}>
        <OpeningScene />
      </Sequence>

      {/* Phase: frames 60–120 (2s–4s) — Subtitle reveal */}
      <Sequence name="Subtitle Reveal" from={60} durationInFrames={60}>
        <SubtitleScene />
      </Sequence>

      {/* Phase: frames 120–210 (4s–7s) — UI materializing */}
      <Sequence name="UI Materialize" from={120} durationInFrames={90}>
        <UIMaterializeScene />
      </Sequence>

      {/* Phase: frames 210–300 (7s–10s) — Microinteractions */}
      <Sequence name="Microinteractions" from={210} durationInFrames={90}>
        <MicrointeractionsScene />
      </Sequence>

      {/* Phase: frames 300–435 (10s–14.5s) — Color palette */}
      <Sequence name="Color Palette" from={300} durationInFrames={135}>
        <ColorPaletteScene />
      </Sequence>

      {/* Phase: frames 405–510 (13.5s–17s) — Final emphasis (overlaps for crossfade) */}
      <Sequence name="Final Emphasis" from={405} durationInFrames={105}>
        <FinalEmphasisScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export default GeneratedVideo;
