(function () {
  const rig = document.querySelector(".truck-rig");
  const smokeSystem = document.querySelector(".smoke-system");

  const animation = {
    startX: -120,
    startY: -100,
    startScale: 0.11,
    endX: -50,
    endY: -50,
    endScale: 1,
    duration: 1500,
    delay: 150,
    scalePower: 1,
    brakeAt: 84,
    overshootX: -50.5,
    overshootScale: 1.035,
    settleX: -50.7,
    settleScale: 0.994,
  };

  const smoke = {
    enabled: true,
    startAt: 0.78,
    bursts: 3,
    particlesPerBurst: 8,
    burstGap: 95,
    duration: 980,
    sizeMin: 16,
    sizeMax: 42,
    driftXMin: -92,
    driftXMax: -178,
    driftYMin: -18,
    driftYMax: -72,
    opacity: 0.36,
    blur: 9,
    rearWheelX: "18%",
    frontWheelX: "78%",
    wheelY: "76%",
  };

  function lerp(from, to, amount) {
    return from + (to - from) * amount;
  }

  function round(value, places = 3) {
    return Number(value).toFixed(places).replace(/\.?0+$/, "");
  }

  function frame(percent, x, y, scale, timing) {
    const timingLine = timing ? `\n    animation-timing-function: ${timing};` : "";
    return `${percent}% {${timingLine}
    opacity: ${percent === 0 ? 0 : 1};
    transform: translate(${round(x)}%, ${round(y)}%) scale(${round(scale)});
  }`;
  }

  function buildKeyframes() {
    const brakeAt = Math.max(50, Math.min(92, Number(animation.brakeAt)));
    const samples = [0, 12, 26, 42, 58, 72, brakeAt];
    const frames = samples.map((percent) => {
      const linearT = percent / brakeAt;
      const scaleT = Math.pow(linearT, Number(animation.scalePower));
      return frame(
        percent,
        lerp(animation.startX, animation.endX, linearT),
        lerp(animation.startY, animation.endY, linearT),
        lerp(animation.startScale, animation.endScale, scaleT),
        percent === 0 ? "linear" : ""
      );
    });

    frames.push(
      frame(90, animation.overshootX, animation.endY, animation.overshootScale, "cubic-bezier(0.12, 0.82, 0.2, 1)"),
      frame(96, animation.settleX, animation.endY, animation.settleScale),
      frame(100, animation.endX, animation.endY, animation.endScale)
    );

    return `@keyframes truck-arrive-live {\n  ${frames.join("\n\n  ")}\n}`;
  }

  function installKeyframes() {
    const tag = document.createElement("style");
    tag.textContent = buildKeyframes();
    document.head.appendChild(tag);
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function createParticle(origin) {
    const particle = document.createElement("span");
    const size = randomBetween(smoke.sizeMin, smoke.sizeMax);
    const driftX = randomBetween(smoke.driftXMin, smoke.driftXMax);
    const driftY = randomBetween(smoke.driftYMin, smoke.driftYMax);
    const life = randomBetween(smoke.duration * 0.75, smoke.duration * 1.15);

    particle.className = "smoke-particle";
    particle.style.left = origin.x;
    particle.style.top = origin.y;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.setProperty("--smoke-x", `${driftX}px`);
    particle.style.setProperty("--smoke-y", `${driftY}px`);
    particle.style.setProperty("--smoke-opacity", smoke.opacity);
    particle.style.setProperty("--smoke-blur", `${smoke.blur}px`);
    particle.style.animationDuration = `${life}ms`;

    smokeSystem.appendChild(particle);
    window.setTimeout(() => particle.remove(), life + 120);
  }

  function burstSmoke() {
    const origins = [
      { x: smoke.rearWheelX, y: smoke.wheelY },
      { x: smoke.frontWheelX, y: smoke.wheelY },
    ];

    origins.forEach((origin) => {
      for (let i = 0; i < smoke.particlesPerBurst; i += 1) {
        window.setTimeout(() => createParticle(origin), i * 18);
      }
    });
  }

  function scheduleSmoke() {
    if (!smoke.enabled || !smokeSystem) return;

    const firstBurst = animation.delay + animation.duration * smoke.startAt;
    for (let i = 0; i < smoke.bursts; i += 1) {
      window.setTimeout(burstSmoke, firstBurst + i * smoke.burstGap);
    }
  }

  installKeyframes();

  if (rig) {
    rig.style.animation = `truck-arrive-live ${animation.duration}ms linear ${animation.delay}ms both`;
    scheduleSmoke();
  }
})();
