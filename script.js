/* ============================================================
   KUSHAGRA PATIL — INTERACTIVE CYBER-NEON TELEMETRY ENGINE
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  
  /* ── 1. CUSTOM SYSTEM CURSORS & FLUID INTERPOLATION ──────── */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  
  let mouse = { x: 0, y: 0 };
  let dotPos = { x: 0, y: 0 };
  let ringPos = { x: 0, y: 0 };
  
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  
  // Custom Smooth Interpolation Loop (RAF)
  function updateCursors() {
    // Linear Interpolation (lerp)
    dotPos.x += (mouse.x - dotPos.x) * 0.3;
    dotPos.y += (mouse.y - dotPos.y) * 0.3;
    
    ringPos.x += (mouse.x - ringPos.x) * 0.15;
    ringPos.y += (mouse.y - ringPos.y) * 0.15;
    
    if (cursorDot) {
      cursorDot.style.left = `${dotPos.x}px`;
      cursorDot.style.top = `${dotPos.y}px`;
    }
    
    if (cursorRing) {
      cursorRing.style.left = `${ringPos.x}px`;
      cursorRing.style.top = `${ringPos.y}px`;
    }
    
    requestAnimationFrame(updateCursors);
  }
  requestAnimationFrame(updateCursors);
  
  // Interactive Hover classes
  const hoverSelectors = 'a, button, .project-card, .about-card, .ci-card, .hamburger, input, textarea';
  document.body.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSelectors)) {
      cursorDot?.classList.add('hover');
      cursorRing?.classList.add('hover');
    }
  });
  
  document.body.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSelectors)) {
      cursorDot?.classList.remove('hover');
      cursorRing?.classList.remove('hover');
    }
  });

  /* ── 2. HIGH-SPEED CURSOR VECTOR TRAIL (trail-canvas) ──────── */
  const trailCanvas = document.getElementById('trail-canvas');
  if (trailCanvas) {
    const ctx = trailCanvas.getContext('2d');
    let points = [];
    const maxPoints = 28;
    
    function resizeTrail() {
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeTrail);
    resizeTrail();
    
    // Track cursor vectors
    window.addEventListener('mousemove', (e) => {
      points.push({
        x: e.clientX,
        y: e.clientY,
        age: 0,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5
      });
    });
    
    function drawTrail() {
      ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      
      // Filter out aged elements
      points = points.filter(p => {
        p.age += 1;
        p.x += p.vx;
        p.y += p.vy;
        return p.age < maxPoints;
      });
      
      if (points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 1; i < points.length; i++) {
          const xc = (points[i].x + points[i-1].x) / 2;
          const yc = (points[i].y + points[i-1].y) / 2;
          ctx.quadraticCurveTo(points[i-1].x, points[i-1].y, xc, yc);
        }
        
        // Dynamic cyber-neon gradient trail
        const gradient = ctx.createLinearGradient(0, 0, trailCanvas.width, trailCanvas.height);
        gradient.addColorStop(0, '#ff0055');
        gradient.addColorStop(1, '#00f0ff');
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00f0ff';
        ctx.stroke();
      }
      
      // Draw telemetry ticks behind cursor
      points.forEach((p, idx) => {
        if (idx % 6 === 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, (1 - p.age / maxPoints) * 3, 0, Math.PI * 2);
          ctx.fillStyle = idx % 12 === 0 ? '#ff0055' : '#00f0ff';
          ctx.shadowBlur = 0;
          ctx.fill();
        }
      });
      
      requestAnimationFrame(drawTrail);
    }
    requestAnimationFrame(drawTrail);
  }

  /* ── 3. COCKPIT MESH DEFORMATION CANVAS (hero-canvas) ──────── */
  const heroCanvas = document.getElementById('hero-canvas');
  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let points = [];
    const spacing = 45;
    
    function resizeHero() {
      heroCanvas.width = heroCanvas.parentElement.clientWidth;
      heroCanvas.height = heroCanvas.parentElement.clientHeight;
      initGrid();
    }
    window.addEventListener('resize', resizeHero);
    
    // Initialize coordinate nodes
    function initGrid() {
      points = [];
      const cols = Math.ceil(heroCanvas.width / spacing) + 1;
      const rows = Math.ceil(heroCanvas.height / spacing) + 1;
      
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          points.push({
            ox: c * spacing, // Origin coordinate
            oy: r * spacing,
            cx: c * spacing, // Current coordinate
            cy: r * spacing,
            vx: 0,
            vy: 0
          });
        }
      }
    }
    
    // Track mouse coordinates on hero specifically
    let heroMouse = { x: -1000, y: -1000 };
    heroCanvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = heroCanvas.getBoundingClientRect();
      heroMouse.x = e.clientX - rect.left;
      heroMouse.y = e.clientY - rect.top;
    });
    
    heroCanvas.parentElement.addEventListener('mouseleave', () => {
      heroMouse.x = -1000;
      heroMouse.y = -1000;
    });
    
    // Deform grid mesh loop
    function updateGrid() {
      ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
      
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
      ctx.lineWidth = 1;
      
      points.forEach(p => {
        // Distance math
        const dx = heroMouse.x - p.cx;
        const dy = heroMouse.y - p.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Push force away from cursor (magnetic wave)
        if (dist < 180) {
          const force = (180 - dist) / 180;
          const angle = Math.atan2(dy, dx);
          const pushX = Math.cos(angle) * force * -35;
          const pushY = Math.sin(angle) * force * -35;
          
          p.vx += (p.ox + pushX - p.cx) * 0.1;
          p.vy += (p.oy + pushY - p.cy) * 0.1;
        } else {
          // Return spring force back to origin
          p.vx += (p.ox - p.cx) * 0.08;
          p.vy += (p.oy - p.cy) * 0.08;
        }
        
        // Damping/Friction variables
        p.vx *= 0.85;
        p.vy *= 0.85;
        
        p.cx += p.vx;
        p.cy += p.vy;
        
        // Draw coordinate ticks
        ctx.fillStyle = 'rgba(255, 0, 85, 0.12)';
        ctx.fillRect(p.cx - 1, p.cy - 1, 2, 2);
      });
      
      // Draw grid lines
      const cols = Math.ceil(heroCanvas.width / spacing) + 1;
      const rows = Math.ceil(heroCanvas.height / spacing) + 1;
      
      for (let c = 0; c < cols; c++) {
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = points[c * rows + r];
          if (p) {
            if (r === 0) ctx.moveTo(p.cx, p.cy);
            else ctx.lineTo(p.cx, p.cy);
          }
        }
        ctx.stroke();
      }
      
      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = points[c * rows + r];
          if (p) {
            if (c === 0) ctx.moveTo(p.cx, p.cy);
            else ctx.lineTo(p.cx, p.cy);
          }
        }
        ctx.stroke();
      }
      
      requestAnimationFrame(updateGrid);
    }
    
    resizeHero();
    requestAnimationFrame(updateGrid);
  }

  /* ── 4. RESPONSIVE HERO SECTOR TYPING TELEMETRY ─────────────── */
  const roles = [
    'Machine Learning Developer',
    'High-Speed Data Analyst',
    'Power BI Visual Architect',
    'Computer Vision Specialist',
    'AI Systems Calibration Engineer'
  ];
  
  let roleIdx = 0, charIdx = 0, deleting = false;
  const typedEl = document.getElementById('typedRole');
  
  function typeText() {
    if (!typedEl) return;
    const current = roles[roleIdx];
    
    if (!deleting) {
      typedEl.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(typeText, 2500); // Wait on complete text
        return;
      }
      setTimeout(typeText, 70);
    } else {
      typedEl.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(typeText, 450); // Pause before next role
        return;
      }
      setTimeout(typeText, 35);
    }
  }
  
  if (typedEl) setTimeout(typeText, 1000);

  /* ── 5. SECTOR DEPTH THEME SHIFTING & PROGRESS BAR ────────── */
  const scrollProgress = document.getElementById('scroll-progress');
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  
  window.addEventListener('scroll', () => {
    // 1. Calculate progress depth
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (window.scrollY / totalHeight) * 100;
    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }
    
    // 2. Active navbar class
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }
    
    // 3. Sectors background hue-shifting telemetry
    const depthRatio = window.scrollY / totalHeight;
    // Shift ambient shape positions and hues subtly based on scroll depth
    const shape1 = document.getElementById('ambientRed');
    const shape2 = document.getElementById('ambientBlue');
    if (shape1 && shape2) {
      shape1.style.transform = `translate(${depthRatio * 80}px, ${-depthRatio * 50}px) rotate(${depthRatio * 180}deg)`;
      shape2.style.transform = `translate(${-depthRatio * 60}px, ${depthRatio * 90}px) rotate(${-depthRatio * 90}deg)`;
    }
  });

  /* ── 6. DYNAMIC COCKPIT STATS GAUGE COUNTUP ────────────────── */
  function animateGauge(el, targetVal, suffix) {
    let current = 0;
    const duration = 1800; // ms
    const startTime = performance.now();
    
    function countStep(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Premium Quad-Ease Easing
      const easeOut = 1 - Math.pow(1 - progress, 4);
      current = Math.floor(easeOut * targetVal);
      el.textContent = current + suffix;
      
      if (progress < 1) {
        requestAnimationFrame(countStep);
      } else {
        el.textContent = targetVal + suffix;
      }
    }
    requestAnimationFrame(countStep);
  }
  
  // Observe when telemetry stats cross grid viewport
  const statsSection = document.getElementById('heroStats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('.stat-num').forEach(numEl => {
            const target = parseInt(numEl.dataset.target);
            const suffix = numEl.nextElementSibling ? numEl.nextElementSibling.textContent : '';
            if (numEl.nextElementSibling) numEl.nextElementSibling.style.display = 'none'; // Avoid duplicate suffixes
            
            // Clean absolute values
            let displaySuffix = '';
            if (target === 3 || target === 15) displaySuffix = '+';
            if (target === 98) displaySuffix = '%';
            
            animateGauge(numEl, target, displaySuffix);
          });
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    statsObserver.observe(statsSection);
  }

  /* ── 7. ACTIVE NAVIGATION TRACKING (IntersectionObserver) ───── */
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${activeId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.35, rootMargin: '-80px 0px 0px 0px' });
  
  sections.forEach(s => activeObserver.observe(s));

  /* ── 8. SECTOR TRANSITION SLIDE REVEALS ────────────────────── */
  const revealElements = document.querySelectorAll('.reveal');
  
  const scrollRevealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger sibling entry timelines
        const parent = entry.target.parentElement;
        const index = [...parent.querySelectorAll('.reveal')].indexOf(entry.target);
        const delay = index * 90;
        
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        
        scrollRevealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  
  revealElements.forEach(el => scrollRevealObserver.observe(el));

  /* ── 9. DYNAMIC 3D PERSPECTIVE PARALLAX HUD CARDS ─────────── */
  const tiltCards = document.querySelectorAll('.project-card, #avatarCard, .contact-form');
  
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // mouse position inside boundaries
      const y = e.clientY - rect.top;
      
      // Calculate depth ratio offsets (-10deg to 10deg)
      const xc = rect.width / 2;
      const yc = rect.height / 2;
      const tiltX = (yc - y) / yc * 8;
      const tiltY = (x - xc) / xc * 8;
      
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
      
      // Shift glowing gradients relative to vector inside cards
      card.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
      card.style.setProperty('--my', `${(y / rect.height) * 100}%`);
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    });
  });

  /* ── 10. PIT STOP TRANSMISSION DISPATCH (Contact Form) ──────── */
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const successMsg = document.getElementById('formSuccess');
  
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }
      
      // Initialize dispatch animations
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-inner">DISPATCHING SIGNAL...</span>';
      }
      
      // Simulate high-frequency routing pipeline delays
      setTimeout(() => {
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span class="btn-inner">Send Transmission →</span>';
        }
        
        if (successMsg) {
          successMsg.classList.remove('hidden');
          setTimeout(() => {
            successMsg.classList.add('hidden');
          }, 6000);
        }
      }, 1800);
    });
  }

  /* ── 11. HAMBURGER OVERLAY OVERRIDES ────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });
    
    document.querySelectorAll('.mob-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('remove');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
});
