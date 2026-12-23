/**
 * script.js — Portfolio Interactions
 * Priyal Rathore
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('nav');
    const hamburger = document.getElementById('hamburger');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('main section[id]');
    const reveals = document.querySelectorAll('.reveal');
    const copyEmailBtn = document.getElementById('copy-email');

    const updateNavScroll = () => {
      if (!nav) return;
      nav.classList.toggle('scrolled', window.scrollY > 24);
    };
    updateNavScroll();
    window.addEventListener('scroll', updateNavScroll, { passive: true });

    const setDrawerOpen = (isOpen) => {
      if (!hamburger || !mobileDrawer) return;
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      mobileDrawer.hidden = !isOpen;
    };

    if (hamburger && mobileDrawer) {
      hamburger.addEventListener('click', () => {
        setDrawerOpen(hamburger.getAttribute('aria-expanded') !== 'true');
      });

      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawerOpen(false));
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
          setDrawerOpen(false);
          hamburger.focus();
        }
      });

      document.addEventListener('click', (event) => {
        if (
          hamburger.getAttribute('aria-expanded') === 'true' &&
          !mobileDrawer.contains(event.target) &&
          !hamburger.contains(event.target)
        ) {
          setDrawerOpen(false);
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 820) setDrawerOpen(false);
      });
    }

    if ('IntersectionObserver' in window && sections.length && navLinks.length) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const activeId = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute('href') === `#${activeId}`;
              link.classList.toggle('active', isMatch);
              if (isMatch) link.setAttribute('aria-current', 'true');
              else link.removeAttribute('aria-current');
            });
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      sections.forEach((section) => sectionObserver.observe(section));
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    }

    if (copyEmailBtn) {
      let resetTimer;
      copyEmailBtn.addEventListener('click', async () => {
        const email = copyEmailBtn.dataset.email || '';
        const originalText = 'Copy Email';

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(email);
          } else {
            const temp = document.createElement('textarea');
            temp.value = email;
            temp.setAttribute('readonly', '');
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
          }
          copyEmailBtn.textContent = 'Email Copied';
        } catch (_) {
          copyEmailBtn.textContent = email;
        }

        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyEmailBtn.textContent = originalText;
        }, 2400);
      });
    }
  });
})();
