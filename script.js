/* ==================== */
/* Script — Only Sobre (Wconnect) + Soluções (Huly) */
/* ==================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==================== //
    // 1. CURSOR GLOW (Huly spotlight)
    // ==================== //
    const cursorGlow = document.getElementById('cursorGlow');
    if (cursorGlow) {
        document.addEventListener('mousemove', (e) => {
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
        });
    }

    // ==================== //
    // 2. CARD SPOTLIGHT GLOW (Huly - glow follows mouse)
    // ==================== //
    document.querySelectorAll('[data-spotlight]').forEach(card => {
        const glow = card.querySelector('.card-glow');
        if (!glow) return;
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            glow.style.left = (e.clientX - rect.left) + 'px';
            glow.style.top = (e.clientY - rect.top) + 'px';
        });
    });

    // ==================== //
    // 3. NAVBAR SCROLL EFFECT
    // ==================== //
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    function updateNavbar() {
        navbar.classList.toggle('scrolled', window.scrollY > 60);

        let current = '';
        sections.forEach(s => {
            if (window.scrollY >= s.offsetTop - 150) current = s.id;
        });
        navLinks.forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + current);
        });
    }
    window.addEventListener('scroll', updateNavbar, { passive: true });

    // ==================== //
    // 4. SCROLL REVEAL (IntersectionObserver)
    // ==================== //
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal-up').forEach(el => revealObserver.observe(el));

    // ==================== //
    // 5. STAGGERED GRID ITEMS
    // ==================== //
    document.querySelectorAll('.bento-grid, .bento-products').forEach(grid => {
        grid.querySelectorAll('.stagger').forEach((item, i) => {
            item.style.setProperty('--i', i);
        });
    });

    // ==================== //
    // 6. COUNTER ANIMATION (Wconnect stats)
    // ==================== //
    function animateCounters() {
        document.querySelectorAll('[data-count]').forEach(el => {
            const target = parseInt(el.dataset.count);
            if (!target || el.dataset.animated) return;
            el.dataset.animated = 'true';

            const duration = 2000;
            const start = performance.now();

            function fmt(n) {
                return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : n.toString();
            }

            function tick(now) {
                const p = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = fmt(Math.round(eased * target));
                if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
    }

    new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { animateCounters(); } });
    }, { threshold: 0.3 }).observe(document.querySelector('.stats-row'));

    // ==================== //
    // 7. PARTICLE SYSTEM (Huly)
    // ==================== //
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animId;

        function resize() {
            canvas.width = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class P {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.s = Math.random() * 2 + 0.5;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = (Math.random() - 0.5) * 0.3;
                this.o = Math.random() * 0.4 + 0.1;
                this.fd = Math.random() > 0.5 ? 1 : -1;
            }
            update() {
                this.x += this.vx; this.y += this.vy;
                this.o += this.fd * 0.003;
                if (this.o <= 0.05 || this.o >= 0.5) this.fd *= -1;
                if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.s, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(124,58,237,${this.o})`;
                ctx.fill();
            }
        }

        const count = Math.min(50, Math.floor(canvas.width * canvas.height / 20000));
        for (let i = 0; i < count; i++) particles.push(new P());

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(124,58,237,${0.04 * (1 - d / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
            animId = requestAnimationFrame(animate);
        }
        animate();

        new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { if (!animId) animate(); }
                else { cancelAnimationFrame(animId); animId = null; }
            });
        }).observe(canvas.parentElement);
    }

    // ==================== //
    // 8. SMOOTH SCROLL
    // ==================== //
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
            }
        });
    });

    // ==================== //
    // 9. 3D TILT ON GLASS CARDS (Huly)
    // ==================== //
    document.querySelectorAll('.glass-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            const rx = ((e.clientY - r.top) - r.height / 2) / (r.height / 2) * -3;
            const ry = ((e.clientX - r.left) - r.width / 2) / (r.width / 2) * 3;
            card.style.transform = `translateY(-4px) perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    // ==================== //
    // 10. PARALLAX BLOBS
    // ==================== //
    const blobs = document.querySelectorAll('.blob');
    let tick = false;
    window.addEventListener('scroll', () => {
        if (!tick) {
            requestAnimationFrame(() => {
                const y = window.scrollY;
                blobs.forEach((b, i) => { b.style.transform = `translateY(${y * (0.03 + i * 0.01)}px)`; });
                tick = false;
            });
            tick = true;
        }
    }, { passive: true });
});
