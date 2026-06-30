'use strict';

/* =========================================================
   AUDIO ENGINE (synthesized, zero external files)
========================================================= */
const AudioEngine = (() => {
  let ctx = null;
  let musicOn = false;
  let musicNodes = null;

  function getCtx(){
    if(!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  function beep(freq=880, dur=0.08, type='sine', vol=0.08, delay=0){
    try{
      const c = getCtx();
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }catch(e){}
  }

  function typingTick(){ beep(1400 + Math.random()*300, 0.025, 'square', 0.025); }
  function terminalBeep(){ beep(660, 0.18, 'sine', 0.07); }
  function fireworkPop(){
    beep(120, 0.25, 'sawtooth', 0.05);
    setTimeout(()=>beep(2000 + Math.random()*800, 0.12, 'triangle', 0.03), 40);
  }
  function cakeBlow(){
    beep(300, 0.4, 'sine', 0.06);
    setTimeout(()=>beep(180,0.3,'sine',0.05), 120);
  }
  function clickPop(){ beep(740, 0.06, 'square', 0.04); }

  function startAmbientMusic(){
    if(musicOn) return;
    musicOn = true;
    const c = getCtx();
    const master = c.createGain();
    master.gain.value = 0.05;
    master.connect(c.destination);

    const notes = [220, 261.6, 329.6, 392, 440, 392, 329.6, 261.6];
    let i = 0;
    const interval = setInterval(()=>{
      if(!musicOn) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.value = notes[i % notes.length];
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(0.06, c.currentTime + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.6);
      osc.connect(g).connect(master);
      osc.start();
      osc.stop(c.currentTime + 1.7);
      i++;
    }, 900);
    musicNodes = { interval, master };
  }
  function stopAmbientMusic(){
    musicOn = false;
    if(musicNodes){ clearInterval(musicNodes.interval); musicNodes = null; }
  }
  function toggleMusic(){
    if(musicOn){ stopAmbientMusic(); return false; }
    else { startAmbientMusic(); return true; }
  }

  return { typingTick, terminalBeep, fireworkPop, cakeBlow, clickPop, toggleMusic };
})();

/* =========================================================
   CURSOR GLOW
========================================================= */
(function cursorGlow(){
  const glow = document.getElementById('cursorGlow');
  if(!glow) return;
  window.addEventListener('mousemove', (e)=>{
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  }, { passive:true });
})();

/* =========================================================
   AMBIENT BACKGROUND PARTICLES (whole site canvas)
========================================================= */
(function bgParticles(){
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = document.documentElement.scrollHeight;
  }
  function makeParticles(){
    const count = Math.min(90, Math.floor(window.innerWidth / 16));
    particles = Array.from({length: count}, () => ({
      x: Math.random()*w,
      y: Math.random()*h,
      r: Math.random()*1.6 + 0.4,
      vy: Math.random()*0.25 + 0.05,
      vx: (Math.random()-0.5)*0.15,
      hue: Math.random() > 0.5 ? '78,203,255' : '176,107,255',
      alpha: Math.random()*0.5 + 0.15
    }));
  }
  resize(); makeParticles();
  window.addEventListener('resize', ()=>{ resize(); makeParticles(); });

  function loop(){
    ctx.clearRect(0,0,w,h);
    particles.forEach(p=>{
      p.y -= p.vy; p.x += p.vx;
      if(p.y < -10) p.y = h + 10;
      if(p.x < -10) p.x = w + 10; if(p.x > w+10) p.x = -10;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${p.hue},${p.alpha})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = `rgba(${p.hue},0.8)`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* =========================================================
   BOOT SEQUENCE
========================================================= */
(function boot(){
  const lines = [
    'Initializing Friendship...',
    'Loading Memories...',
    'Compiling Happiness...',
    'Injecting Infinite Respect...',
    'Linking Brotherhood...'
  ];
  const bootLines = document.getElementById('bootLines');
  const bootFill = document.getElementById('bootFill');
  const bootPercent = document.getElementById('bootPercent');
  const bootWelcome = document.getElementById('bootWelcome');
  const bootScreen = document.getElementById('bootScreen');
  const site = document.getElementById('site');
  const skipBtn = document.getElementById('skipBoot');

  let finished = false;

  function finishBoot(){
    if(finished) return;
    finished = true;
    bootScreen.style.transition = 'opacity .6s ease, transform .6s ease';
    bootScreen.style.opacity = '0';
    bootScreen.style.transform = 'scale(1.03)';
    setTimeout(()=>{
      bootScreen.classList.add('hidden');
      site.classList.remove('hidden');
      initSceneObservers();
      triggerHeroCelebration();
    }, 550);
  }

  skipBtn.addEventListener('click', finishBoot);

  async function typeLine(text, el){
    for(let i=0;i<text.length;i++){
      el.textContent += text[i];
      if(text[i] !== ' ' && Math.random() > 0.5) AudioEngine.typingTick();
      await wait(14 + Math.random()*20);
    }
  }
  function wait(ms){ return new Promise(r=>setTimeout(r, ms)); }

  async function runBoot(){
    let pct = 0;
    const step = 100 / lines.length;
    for(let i=0;i<lines.length;i++){
      const lineEl = document.createElement('div');
      bootLines.appendChild(lineEl);
      await typeLine('> ' + lines[i], lineEl);
      const okEl = document.createElement('span');
      okEl.className = 'ok';
      okEl.textContent = '  [OK]';
      lineEl.appendChild(okEl);
      pct = Math.min(100, Math.round((i+1)*step));
      bootFill.style.width = pct + '%';
      bootPercent.textContent = pct + '%';
      AudioEngine.terminalBeep();
      await wait(180);
    }
    await wait(200);
    await typeLine('Welcome Adarsh ❤', bootWelcome);
    AudioEngine.terminalBeep();
    await wait(900);
    finishBoot();
  }

  runBoot();
})();

/* =========================================================
   HERO: FIREWORKS + CONFETTI
========================================================= */
let fireworksRunning = false;
function triggerHeroCelebration(){
  startFireworks();
  spawnConfetti(120);
}

function startFireworks(){
  const canvas = document.getElementById('fireworksCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  function resize(){
    const rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = rect.width;
    h = canvas.height = rect.height;
  }
  resize();
  window.addEventListener('resize', resize);

  let particles = [];
  const colors = ['#4ecbff','#b06bff','#ff5fd1','#ffd166','#4cffb0'];

  function explode(x, y){
    const count = 50;
    AudioEngine.fireworkPop();
    for(let i=0;i<count;i++){
      const angle = (Math.PI*2*i)/count + Math.random()*0.2;
      const speed = Math.random()*4 + 2;
      particles.push({
        x, y,
        vx: Math.cos(angle)*speed,
        vy: Math.sin(angle)*speed,
        life: 1,
        color: colors[Math.floor(Math.random()*colors.length)],
        size: Math.random()*2.4 + 1.2
      });
    }
  }

  function launchRandom(){
    if(!fireworksRunning) return;
    const x = Math.random()*w*0.8 + w*0.1;
    const y = Math.random()*h*0.45 + h*0.08;
    explode(x, y);
  }

  fireworksRunning = true;
  let count = 0;
  const launcher = setInterval(()=>{
    launchRandom();
    count++;
    if(count >= 7){ clearInterval(launcher); }
  }, 500);

  function loop(){
    ctx.clearRect(0,0,w,h);
    particles.forEach(p=>{
      p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life -= 0.014;
      ctx.globalAlpha = Math.max(p.life,0);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 8; ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    particles = particles.filter(p=>p.life > 0);
    requestAnimationFrame(loop);
  }
  loop();
}

function spawnConfetti(count=80){
  const layer = document.getElementById('confettiLayer');
  if(!layer) return;
  const colors = ['#4ecbff','#b06bff','#ff5fd1','#ffd166','#4cffb0','#ffffff'];
  for(let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = Math.random()*100 + '%';
    el.style.background = colors[Math.floor(Math.random()*colors.length)];
    el.style.animationDuration = (2.5 + Math.random()*2.5) + 's';
    el.style.animationDelay = (Math.random()*1.4) + 's';
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    layer.appendChild(el);
    setTimeout(()=> el.remove(), 6000);
  }
}

/* =========================================================
   MUSIC TOGGLE BUTTON
========================================================= */
(function musicBtnSetup(){
  const btn = document.getElementById('musicBtn');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    const playing = AudioEngine.toggleMusic();
    btn.textContent = playing ? '🔊' : '🔇';
  });
})();

/* =========================================================
   SCROLL REVEAL OBSERVERS
========================================================= */
function initSceneObservers(){
  const revealEls = document.querySelectorAll(
    '.scene, .commit-card, .joke-card, .stat-card, .dream-text p'
  );
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.25 });
  revealEls.forEach(el => io.observe(el));

  initStatsCounters();
}

/* =========================================================
   STATS COUNTERS
========================================================= */
function initStatsCounters(){
  const values = document.querySelectorAll('.stat-value');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting && !entry.target.dataset.done){
        entry.target.dataset.done = 'true';
        animateCount(entry.target);
      }
    });
  }, { threshold: 0.5 });
  values.forEach(v => io.observe(v));
}
function animateCount(el){
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const start = performance.now();
  function tick(now){
    const progress = Math.min((now - start)/duration, 1);
    const eased = 1 - Math.pow(1-progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if(progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* =========================================================
   TILT CARDS (3D mouse tilt)
========================================================= */
(function tiltCards(){
  document.addEventListener('mousemove', (e)=>{
    document.querySelectorAll('.tilt-card').forEach(card=>{
      const rect = card.getBoundingClientRect();
      if(e.clientX < rect.left-40 || e.clientX > rect.right+40 || e.clientY < rect.top-40 || e.clientY > rect.bottom+40) return;
      const cx = rect.left + rect.width/2;
      const cy = rect.top + rect.height/2;
      const dx = (e.clientX - cx) / (rect.width/2);
      const dy = (e.clientY - cy) / (rect.height/2);
      const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if(inside){
        card.style.transform = `perspective(700px) rotateX(${-dy*8}deg) rotateY(${dx*8}deg) translateY(-4px)`;
      } else {
        card.style.transform = '';
      }
    });
  }, { passive:true });
  document.querySelectorAll('.tilt-card').forEach(card=>{
    card.addEventListener('mouseleave', ()=>{ card.style.transform = ''; });
  });
})();

/* =========================================================
   GIFT BOX
========================================================= */
(function giftBox(){
  const box = document.getElementById('giftBox');
  const hint = document.getElementById('giftHint');
  const msgPanel = document.getElementById('giftMessage');
  const msgBody = document.getElementById('msgBody');
  const closeBtn = document.getElementById('closeMsg');
  if(!box) return;

  const message = [
    "Adarsh, One years ago neither of us knew what a compiler even did, and somehow we ended up debugging both code and life together.",
    "You've seen me at my most stressed before exams, my most ridiculous during hackathons, and my most honest during 2 AM conversations(ye to rare hi hota hai..) that had nothing to do with computer science. You never once made me feel judged for any of it.",
    "I'm not going to pretend our friendship is some perfectly engineered system. We've argued over silly things, roasted each other mercilessly, and occasionally fought over who copies whose assignment first. But every single time, it just works — no patch notes required.",
    "Whatever we end up building in our careers, wherever placements take us, I already know one thing for certain: you're the one constant in my codebase that I never want to refactor out.",
    "So here's to more bugs we'll fix together, more dreams we'll compile into reality, and more years of being exactly the kind of chaotic, loyal, ride-or-die friends we've always been.",
    "Happy Birthday, brother. Proud of who you are, and even more excited for who you're becoming."
  ];

  let opened = false;
  box.addEventListener('click', ()=>{
    if(opened) return;
    opened = true;
    AudioEngine.clickPop();
    box.classList.add('open');
    hint.textContent = 'unwrapped 🎉';
    msgBody.innerHTML = '';
    message.forEach(p=>{
      const para = document.createElement('p');
      para.textContent = p;
      msgBody.appendChild(para);
    });
    setTimeout(()=>{
      msgPanel.classList.add('show');
      spawnConfetti(60);
    }, 500);
  });

  closeBtn.addEventListener('click', ()=>{
    msgPanel.classList.remove('show');
  });
})();

/* =========================================================
   MATRIX RAIN (Scene 6 background)
========================================================= */
(function matrixRain(){
  const canvas = document.getElementById('matrixCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, columns, drops;
  const chars = '01アイウエオカキクケコ{}<>/;=+-*';

  function resize(){
    const rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = rect.width;
    h = canvas.height = rect.height;
    columns = Math.floor(w / 18);
    drops = Array.from({length: columns}, ()=> Math.random()*-50);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(){
    ctx.fillStyle = 'rgba(5,5,10,0.08)';
    ctx.fillRect(0,0,w,h);
    ctx.font = '15px monospace';
    for(let i=0;i<columns;i++){
      const text = chars[Math.floor(Math.random()*chars.length)];
      const grad = Math.random() > 0.85 ? '#b06bff' : '#4ecbff';
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.6;
      ctx.fillText(text, i*18, drops[i]*18);
      if(drops[i]*18 > h && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* =========================================================
   TECH CLOUD (floating chips)
========================================================= */
(function techCloud(){
  const cloud = document.getElementById('techCloud');
  if(!cloud) return;
  const items = ['Java','Jaan','Adarsh','Python','C++','JavaScript','HTML','CSS','AI','Git','GitHub','VS Code','Linux','Docker','01001','React','Node.js','SQL'];
  const positions = [];
  function randomPos(){
    let tries = 0;
    while(tries < 30){
      const top = Math.random()*82;
      const left = Math.random()*82;
      const clash = positions.some(p => Math.abs(p.top-top) < 14 && Math.abs(p.left-left) < 16);
      if(!clash){ positions.push({top,left}); return {top,left}; }
      tries++;
    }
    return { top: Math.random()*82, left: Math.random()*82 };
  }
  items.forEach((item, i)=>{
    const chip = document.createElement('span');
    chip.className = 'tech-chip';
    chip.textContent = item;
    const pos = randomPos();
    chip.style.top = pos.top + '%';
    chip.style.left = pos.left + '%';
    chip.style.animationDelay = (Math.random()*4) + 's';
    chip.style.animationDuration = (5 + Math.random()*3) + 's';
    cloud.appendChild(chip);
  });
})();

/* =========================================================
   CAKE INTERACTION
========================================================= */
(function cakeScene(){
  const cake = document.getElementById('cake');
  const hint = document.getElementById('cakeHint');
  if(!cake) return;
  let state = 'unlit';
  cake.addEventListener('click', ()=>{
    if(state === 'unlit'){
      state = 'lit';
      cake.classList.add('lit');
      cake.classList.remove('blown');
      hint.textContent = 'make a wish, then blow them out';
      AudioEngine.clickPop();
    } else if(state === 'lit'){
      state = 'blown';
      cake.classList.remove('lit');
      cake.classList.add('blown');
      hint.textContent = 'wish you a very warm Happy Birthday Adarsh 🎂';
      AudioEngine.cakeBlow();
      spawnConfettiAt(cake);
    } else {
      state = 'lit';
      cake.classList.add('lit');
      cake.classList.remove('blown');
      hint.textContent = 'click the candles to light them';
      AudioEngine.clickPop();
    }
  });

  function spawnConfettiAt(el){
    const layer = document.getElementById('confettiLayer');
    const rect = el.getBoundingClientRect();
    const colors = ['#4ecbff','#b06bff','#ff5fd1','#ffd166','#4cffb0'];
    for(let i=0;i<60;i++){
      const piece = document.createElement('div');
      piece.style.position = 'fixed';
      piece.style.left = (rect.left + rect.width/2) + 'px';
      piece.style.top = (rect.top) + 'px';
      piece.style.width = '8px';
      piece.style.height = '12px';
      piece.style.background = colors[Math.floor(Math.random()*colors.length)];
      piece.style.zIndex = 200;
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.pointerEvents = 'none';
      document.body.appendChild(piece);
      const angle = Math.random()*Math.PI*2;
      const dist = 80 + Math.random()*180;
      const dx = Math.cos(angle)*dist;
      const dy = Math.sin(angle)*dist - 100;
      piece.animate([
        { transform:'translate(0,0) rotate(0deg)', opacity:1 },
        { transform:`translate(${dx}px, ${dy+260}px) rotate(${Math.random()*720}deg)`, opacity:0 }
      ], { duration: 1800 + Math.random()*800, easing:'cubic-bezier(.2,.7,.4,1)' });
      setTimeout(()=> piece.remove(), 2700);
    }
  }
})();

/* =========================================================
   DREAM SECTION — sequential line reveal
========================================================= */
(function dreamReveal(){
  const dreamScene = document.getElementById('dream');
  if(!dreamScene) return;
  const lines = dreamScene.querySelectorAll('p[data-line]');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting && !entry.target.dataset.shown){
        entry.target.dataset.shown = 'true';
        const idx = Array.from(lines).indexOf(entry.target);
        setTimeout(()=> entry.target.classList.add('in-view'), idx*250);
      }
    });
  }, { threshold: 0.5 });
  lines.forEach(l => io.observe(l));
})();

/* =========================================================
   FINAL SCENE — STARFIELD
========================================================= */
(function starfield(){
  const canvas = document.getElementById('starsCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, stars = [];

  function resize(){
    const rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = rect.width;
    h = canvas.height = rect.height;
    stars = Array.from({length: 180}, ()=>({
      x: Math.random()*w, y: Math.random()*h,
      r: Math.random()*1.4 + 0.3,
      tw: Math.random()*Math.PI*2
    }));
  }
  resize();
  window.addEventListener('resize', resize);

  let shootingStar = null;
  function maybeSpawnShootingStar(){
    if(!shootingStar && Math.random() < 0.01){
      shootingStar = {
        x: Math.random()*w*0.5, y: Math.random()*h*0.3,
        vx: 6 + Math.random()*4, vy: 3 + Math.random()*2,
        life: 1
      };
    }
  }

  function draw(t){
    ctx.clearRect(0,0,w,h);
    stars.forEach(s=>{
      const alpha = 0.4 + Math.sin(t/600 + s.tw)*0.4;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${Math.max(alpha,0.1)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
      ctx.fill();
    });
    maybeSpawnShootingStar();
    if(shootingStar){
      const s = shootingStar;
      ctx.strokeStyle = 'rgba(78,203,255,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx*8, s.y - s.vy*8);
      ctx.stroke();
      s.x += s.vx; s.y += s.vy; s.life -= 0.012;
      if(s.life <= 0 || s.x > w || s.y > h) shootingStar = null;
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* =========================================================
   REPLAY BUTTON
========================================================= */
(function replay(){
  const btn = document.getElementById('replayBtn');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* =========================================================
   MAGNETIC BUTTONS
========================================================= */
(function magneticButtons(){
  const targets = document.querySelectorAll('.dock-btn, .replay-btn, .skip-btn');
  targets.forEach(btn=>{
    btn.addEventListener('mousemove', (e)=>{
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width/2;
      const y = e.clientY - rect.top - rect.height/2;
      btn.style.transform = `translate(${x*0.25}px, ${y*0.25}px)`;
    });
    btn.addEventListener('mouseleave', ()=>{ btn.style.transform = ''; });
  });
})();
