'use client';

import { useEffect } from 'react';

export default function PageEffects() {
  useEffect(() => {
    const header = document.getElementById('siteHeader');
    const updateHeader = () => {
      header?.classList.toggle('scrolled', window.scrollY > 24);
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealElements = Array.from(document.querySelectorAll('.reveal'));
    let revealObserver;

    if (reduced || !('IntersectionObserver' in window)) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
    } else {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

      revealElements.forEach((element) => revealObserver.observe(element));
    }

    const navLinks = Array.from(document.querySelectorAll('#mainNav .nav-link'));
    const sections = navLinks.flatMap((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? [{ target, link }] : [];
    });

    let spy;
    if ('IntersectionObserver' in window && sections.length) {
      spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.remove('active'));
          const match = sections.find((section) => section.target === entry.target);
          match?.link.classList.add('active');
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

      sections.forEach(({ target }) => spy.observe(target));
    }

    const closeMobileNav = async (event) => {
      const link = event.target.closest('#mainNav a');
      if (!link || window.innerWidth >= 992) return;
      const bootstrap = await import('bootstrap/dist/js/bootstrap.bundle.min.js');
      const collapse = bootstrap.Collapse.getInstance(document.getElementById('mainNav'));
      collapse?.hide();
    };

    document.addEventListener('click', closeMobileNav);

    return () => {
      window.removeEventListener('scroll', updateHeader);
      document.removeEventListener('click', closeMobileNav);
      revealObserver?.disconnect();
      spy?.disconnect();
    };
  }, []);

  return null;
}
