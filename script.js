/* ============================================
   FoldPlace — interactions
   ============================================ */

// ===== Custom cursor =====
(function () {
    const cursor = document.getElementById('cursor');
    if (!cursor) return;
    if (window.matchMedia('(hover: none)').matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;

    document.addEventListener('mousemove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursor.classList.add('active');
    });

    document.addEventListener('mouseleave', () => cursor.classList.remove('active'));

    const loop = () => {
        x += (tx - x) * 0.22;
        y += (ty - y) * 0.22;
        cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
    };
    loop();

    document.querySelectorAll('[data-cursor="hover"], a, button, summary, input').forEach((el) => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
})();

// ===== Mobile burger =====
(function () {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav');
    if (!burger || !nav) return;

    const open = () => {
        nav.style.display = 'flex';
        nav.style.position = 'absolute';
        nav.style.top = '100%';
        nav.style.left = '0';
        nav.style.right = '0';
        nav.style.flexDirection = 'column';
        nav.style.background = 'var(--bg)';
        nav.style.padding = '20px 22px';
        nav.style.borderBottom = '1px solid var(--line)';
        nav.style.gap = '16px';
        nav.dataset.open = '1';
    };
    const close = () => {
        nav.style.display = '';
        nav.removeAttribute('style');
        delete nav.dataset.open;
    };

    burger.addEventListener('click', () => {
        nav.dataset.open ? close() : open();
    });

    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
        if (window.innerWidth <= 720) close();
    }));
})();

// ===== Reveal on scroll =====
(function () {
    const els = document.querySelectorAll(
        '.feature, .tl-step, .price-card, .faq-item, .hero-card, .cta-form, .stamp-circle'
    );

    els.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(28px)';
        el.style.transition = `opacity .7s cubic-bezier(.2,.8,.2,1) ${i * 0.05}s, transform .7s cubic-bezier(.2,.8,.2,1) ${i * 0.05}s`;
    });

    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach((el) => io.observe(el));
})();

// ===== Manifesto: word-by-word reveal =====
(function () {
    const words = document.querySelectorAll('.manifesto-text .word');
    if (!words.length) return;

    words.forEach((w, i) => {
        w.style.opacity = '0.18';
        w.style.transition = `opacity .5s ease ${i * 0.04}s, transform .5s ease ${i * 0.04}s`;
    });

    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
            } else if (e.boundingClientRect.top > 0) {
                e.target.style.opacity = '0.18';
            }
        });
    }, { threshold: 0.6 });

    words.forEach((w) => io.observe(w));
})();

// ===== Hero parallax for FOLD bg-text =====
(function () {
    const bg = document.querySelector('.hero-bg-text');
    if (!bg) return;
    document.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (y < 1200) {
            bg.style.transform = `translateX(-50%) translateY(${y * 0.15}px)`;
        }
    }, { passive: true });
})();

// ===== Form: fake submit + request number animation =====
(function () {
    const form = document.getElementById('cta-form');
    const numEl = document.getElementById('reqNum');
    if (!form) return;

    if (numEl) {
        const stored = localStorage.getItem('foldplace-req') || '001';
        numEl.textContent = stored;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const item = data.get('item');
        const contact = data.get('contact');

        if (!item || !contact) {
            form.querySelectorAll('input').forEach((inp) => {
                if (!inp.value) {
                    inp.style.borderBottomColor = '#ff6a3a';
                    inp.addEventListener('input', () => (inp.style.borderBottomColor = ''), { once: true });
                }
            });
            return;
        }

        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        const original = btn.innerHTML;
        btn.innerHTML = 'Открываем Telegram <span class="btn-arrow">↗</span>';

        const text = encodeURIComponent(`Здравствуйте! Хочу заказать: ${item}\nКонтакт: ${contact}`);
        setTimeout(() => {
            window.open(`https://t.me/foldplace?text=${text}`, '_blank');
            btn.innerHTML = 'Отправлено ✓';
            if (numEl) {
                const next = String(parseInt(numEl.textContent, 10) + 1).padStart(3, '0');
                numEl.textContent = next;
                localStorage.setItem('foldplace-req', next);
            }
            setTimeout(() => {
                btn.innerHTML = original;
                btn.disabled = false;
                form.reset();
            }, 2200);
        }, 600);
    });
})();
