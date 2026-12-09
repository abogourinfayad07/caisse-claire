(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');
  const progress = document.querySelector('.progress span');
  const burger = document.querySelector('.nav__burger');
  const menu = document.getElementById('menu');

  /* ---------------------------------------------------------------------
     Barre de progression + état de la navigation
     --------------------------------------------------------------------- */

  let scrollFrame = null;

  const onScroll = () => {
    const y = window.scrollY || 0;
    nav.classList.toggle('is-scrolled', y > 8);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      progress.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : '0%';
    }
    scrollFrame = null;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(onScroll);
    },
    { passive: true },
  );
  onScroll();

  /* ---------------------------------------------------------------------
     Menu mobile
     --------------------------------------------------------------------- */

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };

  if (burger && menu) {
    burger.addEventListener('click', () => {
      setMenu(!nav.classList.contains('is-open'));
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target)) return;
      setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        burger.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     Apparitions au défilement
     --------------------------------------------------------------------- */

  const revealTargets = document.querySelectorAll('.reveal, .bars');
  const supportsObserver = 'IntersectionObserver' in window;

  const revealAllPassed = () => {
    const limit = window.innerHeight * 0.94;
    revealTargets.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      if (el.getBoundingClientRect().top < limit) el.classList.add('is-visible');
    });
  };

  if (!supportsObserver || reduceMotion) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -6% 0px' },
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    // Filet de sécurité : un défilement rapide peut sauter par-dessus un bloc
    // avant que l'observateur ne le voie. On révèle alors tout ce qui est
    // passé au-dessus de la ligne de flottaison.
    let catchUpFrame = null;
    const scheduleCatchUp = () => {
      if (catchUpFrame) return;
      catchUpFrame = requestAnimationFrame(() => {
        revealAllPassed();
        catchUpFrame = null;
      });
    };

    window.addEventListener('scroll', scheduleCatchUp, { passive: true });
    window.addEventListener('resize', scheduleCatchUp);
    revealAllPassed();
  }

  /* ---------------------------------------------------------------------
     Compteurs animés
     --------------------------------------------------------------------- */

  const counters = document.querySelectorAll('[data-count]');

  const runCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progressValue = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      el.textContent = String(Math.round(target * eased));
      if (progressValue < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if (counters.length) {
    if (reduceMotion || !supportsObserver) {
      counters.forEach((el) => {
        el.textContent = el.dataset.count;
      });
    } else {
      counters.forEach((el) => {
        el.textContent = '0';
      });

      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.7 },
      );

      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ---------------------------------------------------------------------
     Carrousel d'écrans du hero
     --------------------------------------------------------------------- */

  const screens = Array.from(document.querySelectorAll('[data-screen]'));
  const dots = Array.from(document.querySelectorAll('[data-dot]'));
  const phoneWrap = document.querySelector('.hero__phone-wrap');

  if (screens.length > 1) {
    let current = 0;
    let timer = null;

    const showScreen = (index) => {
      current = (index + screens.length) % screens.length;
      screens.forEach((img, i) => img.classList.toggle('is-active', i === current));
      dots.forEach((dot, i) => {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    };

    const stop = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      if (reduceMotion || timer) return;
      timer = window.setInterval(() => showScreen(current + 1), 4200);
    };

    const restart = () => {
      stop();
      start();
    };

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showScreen(index);
        restart();
      });
    });

    if (phoneWrap) {
      phoneWrap.addEventListener('mouseenter', stop);
      phoneWrap.addEventListener('mouseleave', start);
      phoneWrap.addEventListener('focusin', stop);
      phoneWrap.addEventListener('focusout', start);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    start();
  }

  /* ---------------------------------------------------------------------
     Parallaxe légère du téléphone
     --------------------------------------------------------------------- */

  const heroVisual = document.querySelector('.hero__visual');

  if (heroVisual && !reduceMotion && window.matchMedia('(min-width: 981px)').matches) {
    let parallaxFrame = null;

    const updateParallax = () => {
      const value = Math.min(30, Math.max(-6, (window.scrollY || 0) * 0.045));
      heroVisual.style.setProperty('--parallax', `${value.toFixed(1)}px`);
      parallaxFrame = null;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
      },
      { passive: true },
    );

    updateParallax();
  }

  /* ---------------------------------------------------------------------
     Année du pied de page
     --------------------------------------------------------------------- */

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
