(() => {
  'use strict';

  const body = document.body;
  const toggle = document.querySelector('.menu-toggle');
  const overlay = document.querySelector('.menu-overlay');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFocus = null;

  const header = document.querySelector('.site-header');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 16);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const getFocusable = (container) => container
    ? [...container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    : [];

  function setMenu(open) {
    if (!toggle || !overlay) return;
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-toggle__text').textContent = open ? 'Cerrar' : 'Menú';
    overlay.setAttribute('aria-hidden', String(!open));
    if (open) {
      lastFocus = document.activeElement;
      window.setTimeout(() => getFocusable(overlay)[0]?.focus(), reducedMotion ? 0 : 520);
    } else if (lastFocus) {
      lastFocus.focus();
    }
  }

  toggle?.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false);
    if (event.key === 'Tab' && body.classList.contains('menu-open')) {
      const items = getFocusable(overlay);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.menu-nav a').forEach(link => {
    if (link.getAttribute('href') === `./${path}`) link.setAttribute('aria-current', 'page');
  });

  const assembledTitles = [];
  document.querySelectorAll('[data-assemble]').forEach(title => {
    const text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.textContent = '';
    let charIndex = 0;
    text.split(' ').forEach((word, wordIndex, words) => {
      const wordNode = document.createElement('span');
      wordNode.className = 'word';
      wordNode.setAttribute('aria-hidden', 'true');
      [...word].forEach(character => {
        const char = document.createElement('span');
        const seed = charIndex + 1;
        const direction = seed % 4;
        const x = direction < 2 ? (((seed * 43) % 90) - 45) : (((seed * 31) % 36) - 18);
        const y = direction === 0 ? -70 - ((seed * 17) % 35) : direction === 1 ? 70 + ((seed * 13) % 35) : (((seed * 37) % 70) - 35);
        const rotation = ((seed * 23) % 28) - 14;
        char.className = 'char';
        char.textContent = character;
        char.style.setProperty('--char-index', charIndex);
        char.style.setProperty('--scatter-x', `${x}px`);
        char.style.setProperty('--scatter-y', `${y}px`);
        char.style.setProperty('--scatter-r', `${rotation}deg`);
        wordNode.appendChild(char);
        charIndex += 1;
      });
      title.appendChild(wordNode);
      if (wordIndex < words.length - 1) title.appendChild(document.createTextNode(' '));
    });
    assembledTitles.push(title);
  });

  let titlesStarted = false;
  function startTitles() {
    if (titlesStarted) return;
    titlesStarted = true;
    body.classList.add('intro-complete');
    requestAnimationFrame(() => assembledTitles.forEach(title => title.classList.add('is-assembled')));
  }

  function setupIntro() {
    const screen = document.querySelector('#intro-screen');
    const video = document.querySelector('#intro-video');
    const skip = document.querySelector('#intro-skip');
    const previewSkip = new URLSearchParams(location.search).has('skip-intro');
    const revealAfterPageCurtain = () => reducedMotion ? startTitles() : window.setTimeout(startTitles, 520);
    if (!screen || !video || !skip || reducedMotion || previewSkip) {
      screen?.setAttribute('hidden', '');
      revealAfterPageCurtain();
      return;
    }

    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem('jmIntroSeenV2') === '1'; } catch (_) { alreadySeen = false; }
    if (alreadySeen) {
      screen.hidden = true;
      revealAfterPageCurtain();
      return;
    }

    let finished = false;
    let readyTimer;
    let maxTimer;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(readyTimer);
      window.clearTimeout(maxTimer);
      try { sessionStorage.setItem('jmIntroSeenV2', '1'); } catch (_) { /* storage can be unavailable */ }
      screen.classList.add('is-exiting');
      body.classList.remove('intro-active');
      window.setTimeout(startTitles, 280);
      window.setTimeout(() => {
        video.pause();
        video.removeAttribute('src');
        video.load();
        screen.hidden = true;
      }, 900);
    };

    const portrait = window.matchMedia('(orientation: portrait)').matches;
    video.src = portrait ? './assets/images/hero-mobile.mp4' : './assets/images/hero-desktop.mp4';
    screen.hidden = false;
    body.classList.add('intro-active');
    try { sessionStorage.setItem('jmIntroSeenV2', '1'); } catch (_) { /* storage can be unavailable */ }

    skip.addEventListener('click', finish, { once: true });
    video.addEventListener('ended', finish, { once: true });
    video.addEventListener('error', finish, { once: true });
    video.addEventListener('canplay', () => window.clearTimeout(readyTimer), { once: true });
    readyTimer = window.setTimeout(finish, 4500);
    maxTimer = window.setTimeout(finish, 9000);
    video.load();
    const playback = video.play();
    if (playback?.catch) playback.catch(finish);
  }

  setupIntro();

  const observed = document.querySelectorAll('.reveal, .image-reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    observed.forEach(node => observer.observe(node));
  } else {
    observed.forEach(node => node.classList.add('in-view'));
  }

  document.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', event => {
      const url = new URL(link.href, location.href);
      const isPage = url.origin === location.origin && url.pathname.endsWith('.html') && url.href !== location.href;
      if (!isPage || event.metaKey || event.ctrlKey || event.shiftKey || reducedMotion) return;
      event.preventDefault();
      setMenu(false);
      document.querySelector('.page-transition')?.classList.add('is-leaving');
      window.setTimeout(() => { location.href = link.href; }, 620);
    });
  });

  function setupWhatsApp() {
    const message = encodeURIComponent('Hola, José. Me gustaría solicitar una cita. ¿Qué disponibilidad tienes?');
    const widget = document.createElement('aside');
    widget.className = 'whatsapp-widget';
    widget.setAttribute('aria-label', 'Contacto por WhatsApp');
    widget.innerHTML = `
      <div class="whatsapp-panel" id="whatsapp-panel" aria-hidden="true">
        <p class="whatsapp-panel__title">¿Cómo puedo ayudarte?</p>
        <a class="whatsapp-option" href="https://wa.me/34686913001" target="_blank" rel="noopener">Enviar un mensaje</a>
        <a class="whatsapp-option" href="https://wa.me/34686913001?text=${message}" target="_blank" rel="noopener">Solicitar cita</a>
        <small class="whatsapp-note">Las citas están sujetas a confirmación.</small>
      </div>
      <button class="whatsapp-toggle" type="button" aria-expanded="false" aria-controls="whatsapp-panel" aria-label="Abrir opciones de WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.29 4 14.8c0 2.3.69 4.55 1.98 6.46L4 29l8.03-1.92a12.2 12.2 0 0 0 4.01.67C22.68 27.75 28 22.46 28 15.9 28 9.3 22.68 3 16.04 3Zm0 22.55c-1.3 0-2.58-.24-3.78-.72l-.72-.28-4.76 1.14 1.2-4.55-.31-.72a9.82 9.82 0 0 1-1.48-5.17c0-5.43 4.43-9.85 9.85-9.85 5.43 0 9.77 4.98 9.77 10.5 0 5.42-4.35 9.65-9.77 9.65Zm5.42-7.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.14-1.25-.46-2.38-1.47a8.9 8.9 0 0 1-1.65-2.05c-.17-.3-.02-.46.13-.6.13-.13.3-.34.44-.51.15-.17.2-.3.3-.49.1-.2.05-.37-.03-.52-.07-.15-.66-1.6-.91-2.18-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.06c.15.2 2.09 3.18 5.06 4.46.71.3 1.26.49 1.69.63.71.23 1.35.2 1.86.12.57-.08 1.75-.72 2-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.34Z"/></svg>
      </button>`;
    document.body.appendChild(widget);

    const button = widget.querySelector('.whatsapp-toggle');
    const panel = widget.querySelector('.whatsapp-panel');
    const setOpen = open => {
      widget.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Cerrar opciones de WhatsApp' : 'Abrir opciones de WhatsApp');
      panel.setAttribute('aria-hidden', String(!open));
      if (open) panel.querySelector('a')?.focus();
    };
    button.addEventListener('click', () => setOpen(!widget.classList.contains('is-open')));
    document.addEventListener('click', event => { if (!widget.contains(event.target)) setOpen(false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
  }

  setupWhatsApp();

  function setupInstallExperience() {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) return;

    const ua = navigator.userAgent || '';
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMobile = /Android|iPhone|iPad|iPod/i.test(ua) || isIOS;
    const isAndroid = /Android/i.test(ua);
    const isInApp = /Instagram|FBAN|FBAV|Line\/|WhatsApp/i.test(ua) || (/; wv\)/i.test(ua) && !/Chrome\//i.test(ua));
    const dismissKey = 'jmInstallDismissedUntil';
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    let deferredPrompt = null;
    let banner = null;
    let dialog = null;

    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      deferredPrompt = event;
    });
    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      closeBanner(false);
      closeDialog();
    });

    const footerMeta = document.querySelector('.footer-meta');
    if (footerMeta) {
      const manualInstall = document.createElement('button');
      manualInstall.className = 'install-access';
      manualInstall.type = 'button';
      manualInstall.textContent = 'Instalar aplicación';
      manualInstall.addEventListener('click', () => handleInstall(true));
      const copyright = footerMeta.querySelector(':scope > span:last-child');
      footerMeta.insertBefore(manualInstall, copyright || null);
    }

    function dismissedRecently() {
      try { return Number(localStorage.getItem(dismissKey) || 0) > Date.now(); }
      catch (_) { return false; }
    }

    function rememberDismissal() {
      try { localStorage.setItem(dismissKey, String(Date.now() + sevenDays)); }
      catch (_) { /* storage can be unavailable */ }
    }

    function closeBanner(remember = true) {
      if (remember) rememberDismissal();
      banner?.remove();
      banner = null;
      body.classList.remove('install-banner-visible');
    }

    function showBanner() {
      if (banner || !isMobile || dismissedRecently() || isStandalone) return;
      if (body.classList.contains('intro-active')) {
        window.setTimeout(showBanner, 1500);
        return;
      }
      banner = document.createElement('aside');
      banner.className = 'install-banner';
      banner.setAttribute('aria-label', 'Instalar la aplicación de José Molina');
      banner.innerHTML = `
        <button class="install-banner__close" type="button" aria-label="Cerrar aviso de instalación">×</button>
        <div class="install-banner__icon" aria-hidden="true">↧</div>
        <div class="install-banner__copy"><strong>Instala nuestra aplicación</strong><p>Accede fácilmente a la web de José Molina desde la pantalla de inicio de tu móvil.</p></div>
        <div class="install-banner__actions"><button class="install-primary" type="button">Instalar aplicación</button><button class="install-later" type="button">Ahora no</button></div>`;
      document.body.appendChild(banner);
      body.classList.add('install-banner-visible');
      requestAnimationFrame(() => banner?.classList.add('is-visible'));
      banner.querySelector('.install-primary').addEventListener('click', () => handleInstall(false));
      banner.querySelector('.install-later').addEventListener('click', () => closeBanner(true));
      banner.querySelector('.install-banner__close').addEventListener('click', () => closeBanner(true));
    }

    function instructions() {
      if (isInApp) {
        return {
          title: 'Abre la web en tu navegador',
          intro: 'El navegador integrado de esta aplicación no permite instalarla correctamente.',
          steps: isIOS
            ? ['Pulsa el menú del navegador integrado.', 'Elige «Abrir en Safari».', 'En Safari, pulsa Compartir y «Añadir a pantalla de inicio».']
            : ['Pulsa el menú del navegador integrado.', 'Elige «Abrir en Chrome» o «Abrir en el navegador».', 'En Chrome, abre el menú y selecciona «Instalar aplicación».']
        };
      }
      if (isIOS) return {
        title: 'Instalar en iPhone o iPad',
        intro: 'Safari permite añadir esta web a la pantalla de inicio:',
        steps: ['Abre la página en Safari.', 'Pulsa el icono Compartir (□↑).', 'Selecciona «Añadir a pantalla de inicio».', 'Activa «Abrir como app web», si aparece, y pulsa Añadir.']
      };
      if (!isMobile) return {
        title: 'Instalar la aplicación',
        intro: 'Si tu navegador admite aplicaciones web, encontrarás la opción de instalación en la barra de direcciones o en el menú principal.',
        steps: ['Abre el menú de tu navegador.', 'Busca «Instalar José Molina» o «Instalar aplicación».', 'Confirma la instalación.']
      };
      return {
        title: 'Instalar en Android',
        intro: 'Puedes instalar esta web manualmente desde Chrome:',
        steps: ['Abre la web en Google Chrome.', 'Pulsa los tres puntos del menú (⋮).', 'Selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».', 'Confirma la instalación.']
      };
    }

    function showInstructions() {
      closeDialog();
      const content = instructions();
      dialog = document.createElement('div');
      dialog.className = 'install-dialog-backdrop';
      dialog.innerHTML = `<section class="install-dialog" role="dialog" aria-modal="true" aria-labelledby="install-dialog-title">
        <button class="install-dialog__close" type="button" aria-label="Cerrar instrucciones">×</button>
        <p class="eyebrow">Instalación</p><h2 id="install-dialog-title">${content.title}</h2><p>${content.intro}</p>
        <ol>${content.steps.map(step => `<li>${step}</li>`).join('')}</ol>
        <button class="install-dialog__done" type="button">Entendido</button>
      </section>`;
      document.body.appendChild(dialog);
      dialog.querySelector('.install-dialog__close').addEventListener('click', closeDialog);
      dialog.querySelector('.install-dialog__done').addEventListener('click', closeDialog);
      dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
      dialog.querySelector('.install-dialog__close').focus();
    }

    function closeDialog() {
      dialog?.remove();
      dialog = null;
    }

    async function handleInstall(fromManualAccess) {
      if (deferredPrompt && isAndroid && !isInApp) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice.outcome === 'accepted') closeBanner(false);
        else if (!fromManualAccess) closeBanner(true);
        return;
      }
      showInstructions();
    }

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dialog) closeDialog();
    });
    if (isMobile && !dismissedRecently()) window.setTimeout(showBanner, 3500);
  }

  setupInstallExperience();
  document.querySelectorAll('[data-year]').forEach(node => { node.textContent = new Date().getFullYear(); });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker
      .register('./service-worker.js?v=7', { updateViaCache: 'none' })
      .catch(() => {}));
  }
})();
