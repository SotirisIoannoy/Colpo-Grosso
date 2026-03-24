'use strict';
(function () {
    const $ = (s, p) => (p || document).querySelector(s);
    const $$ = (s, p) => (p || document).querySelectorAll(s);

    /* ---- Loader ---- */
    const hideLoader = () => {
        const loader = $('#loader');
        if (loader) loader.classList.add('hidden');
    };
    if (document.readyState === 'complete') hideLoader();
    else window.addEventListener('load', hideLoader);
    setTimeout(hideLoader, 1000); // Fast fallback

    /* ---- Sticky Header ---- */
    const header = $('#header');
    let ticking = false;
    const onScroll = () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                header.classList.toggle('scrolled', window.scrollY > 40);
                ticking = false;
            });
            ticking = true;
        }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ---- Mobile Menu ---- */
    const toggle = $('#menuToggle');
    const nav = $('#nav');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            const open = !nav.classList.contains('active');
            nav.classList.toggle('active', open);
            toggle.classList.toggle('active', open);
            document.body.style.overflow = open ? 'hidden' : '';
        });
        $$('.nav-link', nav).forEach(l =>
            l.addEventListener('click', () => {
                nav.classList.remove('active');
                toggle.classList.remove('active');
                document.body.style.overflow = '';
            })
        );
    }

    /* ---- Parallax Hero BG (desktop only) ---- */
    const heroBg = $('.hero-bg');
    if (heroBg && matchMedia('(min-width:768px)').matches) {
        let pTick = false;
        window.addEventListener('scroll', () => {
            if (!pTick) {
                requestAnimationFrame(() => {
                    const y = window.scrollY;
                    if (y < window.innerHeight) {
                        heroBg.style.transform = 'translateY(' + (y * 0.35) + 'px)';
                    }
                    pTick = false;
                });
                pTick = true;
            }
        }, { passive: true });
    }

    /* ---- Scroll Reveal ---- */
    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('is-visible');
                    obs.unobserve(e.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    $$('.anim-fade-up,.anim-slide-right,.anim-slide-left').forEach(el => observer.observe(el));

    /* ---- Carousels ---- */
    $$('[data-carousel]').forEach(carousel => {
        const track = $('[data-track]', carousel);
        const slides = $$('.carousel-slide', track);
        const prevBtn = $('[data-prev]', carousel);
        const nextBtn = $('[data-next]', carousel);
        const dotsWrap = $('[data-dots]', carousel);
        let idx = 0;
        const total = slides.length;

        // Build dots
        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.className = 'dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Slide ' + (i + 1));
            dot.addEventListener('click', () => go(i));
            dotsWrap.appendChild(dot);
        });
        const dots = $$('.dot', dotsWrap);

        function go(n) {
            idx = ((n % total) + total) % total;
            track.style.transform = 'translateX(-' + (idx * 100) + '%)';
            dots.forEach((d, i) => d.classList.toggle('active', i === idx));
            // Show caption on active
            slides.forEach((s, i) => s.classList.toggle('active', i === idx));
        }

        prevBtn.addEventListener('click', () => go(idx - 1));
        nextBtn.addEventListener('click', () => go(idx + 1));

        // Touch / swipe support
        let startX = 0;
        let moving = false;
        carousel.addEventListener('touchstart', e => { startX = e.touches[0].clientX; moving = true; }, { passive: true });
        carousel.addEventListener('touchmove', e => { if (!moving) return; }, { passive: true });
        carousel.addEventListener('touchend', e => {
            if (!moving) return;
            const diff = startX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 40) go(diff > 0 ? idx + 1 : idx - 1);
            moving = false;
        });

        // Show first caption
        slides[0].classList.add('active');
    });

})();
