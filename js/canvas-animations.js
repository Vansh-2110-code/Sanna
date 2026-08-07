/**
 * Sanna Innovations - Canvas Animations & Scroll Effects
 */

document.addEventListener('DOMContentLoaded', () => {
  initPreloaderCanvas();
  initHeroCanvas();
  initLabMatrixCanvas();
  initScrollWatermarks();
});

/* =========================================================================
   1. PRELOADER CANVAS ANIMATION
   ========================================================================= */
function initPreloaderCanvas() {
  const canvas = document.getElementById('preloader-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let angle = 0;
  let arcProgress = 0;
  const maxArcProgress = 100;
  
  // Set resolution
  const size = 250;
  canvas.width = size * window.devicePixelRatio;
  canvas.height = size * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  // Define 3D points for a sphere
  const numPoints = 120;
  const points = [];
  const radius = 55;

  // Generate points on a sphere using Fibonacci lattice
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  for (let i = 0; i < numPoints; i++) {
    const theta = 2 * Math.PI * i / goldenRatio;
    const phi = Math.acos(1 - 2 * (i + 0.5) / numPoints);
    points.push({
      x: radius * Math.cos(theta) * Math.sin(phi),
      y: radius * Math.sin(theta) * Math.sin(phi),
      z: radius * Math.cos(phi)
    });
  }

  function rotateX(point, theta) {
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
      x: point.x,
      y: point.y * cos - point.z * sin,
      z: point.y * sin + point.z * cos
    };
  }

  function rotateY(point, theta) {
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return {
      x: point.x * cos + point.z * sin,
      y: point.y,
      z: -point.x * sin + point.z * cos
    };
  }

  function animate() {
    ctx.clearRect(0, 0, size, size);
    const centerX = size / 2;
    const centerY = size / 2;

    // Draw background outer ring (Silver)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 85, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(211, 47, 47, 0.05)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // 1. Draw rotating 3D Golden Sphere
    angle += 0.015;
    
    // Sort points by z (depth) for proper 3D rendering overlay
    const renderedPoints = points.map(p => {
      let r = rotateX(p, angle);
      r = rotateY(r, angle * 1.5);
      return r;
    }).sort((a, b) => a.z - b.z);

    renderedPoints.forEach(p => {
      // Perspective projection
      const distance = 180;
      const scale = distance / (distance - p.z);
      const projX = centerX + p.x * scale;
      const projY = centerY + p.y * scale;

      // Color mapping: gold gradient based on depth (z)
      const depthColor = Math.floor(((p.z + radius) / (radius * 2)) * 120) + 120; // 120 to 240
      ctx.beginPath();
      // Draw small golden nodes
      ctx.arc(projX, projY, 2.5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(169, 20, 20, ${0.4 + (p.z + radius)/(radius*2) * 0.6})`; // Crimson Red color
      ctx.fill();
    });

    // 2. Draw a rotating "@" glyph in the center (3D Crimson Sphere Center Core)
    ctx.save();
    ctx.font = '700 36px Outfit';
    ctx.fillStyle = '#a91414'; // Sanna Corporate Red
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(169, 20, 20, 0.4)';
    ctx.shadowBlur = 10;
    
    // Slight rocking animation for core
    const coreScale = 1 + Math.sin(angle * 2.5) * 0.06;
    ctx.translate(centerX, centerY);
    ctx.scale(coreScale, coreScale);
    ctx.fillText('@', 0, 0);
    ctx.restore();

    // 3. Draw Crimson Red Arc drawing around sphere
    if (arcProgress < maxArcProgress) {
      arcProgress += 1.2;
    }
    
    const endAngle = (arcProgress / 100) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 85, -Math.PI / 2, endAngle);
    ctx.strokeStyle = '#e42525'; // Bright Red Arc
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(228, 37, 37, 0.5)';
    ctx.shadowBlur = 8;
    ctx.stroke();

    animationFrameId = requestAnimationFrame(animate);
  }

  animate();

  // Clean up animation on window unload
  window.addEventListener('unload', () => {
    cancelAnimationFrame(animationFrameId);
  });
}

/* =========================================================================
   2. HERO INTERACTIVE CONNECTION NODES CANVAS
   ========================================================================= */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationId;
  let mouse = { x: null, y: null, active: false };

  // Set sizing
  function resizeCanvas() {
    canvas.width = canvas.parentElement.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.parentElement.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Setup Hub & Nodes
  // Central golden @ hub
  const centralHub = {
    x: 0,
    y: 0,
    radius: 40,
    color: '#a91414', // Sanna Corporate Red
    pulseRate: 0.02,
    pulseSize: 0,
    pulseMax: 20
  };

  // 7 Connected nodes (corresponds to the 7 main inner pages/sections of website)
  const nodeNames = [
    'Technology Solutions', 
    'Astra AI Suite', 
    'Hi Papa Cloud', 
    'Digital Growth', 
    'Innovation Lab', 
    'Business Support', 
    'Industries Served'
  ];
  
  const nodes = [];
  const numNodes = 7;

  // Create floating nodes in orbit around central hub
  for (let i = 0; i < numNodes; i++) {
    const angle = (i / numNodes) * Math.PI * 2;
    nodes.push({
      id: i,
      name: nodeNames[i],
      baseAngle: angle,
      orbitRadius: 280,
      radius: 12,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      hover: false,
      hoverProgress: 0,
      floatOffset: Math.random() * Math.PI * 2, // Floating randomization
      pulses: [] // Energy pulses travelling along the connection line
    });
  }

  // Energy pulse class
  class EnergyPulse {
    constructor() {
      this.progress = 0; // 0 to 1
      this.speed = 0.008 + Math.random() * 0.006;
    }
  }

  // Track mouse
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
    mouse.active = false;
  });

  // Periodically send pulses from central hub to nodes
  setInterval(() => {
    nodes.forEach(node => {
      if (Math.random() < 0.25) {
        node.pulses.push(new EnergyPulse());
      }
    });
  }, 1000);

  function animate() {
    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;
    
    // Clear with white background
    ctx.fillStyle = '#ffffff'; 
    ctx.fillRect(0, 0, w, h);

    // Apply grid lines for tech look
    ctx.strokeStyle = 'rgba(169, 20, 20, 0.05)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center the hub inside its container
    centralHub.x = w * 0.5;
    centralHub.y = h * 0.5;
    
    // Scale orbit radius to fit the container size comfortably
    const minDimension = Math.min(w, h);
    nodes.forEach(n => {
      n.orbitRadius = Math.min(minDimension * 0.35, 180);
    });

    // Draw energy connections from hub to nodes
    nodes.forEach((node, idx) => {
      // Calculate node floating position
      const time = Date.now() * 0.001;
      const floatX = Math.sin(time + node.floatOffset) * 15;
      const floatY = Math.cos(time + node.floatOffset * 1.5) * 15;
      
      const targetX = centralHub.x + Math.cos(node.baseAngle) * node.orbitRadius + floatX;
      const targetY = centralHub.y + Math.sin(node.baseAngle) * node.orbitRadius + floatY;
      
      node.x = targetX;
      node.y = targetY;

      // Mouse check
      let dist = 99999;
      if (mouse.active) {
        const dx = mouse.x - node.x;
        const dy = mouse.y - node.y;
        dist = Math.sqrt(dx * dx + dy * dy);
      }

      if (dist < 50) {
        node.hover = true;
        if (node.hoverProgress < 1) node.hoverProgress += 0.1;
      } else {
        node.hover = false;
        if (node.hoverProgress > 0) node.hoverProgress -= 0.1;
      }

      // Draw connection line
      ctx.beginPath();
      ctx.moveTo(centralHub.x, centralHub.y);
      ctx.lineTo(node.x, node.y);
      
      if (node.hover) {
        ctx.strokeStyle = `rgba(228, 37, 37, ${0.4 + node.hoverProgress * 0.4})`; // Bright glowing line
        ctx.lineWidth = 2.5;
      } else {
        ctx.strokeStyle = 'rgba(169, 20, 20, 0.12)';
        ctx.lineWidth = 1;
      }
      ctx.stroke();

      // Render energy pulses along the line
      node.pulses.forEach((pulse, pIdx) => {
        pulse.progress += pulse.speed;
        
        // Remove pulse if finished
        if (pulse.progress >= 1) {
          node.pulses.splice(pIdx, 1);
          return;
        }

        const pulseX = centralHub.x + (node.x - centralHub.x) * pulse.progress;
        const pulseY = centralHub.y + (node.y - centralHub.y) * pulse.progress;

        ctx.beginPath();
        ctx.arc(pulseX, pulseY, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#e42525'; // Bright Red Pulse
        ctx.shadowColor = '#e42525';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset
      });

      // Draw floating node
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius + node.hoverProgress * 4, 0, Math.PI * 2);
      ctx.fillStyle = node.hover ? '#e42525' : '#1e1e22'; // Charcoal when not hovered, bright red when hovered
      ctx.strokeStyle = node.hover ? '#ffffff' : 'rgba(169, 20, 20, 0.2)';
      ctx.lineWidth = 2;
      ctx.shadowColor = node.hover ? '#e42525' : 'transparent';
      ctx.shadowBlur = node.hover ? 15 : 0;
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset

      // Render node labels
      ctx.font = `600 ${window.innerWidth > 768 ? '13px' : '10px'} Outfit`;
      ctx.fillStyle = node.hover ? '#e42525' : '#1e1e22'; // Dark charcoal label when not hovered
      ctx.textAlign = 'center';
      
      // Label positioning offsets
      const labelYOffset = node.y > centralHub.y ? 25 : -20;
      ctx.fillText(node.name, node.x, node.y + labelYOffset);
    });

    // Draw central hub pulse ring
    centralHub.pulseSize += centralHub.pulseRate * centralHub.pulseMax;
    if (centralHub.pulseSize >= centralHub.pulseMax) {
      centralHub.pulseSize = 0;
    }
    
    ctx.beginPath();
    ctx.arc(centralHub.x, centralHub.y, centralHub.radius + centralHub.pulseSize, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(218, 165, 32, ${1 - centralHub.pulseSize / centralHub.pulseMax})`; // Gold fading pulse
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw central hub
    ctx.beginPath();
    ctx.arc(centralHub.x, centralHub.y, centralHub.radius, 0, Math.PI * 2);
    ctx.fillStyle = centralHub.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(218, 165, 32, 0.4)';
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset

    // Draw '@' symbol on hub
    ctx.font = '700 24px Outfit';
    ctx.fillStyle = '#d32f2f'; // Red contrast
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('@', centralHub.x, centralHub.y);

    animationId = requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener('unload', () => {
    cancelAnimationFrame(animationId);
  });
}

/* =========================================================================
   3. INNOVATION LAB MATRIX BINARY CANVAS
   ========================================================================= */
function initLabMatrixCanvas() {
  const canvas = document.getElementById('lab-matrix-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationId;

  function resizeCanvas() {
    canvas.width = canvas.parentElement.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.parentElement.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
  }
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const charArr = ['0', '1', 'A', 'I', 'S', 'A', 'N', 'N', 'A', 'R', 'D', 'Ø', '１', '０'];
  const fontSize = 14;
  let columns;
  let drops;

  function initRain() {
    const w = canvas.width / window.devicePixelRatio;
    columns = Math.floor(w / fontSize) + 1;
    drops = [];
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * -100; // Random starting point above canvas
    }
  }

  initRain();
  
  // Reinitialize on window resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(initRain, 200);
  });

  function draw() {
    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;

    // Semi-transparent white to create trailing effect on white canvas background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'; 
    ctx.fillRect(0, 0, w, h);

    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < columns; i++) {
      // Pick random char
      const char = charArr[Math.floor(Math.random() * charArr.length)];
      
      const x = i * fontSize;
      const y = drops[i] * fontSize;

      // Color variation: crimson for highlights, bold black for accent, and muted red/gray for trail
      const randomVal = Math.random();
      if (randomVal > 0.98) {
        ctx.fillStyle = '#e42525'; // Crimson Red highlight character
      } else if (randomVal > 0.85) {
        ctx.fillStyle = '#1e1e22'; // Charcoal Black accent
      } else if (randomVal > 0.60) {
        ctx.fillStyle = 'rgba(169, 20, 20, 0.2)'; // Muted Crimson Red
      } else {
        ctx.fillStyle = 'rgba(30, 30, 34, 0.15)'; // Muted charcoal gray
      }

      ctx.fillText(char, x, y);

      // Reset drop when hitting bottom, with randomized reload delay
      if (y > h && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }

    animationId = requestAnimationFrame(draw);
  }

  draw();

  window.addEventListener('unload', () => {
    cancelAnimationFrame(animationId);
  });
}

/* =========================================================================
   4. SCROLL WATERMARK METALLIC REFLECTION EFFECT
   ========================================================================= */
function initScrollWatermarks() {
  const watermarks = document.querySelectorAll('.scroll-watermark');
  if (watermarks.length === 0) return;

  function handleScroll() {
    const scrollPos = window.scrollY;
    const windowHeight = window.innerHeight;

    watermarks.forEach(wm => {
      const parentRect = wm.parentElement.getBoundingClientRect();
      const parentTop = parentRect.top;
      const parentHeight = parentRect.height;
      
      // Calculate how far the parent container is from center viewport
      const visibilityPercent = (windowHeight - parentTop) / (windowHeight + parentHeight);
      
      if (visibilityPercent >= 0 && visibilityPercent <= 1) {
        // Move the metallic shine gradient position relative to scroll
        const percent = Math.floor(visibilityPercent * 200) - 50; // -50% to 150%
        wm.style.backgroundPosition = `${percent}% center`;
      }
    });
  }

  window.addEventListener('scroll', handleScroll);
  // Run once to init positioning
  handleScroll();
}
