document.addEventListener('DOMContentLoaded', () => {

  const progressBar = document.getElementById('progressBar');
  const navbar = document.getElementById('navbar');

  function updateOnScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';

    if (scrollTop > 24) {
      navbar.classList.add('shrunk');
    } else {
      navbar.classList.remove('shrunk');
    }
  }

  updateOnScroll();
  window.addEventListener('scroll', updateOnScroll, { passive: true });

  const navDropdown = document.getElementById('navDropdown');
  const navDropdownToggle = document.getElementById('navDropdownToggle');
  const navDropdownMenu = document.getElementById('navDropdownMenu');
  const navDropdownLabel = document.getElementById('navDropdownLabel');
  const navDropdownIcon = navDropdown.querySelector('.nav-dropdown-icon');
  const menuItems = navDropdownMenu.querySelectorAll('a[role="menuitem"]');

  const icons = {
    frontend: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M5 4L1.5 8L5 12M11 4L14.5 8L11 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    admin: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="1.5" width="12" height="13" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M5 5.5H11M5 8H11M5 10.5H8.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    cs: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1.5C4.4 1.5 1.5 4.1 1.5 7.3C1.5 8.5 1.9 9.6 2.6 10.5L1.8 13.8L5.2 12.8C6 13.2 6.9 13.4 8 13.4C11.6 13.4 14.5 10.8 14.5 7.6C14.5 4.4 11.6 1.5 8 1.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>'
  };

  function openDropdown() {
    navDropdown.classList.add('open');
    navDropdownToggle.setAttribute('aria-expanded', 'true');
    menuItems.forEach(item => item.setAttribute('tabindex', '0'));
  }

  function closeDropdown() {
    navDropdown.classList.remove('open');
    navDropdownToggle.setAttribute('aria-expanded', 'false');
    menuItems.forEach(item => item.setAttribute('tabindex', '-1'));
  }

  navDropdownToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    navDropdown.classList.contains('open') ? closeDropdown() : openDropdown();
  });

  navDropdownToggle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openDropdown();
      menuItems[0].focus();
    }
    if (e.key === 'Escape') {
      closeDropdown();
    }
  });

  menuItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      const label = item.dataset.label;
      const iconKey = item.dataset.icon;

      navDropdownLabel.textContent = label;
      navDropdownIcon.innerHTML = icons[iconKey] || navDropdownIcon.innerHTML;
      navDropdown.classList.add('active');
      closeDropdown();
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        (menuItems[index + 1] || menuItems[0]).focus();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        (menuItems[index - 1] || menuItems[menuItems.length - 1]).focus();
      }
      if (e.key === 'Escape') {
        closeDropdown();
        navDropdownToggle.focus();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!navDropdown.contains(e.target)) {
      closeDropdown();
    }
  });

  const squiggle = document.querySelector('.squiggle');
  if (squiggle) {
    setTimeout(() => squiggle.classList.add('drawn'), 500);
  }

  const inviewTargets = document.querySelectorAll('[data-inview], [data-inview-stagger]');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    inviewTargets.forEach(el => observer.observe(el));
  } else {
    inviewTargets.forEach(el => el.classList.add('in-view'));
  }

  const categoryPage = document.querySelector('[data-category-page]');
  if (categoryPage) {
    const frames = categoryPage.querySelectorAll('[data-frame]');
    const dots = categoryPage.querySelectorAll('.frame-dot');

    const rangeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        categoryPage.classList.toggle('in-range', entry.isIntersecting);
      });
    }, { threshold: 0.01 });
    rangeObserver.observe(categoryPage);

    const frameObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = Array.from(frames).indexOf(entry.target);
          dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
        }
      });
    }, { threshold: 0.5 });

    frames.forEach(frame => frameObserver.observe(frame));

    const visuals = categoryPage.querySelectorAll('.frame-visual');

    function updateParallax() {
      const viewportH = window.innerHeight;
      visuals.forEach(visual => {
        const rect = visual.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const offset = (center - viewportH / 2) / viewportH;
        const shift = Math.max(-1, Math.min(1, offset)) * -24;
        visual.style.setProperty('--parallax', `${shift}px`);
      });
    }

    let parallaxTicking = false;
    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        requestAnimationFrame(() => {
          updateParallax();
          parallaxTicking = false;
        });
        parallaxTicking = true;
      }
    }, { passive: true });

    updateParallax();

    categoryPage.querySelectorAll('[data-scroll-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        const currentFrame = btn.closest('[data-frame]');
        const nextFrame = currentFrame.nextElementSibling;
        if (nextFrame) {
          nextFrame.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

});
