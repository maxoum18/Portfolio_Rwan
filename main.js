/* =========================================================
   Portfolio — Rwan Da Cunha
   Vanilla JS, aucune dépendance.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  /* ---------- Thème ---------- */
  const root = document.documentElement;
  const setTheme = (t) => {
    root.setAttribute('data-theme', t);
    store.set('theme', t);
    $('meta[name="theme-color"]').setAttribute('content', t === 'light' ? '#f2f0ea' : '#0c0d0c');
  };
  $('#theme-toggle').addEventListener('click', () => {
    setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });

  /* ---------- Nav : état scroll, barre de progression, lien actif ---------- */
  const nav = $('#nav');
  const bar = $('.progress span');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = $$('.nav__links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));

  /* ---------- Menu mobile ---------- */
  const burger = $('#burger');
  const menu = $('#mobile-menu');
  const toggleMenu = (open) => {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Reveal au scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- Compteurs ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target;
      const end = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      if (reduceMotion) { el.textContent = end + suffix; return; }
      const start = end > 1000 ? end - 30 : 0;
      const t0 = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const v = Math.round(start + (end - start) * (1 - Math.pow(1 - p, 4)));
        el.textContent = v + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Typewriter ---------- */
  const typer = $('#typer');
  const phrases = [
    'whoami → étudiant BTS SIO SISR',
    'systemctl status apache2 → active (running)',
    'show vlan brief → 10, 20, 99',
    'Get-ADUser -Filter * | Measure',
    'ping avenir.fr → 0% packet loss',
  ];
  if (reduceMotion) {
    typer.textContent = phrases[0];
  } else {
    let pi = 0, ci = 0, del = false;
    const type = () => {
      const p = phrases[pi];
      ci += del ? -1 : 1;
      typer.textContent = p.slice(0, ci);
      let wait = del ? 22 : 48 + Math.random() * 40;
      if (!del && ci === p.length) { del = true; wait = 1900; }
      else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 350; }
      setTimeout(type, wait);
    };
    setTimeout(type, 900);
  }

  /* ---------- Uptime ---------- */
  const up = $('#uptime');
  const t0 = Date.now();
  setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    up.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }, 1000);
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Topologie réseau animée (hero) ---------- */
  const canvas = $('#net');
  const ctx = canvas.getContext('2d');
  let W, H, DPR, nodes = [], packets = [], mouse = { x: -9999, y: -9999 }, rafId, visible = true;

  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  let colLine, colNode, colAcc;
  const readColors = () => { colLine = css('--line-2'); colNode = css('--muted'); colAcc = css('--accent'); };

  const LINK = 170;
  const resize = () => {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(90, Math.max(28, (W * H) / 16000)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.9,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: i % 9 === 0 ? 3.2 : 1.6,     // quelques "routeurs" plus gros
      hub: i % 9 === 0,
    }));
    packets = [];
  };

  const spawnPacket = () => {
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    let best = null, bd = Infinity;
    nodes.forEach((b) => {
      if (b === a) return;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK && d < bd && Math.random() > 0.3) { bd = d; best = b; }
    });
    if (best) packets.push({ a, b: best, t: 0, s: 0.012 + Math.random() * 0.012 });
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      // légère attraction du curseur
      const dx = mouse.x - n.x, dy = mouse.y - n.y, dm = Math.hypot(dx, dy);
      if (dm < 180) { n.x += dx * 0.004; n.y += dy * 0.004; }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        const near = Math.hypot(mouse.x - (a.x + b.x) / 2, mouse.y - (a.y + b.y) / 2) < 160;
        ctx.globalAlpha = (1 - d / LINK) * (near ? 0.9 : 0.45);
        ctx.strokeStyle = near ? colAcc : colLine;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    for (const n of nodes) {
      ctx.fillStyle = n.hub ? colAcc : colNode;
      ctx.globalAlpha = n.hub ? 0.95 : 0.55;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      if (n.hub) {
        ctx.globalAlpha = 0.25; ctx.strokeStyle = colAcc;
        ctx.beginPath(); ctx.arc(n.x, n.y, 8, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (Math.random() < 0.18 && packets.length < 26) spawnPacket();
    ctx.fillStyle = colAcc; ctx.globalAlpha = 1;
    packets = packets.filter((p) => {
      p.t += p.s;
      if (p.t >= 1) return false;
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      return true;
    });
    if (visible) rafId = requestAnimationFrame(draw);
  };

  readColors();
  resize();
  if (reduceMotion) { draw(); cancelAnimationFrame(rafId); }
  else {
    draw();
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(draw); }
    }).observe(canvas);
  }
  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { resize(); if (reduceMotion) draw(); }, 150); });
  $('.hero').addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  $('.hero').addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  new MutationObserver(() => { readColors(); if (reduceMotion) draw(); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- Halo sur les cartes compétences ---------- */
  $$('.skill').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Filtre du parcours ---------- */
  const tabs = $$('.tabs button');
  tabs.forEach((btn) => btn.addEventListener('click', () => {
    tabs.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    const f = btn.dataset.filter;
    $$('.tl').forEach((li) => li.classList.toggle('is-hidden', f !== 'all' && li.dataset.type !== f));
  }));

  /* ---------- Modales projets ---------- */
  const PROJECTS = {
    lamp: {
      cat: 'Infrastructure Linux · BTS SIO',
      title: 'Serveur web LAMP sécurisé en HTTPS',
      intro: "TP d’architecture client/serveur : monter de zéro un serveur web complet sur une machine virtuelle, l’outiller pour gérer une base de données, puis sécuriser les échanges avec TLS.",
      kv: [['Environnement', 'VMware Fusion'], ['OS', 'Ubuntu Server'], ['Résultat', 'HTTPS + redirection']],
      steps: [
        ['Mise en place', 'mise à jour des paquets puis installation d’<code>apache2</code>, vérification via la page « It works! ».'],
        ['Base de données', 'installation de <code>mariadb-server</code>, création d’un utilisateur dédié et attribution des privilèges.'],
        ['PHP & phpMyAdmin', 'PHP 8.3 avec <code>libapache2-mod-php</code>, intégration de phpMyAdmin dans la configuration Apache.'],
        ['Certificat TLS', 'activation de <code>mod_ssl</code> et génération d’un certificat auto-signé RSA 2048 avec <code>openssl</code>.'],
        ['VirtualHost', 'création de <code>mon_serveur.conf</code>, activation avec <code>a2ensite</code> et redirection HTTP → HTTPS.'],
      ],
      learned: 'Comprendre le rôle de chaque brique d’une stack web, lire et modifier des fichiers de configuration Apache, et saisir la différence entre chiffrement et confiance (certificat auto-signé vs autorité de certification).',
      links: [['Lire le compte-rendu (PDF)', 'assets/docs/tp-serveur-lamp-https.pdf']],
    },
    ventil: {
      cat: 'IoT · Terminale STI2D SIN',
      title: 'Ventilation connectée',
      intro: "Projet de fin de terminale en équipe : surveiller la qualité de l’air d’une pièce et rendre les mesures consultables à distance, du capteur jusqu’à l’application.",
      kv: [['Microcontrôleur', 'ESP32'], ['Serveur', 'Raspberry Pi'], ['Transport', 'Wi-Fi · HTTP POST']],
      steps: [
        ['Acquisition', 'lecture des capteurs (dont un capteur de poussière) par l’ESP32.'],
        ['Affichage local', 'écran OLED SSD1306 en I²C (adresse <code>0x3C</code>) pour lire les valeurs sur place.'],
        ['Envoi réseau', 'l’ESP32 transmet les mesures en HTTP POST vers un script <code>insert_data.php</code> hébergé sur le Raspberry Pi.'],
        ['Stockage', 'insertion des mesures en base de données MySQL, côté serveur uniquement (jamais de SQL côté client).'],
        ['Restitution', 'site web hébergé sur le Raspberry Pi et application pour consulter les données.'],
      ],
      learned: 'Faire communiquer du matériel et du logiciel à travers le réseau, structurer un flux de données de bout en bout, et identifier les axes d’amélioration (câblage, régulation de la vitesse du ventilateur selon les mesures).',
      links: [['Voir la présentation (PDF)', 'assets/docs/projet-ventilation-connectee.pdf']],
    },
    puccio: {
      cat: 'Développement web · Stage',
      title: 'Site vitrine — PUCCIO Électricité',
      intro: "Réalisation complète du site internet d’une entreprise d’électricité : de la structure des pages à la mise en ligne.",
      kv: [['Pages', 'Réalisations · Recrutement · Contact'], ['Stack', 'HTML · CSS · JS'], ['Hébergement', 'Netlify']],
      steps: [
        ['Besoin', 'définir avec l’entreprise les contenus à mettre en avant : savoir-faire, chantiers, recrutement.'],
        ['Maquette & structure', 'arborescence du site et découpage des pages.'],
        ['Intégration', 'développement en HTML/CSS avec une approche responsive (mobile, tablette, desktop).'],
        ['Mise en ligne', 'déploiement sur Netlify pour une mise à jour simple et rapide.'],
      ],
      learned: 'Travailler pour un vrai client, traduire un besoin en pages concrètes et livrer un projet en ligne, accessible sur tous les écrans.',
      links: [['Visiter le site', 'https://puccio-electricite-test.netlify.app']],
    },
  };

  const modal = $('#modal');
  const modalContent = $('#modal-content');
  const openProject = (key) => {
    const p = PROJECTS[key];
    if (!p) return;
    modalContent.innerHTML = `
      <p class="mono" style="color:var(--accent)">${p.cat}</p>
      <h3 id="modal-title">${p.title}</h3>
      <p>${p.intro}</p>
      <div class="kv">${p.kv.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      <h4>Démarche</h4>
      <ol class="steps">${p.steps.map(([t, d]) => `<li><span><b>${t}</b> — ${d}</span></li>`).join('')}</ol>
      <h4>Ce que j’en retiens</h4>
      <p>${p.learned}</p>
      <div class="actions">${p.links.map(([l, h]) => `<a class="btn btn--primary" href="${h}" target="_blank" rel="noopener">${l} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></a>`).join('')}
        <button class="btn btn--ghost" data-close>Fermer</button></div>`;
    modal.showModal();
  };
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => openProject(b.dataset.open)));
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close]')) modal.close();
  });

  /* ---------- Copier l'email ---------- */
  const toast = $('#toast');
  let toastT;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  $('#copy-mail').addEventListener('click', async (e) => {
    const mail = e.currentTarget.dataset.mail;
    try {
      await navigator.clipboard.writeText(mail);
      $('#copy-label').textContent = 'copié ✓';
      showToast('Adresse copiée dans le presse-papiers');
      setTimeout(() => { $('#copy-label').textContent = 'copier'; }, 2200);
    } catch (err) {
      window.location.href = 'mailto:' + mail;
    }
  });

  /* ---------- Terminal interactif ---------- */
  const term = $('#term');
  const out = $('#term-out');
  const input = $('#term-input');
  const body = $('#term-body');
  const history = [];
  let hIdx = 0;

  const print = (html, cls = '') => {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.innerHTML = html;
    out.appendChild(d);
    body.scrollTop = body.scrollHeight;
  };
  const go = (id) => { closeTerm(); setTimeout(() => $(id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }), 50); };

  const COMMANDS = {
    help: () => print(
`<span class="t-acc">Commandes disponibles</span>
  whoami      qui suis-je
  skills      mes compétences
  projets     liste des projets
  parcours    formation & expériences
  contact     me joindre
  cv          ouvrir mon CV
  goto &lt;s&gt;   aller à une section (apropos, projets…)
  theme       basculer clair / sombre
  ping        tester la connexion
  clear       vider l'écran
  exit        fermer le terminal`),
    whoami: () => print('Rwan Da Cunha — étudiant BTS SIO option SISR, Lycée Saint-Michel, Annecy.\nFocus : systèmes, réseaux, cybersécurité.'),
    skills: () => print(
`<span class="t-acc">systèmes</span>  Windows Server · AD · GPO · Debian · Ubuntu · VMware
<span class="t-acc">réseaux</span>   Cisco · VLAN · routage statique / OSPF · NAT/PAT
<span class="t-acc">sécurité</span>  ACL · pare-feu & DMZ · TLS · injections SQL
<span class="t-acc">scripts</span>   PowerShell · Bash · Python · SQL · PHP · HTML/CSS/JS`),
    projets: () => print(
`[1] Serveur web LAMP sécurisé en HTTPS   <span class="t-muted">infra linux</span>
[2] Ventilation connectée                 <span class="t-muted">iot</span>
[3] Site vitrine PUCCIO Électricité       <span class="t-muted">web</span>
<span class="t-muted">→ tape "open 1", "open 2" ou "open 3"</span>`),
    open: (arg) => {
      const map = { 1: 'lamp', 2: 'ventil', 3: 'puccio' };
      if (!map[arg]) return print('usage : open 1 | 2 | 3', 't-muted');
      closeTerm(); openProject(map[arg]);
    },
    parcours: () => print(
`2025–2027  BTS SIO SISR — Lycée Saint-Michel, Annecy
2026       Stage — PUCCIO Électricité
2025       Électricien — Electric & IT, Genève
2022–2025  Bac STI2D SIN — Lycée de l'Albanais, Rumilly
2021       Stage d'observation — MAD Informatique`),
    contact: () => print(
`mail      <a href="mailto:rwan.dacunha74@gmail.com">rwan.dacunha74@gmail.com</a>
linkedin  <a href="https://linkedin.com/in/rwan-da-cunha-b559bb3a7/" target="_blank" rel="noopener">rwan-da-cunha</a>
tél       <a href="tel:+33659193929">+33 6 59 19 39 29</a>`),
    cv: () => { print('Ouverture du CV…', 't-ok'); window.open('assets/docs/cv-rwan-da-cunha.pdf', '_blank', 'noopener'); },
    goto: (arg) => {
      const ok = ['apropos', 'parcours', 'competences', 'projets', 'veille', 'contact'];
      if (!ok.includes(arg)) return print('sections : ' + ok.join(', '), 't-muted');
      go('#' + arg);
    },
    theme: () => { $('#theme-toggle').click(); print('Thème : ' + root.getAttribute('data-theme'), 't-ok'); },
    ping: () => {
      const host = 'rwan.dacunha';
      print(`PING ${host} (10.0.0.42) 56(84) bytes of data.`);
      let i = 0;
      const iv = setInterval(() => {
        const ms = (8 + Math.random() * 14).toFixed(1);
        print(`64 bytes from 10.0.0.42: icmp_seq=${++i} ttl=64 time=${ms} ms`);
        if (i === 4) { clearInterval(iv); print('4 packets transmitted, 4 received, <span class="t-ok">0% packet loss</span>'); }
      }, 350);
    },
    ls: () => print('apropos/  parcours/  competences/  projets/  veille/  contact/  cv.pdf'),
    sudo: () => print('Bien tenté 😄 — ce portfolio tourne en lecture seule.', 't-acc'),
    clear: () => { out.innerHTML = ''; },
    exit: () => closeTerm(),
  };

  const run = (raw) => {
    const line = raw.trim();
    print(`<span class="t-acc">rwan@sisr:~$</span> ${line.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}`);
    if (!line) return;
    history.push(line); hIdx = history.length;
    const [cmd, ...args] = line.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    if (fn) fn(args.join(' ').toLowerCase());
    else print(`commande introuvable : ${cmd.replace(/[<>&]/g, '')} — tape <span class="t-acc">help</span>`, 't-muted');
  };

  let lastFocus = null;
  const openTerm = () => {
    lastFocus = document.activeElement;
    term.hidden = false;
    if (!out.childElementCount) {
      print('Bienvenue sur le terminal de Rwan. <span class="t-muted">Tape</span> <span class="t-acc">help</span> <span class="t-muted">pour commencer.</span>');
    }
    input.focus();
  };
  const closeTerm = () => { term.hidden = true; if (lastFocus) lastFocus.focus(); };

  $('#term-open').addEventListener('click', () => (term.hidden ? openTerm() : closeTerm()));
  $('#term-close').addEventListener('click', closeTerm);
  $('#term-form').addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  body.addEventListener('click', () => input.focus());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const m = Object.keys(COMMANDS).filter((c) => c.startsWith(input.value.toLowerCase()));
      if (m.length === 1) input.value = m[0] + ' ';
      else if (m.length > 1) print(m.join('  '), 't-muted');
    }
  });

  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === 'Escape' && !term.hidden) closeTerm();
    if (!typing && !modal.open && (e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      term.hidden ? openTerm() : closeTerm();
    }
  });
})();
