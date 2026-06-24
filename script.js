/**
 * Thrifty Sole — Main JavaScript
 * Handles: Hero slider, countdown timer, mobile drawer, 
 * marquee, sticky header, and micro-interactions.
 */

(function () {
  'use strict';

  /* ============================================
     DOM REFERENCES
     ============================================ */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ============================================
     HERO SLIDER
     ============================================ */
  const heroSlider = {
    currentSlide: 0,
    totalSlides: 0,
    autoplayInterval: null,
    autoplayDelay: 5000,

    init() {
      this.slides = $$('.hero-slide');
      this.dots = $$('.hero-dot');
      this.totalSlides = this.slides.length;
      if (this.totalSlides === 0) return;

      const prevBtn = $('#hero-prev');
      const nextBtn = $('#hero-next');

      if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
      if (nextBtn) nextBtn.addEventListener('click', () => this.next());

      this.dots.forEach((dot) => {
        dot.addEventListener('click', () => {
          const index = parseInt(dot.dataset.dot, 10);
          this.goTo(index);
        });
      });

      this.startAutoplay();

      // Pause on hover
      const sliderEl = $('#hero-slider');
      if (sliderEl) {
        sliderEl.addEventListener('mouseenter', () => this.stopAutoplay());
        sliderEl.addEventListener('mouseleave', () => this.startAutoplay());
      }

      // Swipe support
      this.initSwipe(sliderEl);
    },

    goTo(index) {
      if (index < 0) index = this.totalSlides - 1;
      if (index >= this.totalSlides) index = 0;

      this.slides[this.currentSlide].classList.remove('hero-slide--active');
      this.dots[this.currentSlide].classList.remove('hero-dot--active');
      this.dots[this.currentSlide].setAttribute('aria-selected', 'false');

      this.currentSlide = index;

      this.slides[this.currentSlide].classList.add('hero-slide--active');
      this.dots[this.currentSlide].classList.add('hero-dot--active');
      this.dots[this.currentSlide].setAttribute('aria-selected', 'true');
    },

    next() {
      this.goTo(this.currentSlide + 1);
    },

    prev() {
      this.goTo(this.currentSlide - 1);
    },

    startAutoplay() {
      this.stopAutoplay();
      this.autoplayInterval = setInterval(() => this.next(), this.autoplayDelay);
    },

    stopAutoplay() {
      if (this.autoplayInterval) {
        clearInterval(this.autoplayInterval);
        this.autoplayInterval = null;
      }
    },

    initSwipe(el) {
      if (!el) return;
      let startX = 0;
      let endX = 0;

      el.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].screenX;
      }, { passive: true });

      el.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].screenX;
        const diff = startX - endX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) this.next();
          else this.prev();
        }
      }, { passive: true });
    }
  };

  /* ============================================
     COUNTDOWN TIMER
     ============================================ */
  const countdownTimer = {
    targetDate: null,

    init() {
      // Set countdown to 2 days, 14 hours from now
      this.targetDate = new Date();
      this.targetDate.setDate(this.targetDate.getDate() + 2);
      this.targetDate.setHours(this.targetDate.getHours() + 14);

      this.update();
      setInterval(() => this.update(), 1000);
    },

    update() {
      const now = new Date();
      const diff = this.targetDate - now;

      if (diff <= 0) {
        this.setDisplay(0, 0, 0, 0);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      this.setDisplay(days, hours, minutes, seconds);
    },

    setDisplay(d, h, m, s) {
      const daysEl = $('#countdown-days');
      const hoursEl = $('#countdown-hours');
      const minutesEl = $('#countdown-minutes');
      const secondsEl = $('#countdown-seconds');

      if (daysEl) daysEl.textContent = String(d).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(h).padStart(2, '0');
      if (minutesEl) minutesEl.textContent = String(m).padStart(2, '0');
      if (secondsEl) secondsEl.textContent = String(s).padStart(2, '0');
    }
  };

  /* ============================================
     MOBILE DRAWER MENU
     ============================================ */
  const drawerMenu = {
    init() {
      const toggle = $('#menu-toggle');
      const close = $('#drawer-close');
      const overlay = $('#drawer-overlay');
      const drawer = $('#drawer-menu');

      if (!toggle || !drawer) return;

      toggle.addEventListener('click', () => this.open());
      if (close) close.addEventListener('click', () => this.close());
      if (overlay) overlay.addEventListener('click', () => this.close());

      // Close on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          this.close();
        }
      });
    },

    open() {
      const drawer = $('#drawer-menu');
      const overlay = $('#drawer-overlay');
      const toggle = $('#menu-toggle');

      drawer.classList.add('is-open');
      overlay.classList.add('is-visible');
      document.body.classList.add('drawer-is-open');
      toggle.setAttribute('aria-expanded', 'true');

      // Focus first link
      const firstLink = drawer.querySelector('a');
      if (firstLink) firstLink.focus();
    },

    close() {
      const drawer = $('#drawer-menu');
      const overlay = $('#drawer-overlay');
      const toggle = $('#menu-toggle');

      drawer.classList.remove('is-open');
      overlay.classList.remove('is-visible');
      document.body.classList.remove('drawer-is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  };

  /* ============================================
     STICKY HEADER
     ============================================ */
  const stickyHeader = {
    init() {
      const header = $('#site-header');
      const marquee = $('#marquee-bar');
      if (!header) return;

      let lastScroll = 0;
      const marqueeHeight = marquee ? marquee.offsetHeight : 0;

      window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        if (currentScroll > marqueeHeight) {
          header.classList.add('is-sticky');
        } else {
          header.classList.remove('is-sticky');
        }

        // Hide/show on scroll direction
        if (currentScroll > lastScroll && currentScroll > 300) {
          header.classList.add('is-hidden');
        } else {
          header.classList.remove('is-hidden');
        }

        lastScroll = currentScroll;
      }, { passive: true });
    }
  };

  /* ============================================
     WISHLIST HEARTS
     ============================================ */
  const wishlistButtons = {
    init() {
      const hearts = $$('.product-card__wishlist');
      hearts.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          btn.classList.toggle('is-active');

          const svg = btn.querySelector('svg path');
          if (btn.classList.contains('is-active')) {
            svg.setAttribute('fill', '#D62432');
            svg.setAttribute('stroke', '#D62432');
          } else {
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', 'currentColor');
          }
        });
      });
    }
  };

  /* ============================================
     SCROLL REVEAL ANIMATIONS
     ============================================ */
  const scrollReveal = {
    init() {
      // Respect reduced motion preference
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const elements = $$('.product-section, .condition-section, .brands-section, .brand-feature, .category-circles');

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        }, {
          threshold: 0.1,
          rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach((el) => {
          el.classList.add('reveal-on-scroll');
          observer.observe(el);
        });
      }
    }
  };

  /* ============================================
     NEWSLETTER FORM
     ============================================ */
  const newsletter = {
    init() {
      const form = $('#newsletter-form');
      if (!form) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const btn = form.querySelector('button');

        if (input && input.value) {
          btn.textContent = '✓ SUBSCRIBED!';
          btn.disabled = true;
          input.disabled = true;
          input.value = '';

          setTimeout(() => {
            btn.textContent = 'SUBSCRIBE';
            btn.disabled = false;
            input.disabled = false;
          }, 3000);
        }
      });
    }
  };

  /* ============================================
     SEARCH TOGGLE (mobile)
     ============================================ */
  const searchToggle = {
    init() {
      // On mobile, search is handled differently
      const searchForm = $('.search-form__input');
      if (searchForm) {
        searchForm.addEventListener('focus', () => {
          searchForm.closest('.header-search').classList.add('is-focused');
        });
        searchForm.addEventListener('blur', () => {
          searchForm.closest('.header-search').classList.remove('is-focused');
        });
      }
    }
  };

  /* ============================================
     TOAST NOTIFICATIONS (Button Functionality)
     ============================================ */
  const buttonActions = {
    init() {
      let toastContainer = document.getElementById('toast-container');
      if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
        
        const style = document.createElement('style');
        style.textContent = `
          .toast-container {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
            pointer-events: none;
          }
          .toast {
            background-color: var(--color-primary);
            color: var(--color-background);
            padding: 12px 24px;
            border-radius: var(--radius-pill);
            font-family: var(--font-body);
            font-size: var(--text-sm);
            box-shadow: var(--shadow-md);
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.3s, transform 0.3s;
            text-align: center;
          }
          .toast.show {
            opacity: 1;
            transform: translateY(0);
          }
        `;
        document.head.appendChild(style);
      }

      const showToast = (message) => {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toastContainer.appendChild(toast);
        
        void toast.offsetWidth; // Trigger reflow
        toast.classList.add('show');

        setTimeout(() => {
          toast.classList.remove('show');
          setTimeout(() => toast.remove(), 300);
        }, 2000);
      };

      document.addEventListener('click', (e) => {
        const target = e.target.closest('a, button');
        if (!target) return;

        if (
          target.classList.contains('hero-arrow') || 
          target.classList.contains('hero-dot') || 
          target.classList.contains('menu-toggle') ||
          target.id === 'newsletter-submit' ||
          target.classList.contains('drawer-menu__close')
        ) {
          return;
        }

        if (target.classList.contains('search-form__btn')) {
          e.preventDefault();
          const input = target.previousElementSibling;
          if (input && input.value) {
            showToast('Searching for: ' + input.value);
            input.value = '';
          } else {
            showToast('Please enter a search term');
          }
          return;
        }

        if (target.classList.contains('product-card__wishlist')) {
          setTimeout(() => {
            const isActive = target.classList.contains('is-active');
            showToast(isActive ? 'Added to Wishlist' : 'Removed from Wishlist');
            if (isActive) {
               const badge = document.getElementById('cart-badge');
               if (badge) badge.textContent = parseInt(badge.textContent) + 1;
            }
          }, 0);
          return;
        }

        if (target.tagName === 'A' && target.getAttribute('href') === '#') {
          e.preventDefault();
          
          let actionName = target.textContent.trim();
          
          if (target.id === 'icon-cart') {
             // Let the cartDrawer handle this click
             return;
          }
          else if (target.id === 'icon-user') actionName = 'Opening Profile...';
          else if (target.id === 'icon-wishlist') actionName = 'Opening Wishlist...';
          else if (target.closest('.category-circle')) actionName = 'Filtering Category';
          else if (target.closest('.condition-card')) actionName = 'Filtering Condition';
          else if (target.closest('.brand-card')) actionName = 'Filtering Brand';
          else if (target.closest('.product-card')) {
             return;
          }
          
          if (actionName) {
            actionName = actionName.replace(/→/g, '').trim();
            if (actionName.length > 30) actionName = 'Action Triggered';
            showToast(actionName);
          }
        }
      });
      
      // Expose showToast globally
      window.showToast = showToast;
    }
  };

  /* ============================================
     CART DRAWER
     ============================================ */
  const cartDrawer = {
    items: [],
    
    init() {
      const overlay = document.getElementById('cart-overlay');
      const drawer = document.getElementById('cart-drawer');
      const closeBtn = document.getElementById('cart-close');
      const cartIcon = document.getElementById('icon-cart');
      const container = document.getElementById('cart-items-container');
      const emptyMsg = document.getElementById('cart-empty-msg');
      const subtotalEl = document.getElementById('cart-subtotal');
      const checkoutBtn = document.getElementById('checkout-btn');
      const badge = document.getElementById('cart-badge');
      
      if (!drawer) return;

      const openCart = () => {
        overlay.classList.add('is-visible');
        drawer.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      };

      const closeCart = () => {
        overlay.classList.remove('is-visible');
        drawer.classList.remove('is-open');
        document.body.style.overflow = '';
      };

      if (cartIcon) {
        cartIcon.addEventListener('click', (e) => {
          e.preventDefault();
          openCart();
        });
      }

      closeBtn.addEventListener('click', closeCart);
      overlay.addEventListener('click', closeCart);

      const renderCart = () => {
        // Clear items
        const existingItems = container.querySelectorAll('.cart-item');
        existingItems.forEach(item => item.remove());

        let total = 0;
        let count = 0;

        if (this.items.length === 0) {
          emptyMsg.style.display = 'block';
        } else {
          emptyMsg.style.display = 'none';
          
          this.items.forEach((item, index) => {
            total += item.price * item.qty;
            count += item.qty;
            
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
              <div class="cart-item__img-wrap">
                <img src="${item.img}" alt="${item.title}" class="cart-item__img">
              </div>
              <div class="cart-item__info">
                <h4 class="cart-item__title">${item.title}</h4>
                <div class="cart-item__price">Rs. ${item.price.toLocaleString()}</div>
                <div class="cart-item__actions">
                  <div class="cart-qty">
                    <button class="cart-qty__btn" data-index="${index}" data-action="minus">-</button>
                    <span class="cart-qty__value">${item.qty}</span>
                    <button class="cart-qty__btn" data-index="${index}" data-action="plus">+</button>
                  </div>
                  <button class="cart-item__remove" data-index="${index}">Remove</button>
                </div>
              </div>
            `;
            container.appendChild(itemEl);
          });
        }

        subtotalEl.textContent = 'Rs. ' + total.toLocaleString();
        if (badge) {
          badge.textContent = count;
          badge.style.display = count > 0 ? 'block' : 'none';
        }
      };

      // Handle cart interactions (quantity/remove)
      container.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('cart-qty__btn')) {
          const index = target.getAttribute('data-index');
          const action = target.getAttribute('data-action');
          if (action === 'plus') {
            this.items[index].qty++;
          } else if (action === 'minus') {
            this.items[index].qty--;
            if (this.items[index].qty <= 0) {
              this.items.splice(index, 1);
            }
          }
          renderCart();
        } else if (target.classList.contains('cart-item__remove')) {
          const index = target.getAttribute('data-index');
          this.items.splice(index, 1);
          renderCart();
        }
      });

      // Checkout
      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
          if (this.items.length === 0) {
            if (window.showToast) window.showToast('Your cart is empty!');
            return;
          }
          if (window.showToast) window.showToast('Proceeding to checkout...');
          closeCart();
        });
      }

      // Expose globally to allow other modules to add to cart
      window.addToCart = (item) => {
        // Check if item already exists
        const existing = this.items.find(i => i.title === item.title);
        if (existing) {
          existing.qty++;
        } else {
          this.items.push({...item, qty: 1});
        }
        renderCart();
        openCart();
      };

      renderCart(); // init
    }
  };

  /* ============================================
     PRODUCT MODAL
     ============================================ */
  const productModal = {
    init() {
      const modal = document.getElementById('product-modal');
      const closeBtn = document.getElementById('modal-close');
      const addCartBtn = document.getElementById('modal-add-cart');
      if (!modal) return;

      const imgEl = document.getElementById('modal-img');
      const conditionEl = document.getElementById('modal-condition');
      const titleEl = document.getElementById('modal-title');
      const priceEl = document.getElementById('modal-price');

      let currentProduct = null;

      const openModal = () => {
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      };

      const closeModal = () => {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
      };

      // Close events
      closeBtn.addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });

      // Product card clicks
      const productCards = document.querySelectorAll('.product-card__link');
      productCards.forEach(card => {
        card.addEventListener('click', (e) => {
          e.preventDefault();
          const cardImg = card.querySelector('.product-card__img');
          const cardCondition = card.querySelector('.product-card__condition');
          const cardTitle = card.querySelector('.product-card__title');
          const cardPrice = card.querySelector('.product-card__price--current');
          const fullPriceHTML = card.querySelector('.product-card__price');

          if (cardImg) imgEl.src = cardImg.src;
          if (cardCondition) {
             conditionEl.textContent = cardCondition.textContent;
             conditionEl.className = cardCondition.className;
          }
          if (cardTitle) titleEl.textContent = cardTitle.textContent;
          if (fullPriceHTML) priceEl.innerHTML = fullPriceHTML.innerHTML;

          // Parse price string "Rs. 7,250" to number 7250
          let priceNum = 0;
          if (cardPrice) {
            priceNum = parseInt(cardPrice.textContent.replace(/[^0-9]/g, ''), 10);
          }

          currentProduct = {
            title: cardTitle ? cardTitle.textContent : 'Product',
            price: priceNum,
            img: cardImg ? cardImg.src : ''
          };

          openModal();
        });
      });

      // Add to cart click
      addCartBtn.addEventListener('click', () => {
        if (currentProduct && window.addToCart) {
          window.addToCart(currentProduct);
        }
        closeModal();
      });
    }
  };

  /* ============================================
     INITIALIZE ALL
     ============================================ */
  document.addEventListener('DOMContentLoaded', () => {
    heroSlider.init();
    countdownTimer.init();
    drawerMenu.init();
    stickyHeader.init();
    wishlistButtons.init();
    scrollReveal.init();
    newsletter.init();
    searchToggle.init();
    buttonActions.init();
    cartDrawer.init();
    productModal.init();
  });

})();
