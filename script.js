
(function () {
  'use strict';

  // Dark and light mode
  var body = document.body;
  var themeToggle = document.getElementById('theme-toggle');
  var themeKey = 'prodesk-theme';

  function applyTheme(isDark) {
    body.classList.toggle('dark', isDark);

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  function initTheme() {
    if (!themeToggle) return;

    var savedTheme = null;

    try {
      savedTheme = localStorage.getItem(themeKey);
    } catch (error) {
      savedTheme = null;
    }

    applyTheme(savedTheme === 'dark');

    themeToggle.addEventListener('click', function () {
      var isDark = !body.classList.contains('dark');

      applyTheme(isDark);

      try {
        localStorage.setItem(themeKey, isDark ? 'dark' : 'light');
      } catch (error) {
        // Theme works without saving the preference.
      }
    });
  }

  // Mobile navigation menu
  function initMenu() {
    var hamburger = document.getElementById('hamburger');
    var navLinks = document.getElementById('nav-links');

    if (!hamburger || !navLinks) return;

    function closeMenu() {
      navLinks.classList.remove('is-open');
      hamburger.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    }

    hamburger.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');

      hamburger.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
        closeMenu();
        hamburger.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) {
        closeMenu();
      }
    });
  }

  // Sticky navigation bar
  function initStickyNavbar() {
    var navbar = document.getElementById('navbar');

    if (!navbar) return;

    function updateNavbar() {
      navbar.classList.toggle('is-scrolled', window.scrollY > 10);
    }

    window.addEventListener('scroll', updateNavbar, { passive: true });
    updateNavbar();
  }

  // Smooth scrolling
  function initSmoothScroll() {
    var navbar = document.getElementById('navbar');

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        var id = anchor.getAttribute('href');

        if (!id || id === '#') return;

        var target = document.querySelector(id);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        if (history.replaceState) {
          history.replaceState(null, '', id);
        }
      });
    });

    function updateScrollOffset() {
      if (!navbar) return;

      var offset = navbar.offsetHeight + 10;

      document.querySelectorAll('section[id], main[id]').forEach(function (section) {
        section.style.scrollMarginTop = offset + 'px';
      });
    }

    updateScrollOffset();
    window.addEventListener('resize', updateScrollOffset);
  }

  // Scroll reveal animations
  function initRevealAnimations() {
    var elements = document.querySelectorAll('.reveal');

    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (element) {
        element.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  // Contact form validation
  function initFormValidation() {
    var form = document.getElementById('contact-form');

    if (!form) return;

    var successBox = document.getElementById('form-success');

    var validators = {
      name: function (value) {
        if (!value.trim()) return 'Please enter your name.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      },

      email: function (value) {
        if (!value.trim()) return 'Please enter your email address.';

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return 'Please enter a valid email address.';
        }

        return '';
      },

      subject: function (value) {
        if (!value.trim()) return 'Please enter a subject.';
        if (value.trim().length < 3) return 'Subject must be at least 3 characters.';
        return '';
      },

      message: function (value) {
        if (!value.trim()) return 'Please enter a message.';
        if (value.trim().length < 10) return 'Message must be at least 10 characters.';
        return '';
      }
    };

    function setFieldError(input, message) {
      var field = input.closest('.form__field');
      var errorElement = document.getElementById(input.id + '-error');

      if (field) {
        field.classList.toggle('is-invalid', Boolean(message));
      }

      input.setAttribute('aria-invalid', message ? 'true' : 'false');

      if (errorElement) {
        errorElement.textContent = message;
      }
    }

    function validateField(input) {
      var validator = validators[input.name];

      if (!validator) return true;

      var error = validator(input.value);

      setFieldError(input, error);

      return !error;
    }

    Object.keys(validators).forEach(function (name) {
      var input = form.elements[name];

      if (!input) return;

      input.addEventListener('blur', function () {
        validateField(input);
      });

      input.addEventListener('input', function () {
        var field = input.closest('.form__field');

        if (field && field.classList.contains('is-invalid')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var allValid = true;
      var firstInvalid = null;

      Object.keys(validators).forEach(function (name) {
        var input = form.elements[name];

        if (!input) return;

        var isValid = validateField(input);

        if (!isValid && !firstInvalid) {
          firstInvalid = input;
        }

        if (!isValid) {
          allValid = false;
        }
      });

      if (!allValid) {
        if (successBox) successBox.hidden = true;
        firstInvalid.focus();
        return;
      }

      if (successBox) {
        successBox.hidden = false;
      }

      form.reset();

      Object.keys(validators).forEach(function (name) {
        var input = form.elements[name];

        if (input) {
          setFieldError(input, '');
        }
      });
    });
  }

  // Initialize website functionality
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMenu();
    initStickyNavbar();
    initSmoothScroll();
    initRevealAnimations();
    initFormValidation();
  });

})();
