import React, { useEffect, useRef } from 'react';

const SurrealBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse coordinates for interactive neural reaction
    const mouse = { x: -1000, y: -1000, radius: 160 };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Synaptic Neural Node configuration
    const particleCount = 55;
    const particles = [];
    const colorPalette = [
      { r: 0, g: 240, b: 255 },   // Electric Cyan
      { r: 56, g: 189, b: 248 },  // Ice Blue
      { r: 99, g: 102, b: 241 },  // Cobalt Indigo
      { r: 16, g: 185, b: 129 }   // Bio Emerald
    ];

    for (let i = 0; i < particleCount; i++) {
      const col = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseRadius: Math.random() * 2 + 1,
        radius: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        color: col,
        alpha: Math.random() * 0.45 + 0.2,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.015 + Math.random() * 0.02,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.01;
      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle flowing sine-wave energy ribbons in the background
      ctx.lineWidth = 1.2;
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const yOffset = height * (0.25 + w * 0.25);
        const amplitude = 35 + w * 15;
        const frequency = 0.0018 + w * 0.0006;
        const speed = time * (0.8 + w * 0.3);

        ctx.moveTo(0, yOffset + Math.sin(speed) * amplitude);
        for (let x = 0; x < width; x += 15) {
          const y = yOffset + Math.sin(x * frequency + speed) * amplitude + Math.cos(x * 0.003 - speed * 0.5) * 15;
          ctx.lineTo(x, y);
        }

        const ribbonAlpha = 0.04 - w * 0.01;
        const ribbonGrad = ctx.createLinearGradient(0, 0, width, 0);
        ribbonGrad.addColorStop(0, `rgba(0, 240, 255, 0)`);
        ribbonGrad.addColorStop(0.3, `rgba(0, 240, 255, ${ribbonAlpha})`);
        ribbonGrad.addColorStop(0.7, `rgba(99, 102, 241, ${ribbonAlpha * 1.5})`);
        ribbonGrad.addColorStop(1, `rgba(56, 189, 248, 0)`);

        ctx.strokeStyle = ribbonGrad;
        ctx.stroke();
      }

      // 2. Calculate Synaptic Interconnections
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            const lineAlpha = (1 - dist / 130) * 0.16;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);

            const p1Col = particles[i].color;
            ctx.strokeStyle = `rgba(${p1Col.r}, ${p1Col.g}, ${p1Col.b}, ${lineAlpha})`;
            ctx.lineWidth = dist < 60 ? 1 : 0.6;
            ctx.stroke();
          }
        }

        // Connect particles to active mouse cursor (interactive neural synapses)
        const mdx = particles[i].x - mouse.x;
        const mdy = particles[i].y - mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

        if (mdist < mouse.radius) {
          const mouseAlpha = (1 - mdist / mouse.radius) * 0.45;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${mouseAlpha})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Soft mouse repulsion physics
          particles[i].x += (mdx / mdist) * 0.8;
          particles[i].y += (mdy / mdist) * 0.8;
        }
      }

      // 3. Draw and update glowing neural nodes
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around viewport edges smoothly
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        p.phase += p.pulseSpeed;
        const dynamicAlpha = p.alpha + Math.sin(p.phase) * 0.15;
        const clampedAlpha = Math.max(0.1, Math.min(0.85, dynamicAlpha));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${clampedAlpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgb(${p.color.r}, ${p.color.g}, ${p.color.b})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="surreal-canvas-bg">
      {/* High-Tech Ambient Depth Illuminations */}
      <div className="ambient-glow ambient-glow-top"></div>
      <div className="ambient-glow ambient-glow-bottom"></div>
      <div className="cyber-grid-overlay"></div>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};

export default SurrealBackground;
