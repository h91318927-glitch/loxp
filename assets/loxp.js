(function () {
  'use strict';

  var doc = document;
  var reduceMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  function qs(selector, root) {
    return (root || doc).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || doc).querySelectorAll(selector));
  }

  function scrollBehavior() {
    return reduceMotionQuery.matches ? 'auto' : 'smooth';
  }

  /* ---------------------------------------------------------
     Header (floating pill + height measurement)
     --------------------------------------------------------- */
  function initHeader() {
    var header = qs('[data-loxp-header]');
    if (!header) return;

    var threshold = parseInt(header.getAttribute('data-threshold') || '80', 10) || 80;
    var root = doc.documentElement;

    function updateHeaderHeight() {
      var wasScrolled = header.classList.contains('is-scrolled');
      header.classList.remove('is-scrolled');
      var height = header.offsetHeight;
      if (wasScrolled) header.classList.add('is-scrolled');
      root.style.setProperty('--loxp-header-height', height + 'px');
    }

    function updateScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > threshold);
    }

    updateHeaderHeight();
    updateScroll();

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateHeaderHeight);
    window.addEventListener('load', updateHeaderHeight);
  }

  /* ---------------------------------------------------------
     Mobile menu
     --------------------------------------------------------- */
  function initMobileMenu() {
    var drawer = qs('[data-loxp-drawer]');
    var openButton = qs('[data-loxp-menu-open]');
    if (!drawer || !openButton) return;

    var closeButton = qs('[data-loxp-menu-close]', drawer);
    var rootPanel = qs('[data-loxp-drawer-panel="root"]', drawer);
    var panels = qsa('[data-loxp-drawer-panel]', drawer);

    function showPanel(name) {
      panels.forEach(function (panel) {
        panel.classList.toggle('is-active', panel.getAttribute('data-loxp-drawer-panel') === name);
      });
    }

    function openMenu() {
      showPanel('root');
      drawer.hidden = false;
      openButton.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('loxp-menu-open');
      if (closeButton) closeButton.focus({ preventScroll: true });
    }

    function closeMenu() {
      drawer.hidden = true;
      openButton.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('loxp-menu-open');
      showPanel('root');
    }

    openButton.addEventListener('click', openMenu);
    if (closeButton) closeButton.addEventListener('click', closeMenu);

    qsa('[data-loxp-submenu-open]', drawer).forEach(function (button) {
      button.addEventListener('click', function () {
        showPanel(button.getAttribute('data-loxp-submenu-open'));
      });
    });

    qsa('[data-loxp-submenu-close]', drawer).forEach(function (button) {
      button.addEventListener('click', function () {
        showPanel('root');
      });
    });

    qsa('a', drawer).forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !drawer.hidden) closeMenu();
    });

    var desktopQuery = window.matchMedia ? window.matchMedia('(min-width: 990px)') : null;
    if (desktopQuery) {
      var onChange = function (event) {
        if (event.matches) closeMenu();
      };
      if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onChange);
      else if (desktopQuery.addListener) desktopQuery.addListener(onChange);
    }
  }

  /* ---------------------------------------------------------
     Hero carousel
     --------------------------------------------------------- */
  function initHeroes() {
    qsa('[data-loxp-hero]').forEach(function (hero) {
      var slides = qsa('[data-loxp-slide]', hero);
      if (!slides.length) return;

      var dots = qsa('[data-loxp-hero-dot]', hero);
      var prevButton = qs('[data-loxp-hero-prev]', hero);
      var nextButton = qs('[data-loxp-hero-next]', hero);
      var current = 0;
      var interval = null;
      var autoplay = hero.getAttribute('data-autoplay') === 'true' && slides.length > 1;
      var autoplayMs = parseInt(hero.getAttribute('data-autoplay-ms') || '5000', 10) || 5000;
      var paused = false;

      function setActive(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle('is-active', i === current);
        });
        dots.forEach(function (dot, i) {
          var active = i === current;
          dot.classList.toggle('is-active', active);
          dot.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      }

      function stopAutoplay() {
        if (interval) {
          window.clearInterval(interval);
          interval = null;
        }
      }

      function startAutoplay() {
        stopAutoplay();
        if (!autoplay || paused || reduceMotionQuery.matches || doc.hidden) return;
        interval = window.setInterval(function () {
          setActive(current + 1);
        }, autoplayMs);
      }

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          setActive(parseInt(dot.getAttribute('data-loxp-hero-dot') || '0', 10));
          startAutoplay();
        });
      });

      if (prevButton) {
        prevButton.addEventListener('click', function () {
          setActive(current - 1);
          startAutoplay();
        });
      }

      if (nextButton) {
        nextButton.addEventListener('click', function () {
          setActive(current + 1);
          startAutoplay();
        });
      }

      hero.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          setActive(current - 1);
          startAutoplay();
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          setActive(current + 1);
          startAutoplay();
        }
      });

      hero.addEventListener('pointerenter', function () {
        paused = true;
        stopAutoplay();
      });

      hero.addEventListener('pointerleave', function () {
        paused = false;
        startAutoplay();
      });

      hero.addEventListener('focusin', function () {
        paused = true;
        stopAutoplay();
      });

      hero.addEventListener('focusout', function (event) {
        if (hero.contains(event.relatedTarget)) return;
        paused = false;
        startAutoplay();
      });

      doc.addEventListener('visibilitychange', function () {
        if (doc.hidden) stopAutoplay();
        else startAutoplay();
      });

      setActive(0);
      startAutoplay();
    });
  }

  /* ---------------------------------------------------------
     Horizontal sliders (model strip + variant cards)
     --------------------------------------------------------- */
  function initSliders() {
    qsa('[data-loxp-slider]').forEach(function (slider) {
      var track = qs('[data-loxp-slider-track]', slider);
      if (!track) return;

      var prevButton = qs('[data-loxp-slider-prev]', slider);
      var nextButton = qs('[data-loxp-slider-next]', slider);

      function updateArrows() {
        var max = track.scrollWidth - track.clientWidth;
        if (prevButton) prevButton.disabled = track.scrollLeft <= 1;
        if (nextButton) nextButton.disabled = track.scrollLeft >= max - 1;
      }

      function move(direction) {
        var amount = Math.max(220, track.clientWidth * 0.85);
        track.scrollBy({ left: direction * amount, behavior: scrollBehavior() });
      }

      if (prevButton) prevButton.addEventListener('click', function () { move(-1); });
      if (nextButton) nextButton.addEventListener('click', function () { move(1); });

      track.addEventListener('scroll', updateArrows, { passive: true });
      window.addEventListener('resize', updateArrows);
      updateArrows();
    });
  }

  /* ---------------------------------------------------------
     Shared modal helpers
     --------------------------------------------------------- */
  var modalState = {
    lastFocused: null,
    open: null,
    keyHandler: null
  };

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    doc.body.classList.remove('loxp-modal-open');
    if (modalState.keyHandler) {
      doc.removeEventListener('keydown', modalState.keyHandler);
      modalState.keyHandler = null;
    }
    if (modalState.lastFocused && typeof modalState.lastFocused.focus === 'function') {
      modalState.lastFocused.focus({ preventScroll: true });
    }
    modalState.lastFocused = null;
    modalState.open = null;
  }

  function openModal(modal) {
    if (!modal) return;
    modalState.lastFocused = doc.activeElement;
    modalState.open = modal;
    modal.hidden = false;
    doc.body.classList.add('loxp-modal-open');

    var focusable = qsa(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      modal
    );
    if (focusable.length) focusable[0].focus({ preventScroll: true });

    modalState.keyHandler = function (event) {
      if (event.key === 'Escape') {
        closeModal(modal);
        return;
      }
      if (event.key !== 'Tab') return;
      var nodes = qsa(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        modal
      );
      if (!nodes.length) return;
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    doc.addEventListener('keydown', modalState.keyHandler);
  }

  /* ---------------------------------------------------------
     Country dropdown (close on outside click / Escape)
     --------------------------------------------------------- */
  function initCountryDropdowns() {
    doc.addEventListener('click', function (event) {
      qsa('details[data-loxp-country][open]').forEach(function (details) {
        if (!details.contains(event.target)) details.open = false;
      });
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      qsa('details[data-loxp-country][open]').forEach(function (details) {
        details.open = false;
      });
    });
  }

  /* ---------------------------------------------------------
     Product gallery
     --------------------------------------------------------- */
  function initGallery(gallery) {
    var track = qs('[data-loxp-gallery-track]', gallery);
    if (!track) return null;

    var slides = qsa('[data-loxp-gallery-slide]', gallery);
    if (!slides.length) return null;

    var dots = qsa('[data-loxp-gallery-dot]', gallery);
    var prevButton = qs('[data-loxp-gallery-prev]', gallery);
    var nextButton = qs('[data-loxp-gallery-next]', gallery);
    var initialIndex = parseInt(gallery.getAttribute('data-initial-index') || '0', 10) || 0;
    var current = initialIndex;
    var ticking = false;

    function setDots(index) {
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }

    function goTo(index, behavior) {
      current = (index + slides.length) % slides.length;
      var target = slides[current];
      if (!target) return;
      track.scrollTo({ left: target.offsetLeft, behavior: behavior || 'auto' });
      setDots(current);
    }

    function syncFromScroll() {
      var width = track.clientWidth || 1;
      var index = Math.round(track.scrollLeft / width);
      if (index < 0) index = 0;
      if (index > slides.length - 1) index = slides.length - 1;
      if (index !== current) {
        current = index;
        setDots(current);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        goTo(parseInt(dot.getAttribute('data-loxp-gallery-dot') || '0', 10), scrollBehavior());
      });
    });

    if (prevButton) {
      prevButton.addEventListener('click', function () { goTo(current - 1, scrollBehavior()); });
    }
    if (nextButton) {
      nextButton.addEventListener('click', function () { goTo(current + 1, scrollBehavior()); });
    }

    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        syncFromScroll();
      });
    }, { passive: true });

    window.addEventListener('resize', function () {
      goTo(current, 'auto');
    });

    if (initialIndex > 0) {
      goTo(initialIndex, 'auto');
    } else {
      setDots(0);
    }

    return {
      goToImage: function (imageId) {
        if (!imageId) return;
        var index = slides.findIndex(function (slide) {
          return slide.getAttribute('data-image-id') === String(imageId);
        });
        if (index > -1) goTo(index, scrollBehavior());
      }
    };
  }

  /* ---------------------------------------------------------
     Product page
     --------------------------------------------------------- */
  function initProducts() {
    var root = qs('[data-loxp-product]');
    if (!root) return;

    var galleryElement = qs('[data-loxp-gallery]', root);
    var gallery = galleryElement ? initGallery(galleryElement) : null;

    var variantsScript = doc.querySelector('[data-loxp-product-variants]');
    if (!variantsScript) return;

    var variants;
    try {
      variants = JSON.parse(variantsScript.textContent);
    } catch (error) {
      return;
    }
    if (!Array.isArray(variants) || !variants.length) return;

    var optionButtons = qsa('[data-loxp-option-index]', root);
    var shopNow = qs('[data-loxp-shop-now]', root);
    var label = qs('[data-loxp-variant-label]', root);
    var optionName = root.getAttribute('data-option-name') || 'Color';
    var selectedId = root.getAttribute('data-selected-variant');
    var selectedVariant = variants.find(function (variant) { return String(variant.id) === String(selectedId); }) || variants[0];
    var state = (selectedVariant.options || []).slice();

    function findVariant(options) {
      return variants.find(function (variant) {
        if (!variant.options || variant.options.length !== options.length) return false;
        for (var i = 0; i < options.length; i++) {
          if (String(variant.options[i]) !== String(options[i])) return false;
        }
        return true;
      });
    }

    function updateUrl(variant) {
      if (!window.history || !window.history.replaceState) return;
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());
      } catch (error) {
        // Ignore malformed URLs.
      }
    }

    function applyVariant(variant, updateUrlFlag) {
      selectedVariant = variant;
      state = (variant.options || []).slice();

      optionButtons.forEach(function (button) {
        var index = parseInt(button.getAttribute('data-loxp-option-index') || '0', 10);
        var selected = String(variant.options && variant.options[index]) === button.getAttribute('data-loxp-option-value');
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      if (label) {
        var firstValue = variant.options && variant.options.length ? variant.options[0] : variant.title;
        label.textContent = optionName + ' - ' + firstValue;
      }

      if (shopNow) {
        if (variant.shopUrl) {
          shopNow.setAttribute('href', variant.shopUrl);
          shopNow.classList.remove('is-disabled');
          shopNow.removeAttribute('aria-disabled');
          shopNow.removeAttribute('tabindex');
        } else {
          shopNow.removeAttribute('href');
          shopNow.classList.add('is-disabled');
          shopNow.setAttribute('aria-disabled', 'true');
          shopNow.setAttribute('tabindex', '-1');
        }
      }

      if (gallery && variant.imageId) {
        gallery.goToImage(variant.imageId);
      }

      if (updateUrlFlag) updateUrl(variant);
    }

    optionButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var index = parseInt(button.getAttribute('data-loxp-option-index') || '0', 10);
        var value = button.getAttribute('data-loxp-option-value');
        var nextState = state.slice();
        nextState[index] = value;
        var match = findVariant(nextState);
        if (match) {
          applyVariant(match, true);
        }
      });
    });

    applyVariant(selectedVariant, false);
  }

  /* ---------------------------------------------------------
     Forms
     --------------------------------------------------------- */
  function showFormStatus(form, message, type) {
    var status = qs('[data-loxp-status]', form);
    if (!status) return;
    status.hidden = false;
    status.classList.remove('is-success', 'is-error');
    status.classList.add(type === 'error' ? 'is-error' : 'is-success');
    status.textContent = message;
  }

  function setButtonLoading(button, loading) {
    if (!button) return;
    var label = qs('[data-loxp-submit-label]', button);
    var spinner = qs('[data-loxp-spinner]', button);
    if (label) {
      label.textContent = loading
        ? button.getAttribute('data-loading-label') || label.textContent
        : button.getAttribute('data-label') || label.textContent;
    }
    if (spinner) spinner.hidden = !loading;
    button.disabled = loading;
    button.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

  function getFieldContainer(field) {
    return field.closest('.loxp-field, .loxp-checkbox');
  }

  function setFieldError(field, message) {
    var container = getFieldContainer(field);
    var error = container ? qs('[data-loxp-error]', container) : null;
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    if (error) {
      if (message) error.textContent = message;
      error.hidden = false;
    }
  }

  function clearFieldError(field) {
    var container = getFieldContainer(field);
    var error = container ? qs('[data-loxp-error]', container) : null;
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    if (error) error.hidden = true;
  }

  function validateField(field) {
    if (!field.hasAttribute('required')) {
      clearFieldError(field);
      return true;
    }

    if (field.type === 'checkbox') {
      if (!field.checked) {
        setFieldError(field, field.getAttribute('data-error-message'));
        return false;
      }
      clearFieldError(field);
      return true;
    }

    var value = (field.value || '').trim();
    if (!value) {
      setFieldError(field, field.getAttribute('data-error-message'));
      return false;
    }

    if (field.type === 'email' && field.validity && !field.validity.valid) {
      setFieldError(field, field.getAttribute('data-email-error') || field.getAttribute('data-error-message'));
      return false;
    }

    clearFieldError(field);
    return true;
  }

  function initForms() {
    qsa('[data-loxp-form]').forEach(function (form) {
      var submitButton = qs('[data-loxp-submit]', form);
      var fields = qsa('[required]', form);

      fields.forEach(function (field) {
        field.addEventListener('input', function () { clearFieldError(field); });
        field.addEventListener('change', function () { clearFieldError(field); });
      });

      form.addEventListener('submit', function (event) {
        event.preventDefault();

        var valid = true;
        var firstInvalid = null;
        fields.forEach(function (field) {
          if (!validateField(field)) {
            valid = false;
            if (!firstInvalid) firstInvalid = field;
          }
        });

        if (!valid) {
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var endpoint = (form.getAttribute('data-endpoint') || '').trim();
        if (!endpoint) {
          showFormStatus(form, form.getAttribute('data-error-message') || 'Something went wrong. Please try again.', 'error');
          return;
        }

        var payload = {};
        new FormData(form).forEach(function (value, key) {
          payload[key] = typeof value === 'string' ? value.trim() : value;
        });
        qsa('input[type="checkbox"][name]', form).forEach(function (checkbox) {
          payload[checkbox.name] = checkbox.checked;
        });

        setButtonLoading(submitButton, true);

        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function (response) {
            return response.text().then(function (text) {
              var data = {};
              if (text) {
                try { data = JSON.parse(text); } catch (error) { data = {}; }
              }
              return { ok: response.ok, data: data };
            });
          })
          .then(function (result) {
            var data = result.data || {};
            if (!result.ok || data.success === false) {
              var message = typeof data.message === 'string' && data.message ? data.message : form.getAttribute('data-error-message');
              showFormStatus(form, message || 'Something went wrong. Please try again.', 'error');
              return;
            }

            var invite = data.show_invitation === true || data.showInvite === true || data.invitation === true || data.invite === true;
            if (invite) {
              var modal = qs('[data-loxp-invitation]', form.parentElement || doc);
              if (modal) {
                openModal(modal);
                return;
              }
            }

            showFormStatus(form, form.getAttribute('data-success-message') || 'Thank you.', 'success');
            form.reset();
            fields.forEach(function (field) { clearFieldError(field); });
          })
          .catch(function () {
            showFormStatus(form, form.getAttribute('data-error-message') || 'Something went wrong. Please try again.', 'error');
          })
          .then(function () {
            setButtonLoading(submitButton, false);
          });
      });
    });

    qsa('[data-loxp-invitation]').forEach(function (modal) {
      qsa('[data-loxp-invitation-close]', modal).forEach(function (button) {
        button.addEventListener('click', function () { closeModal(modal); });
      });
    });
  }

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  function init() {
    initHeader();
    initMobileMenu();
    initHeroes();
    initSliders();
    initCountryDropdowns();
    initProducts();
    initForms();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
