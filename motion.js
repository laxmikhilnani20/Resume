(function (root) {
    'use strict';

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function computeProgress(scrollTop, scrollHeight, innerHeight) {
        const max = scrollHeight - innerHeight;
        if (!(max > 0)) return 0;
        return clamp(scrollTop / max, 0, 1);
    }

    const API = { computeProgress: computeProgress };
    root.PORTFOLIO_MOTION = API;
    if (typeof module !== 'undefined' && module.exports) module.exports = API;

    if (typeof document === 'undefined') return;

    function init() {
        const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        const bar = document.getElementById('scrollProgressBar');

        // ── Scroll progress bar ──────────────────────────────────────────
        let progressTicking = false;

        function renderScrollProgress() {
            progressTicking = false;
            if (!bar) return;
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
            const p = computeProgress(scrollTop, document.documentElement.scrollHeight, window.innerHeight);
            bar.style.width = (p * 100).toFixed(2) + '%';
        }

        function scheduleScrollProgress() {
            if (progressTicking) return;
            progressTicking = true;
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(renderScrollProgress);
            } else {
                renderScrollProgress();
            }
        }

        window.addEventListener('scroll', scheduleScrollProgress, { passive: true });
        window.addEventListener('resize', scheduleScrollProgress);
        renderScrollProgress();

        // ── Reveal .fade-in elements on scroll ───────────────────────────
        const fadeEls = document.querySelectorAll('.fade-in');
        if ('IntersectionObserver' in window && !reduceMotion) {
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            fadeEls.forEach(function (el) { io.observe(el); });
        } else {
            fadeEls.forEach(function (el) { el.classList.add('is-visible'); });
        }

        // ── Hero constellation canvas (skipped for reduced motion) ──────
        const canvas = document.getElementById('heroCanvas');
        if (canvas && !reduceMotion && typeof canvas.getContext === 'function') {
            startConstellation(canvas);
        }
    }

    function readColor(name, fallback) {
        try {
            const value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
            return value || fallback;
        } catch (err) {
            return fallback;
        }
    }

    function startConstellation(canvas) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const hero = canvas.closest ? canvas.closest('.hero') : null;
        const pointerTarget = hero || canvas;
        const LINE_DIST = 120;
        const POINTER_RADIUS = 140;

        let width = 0;
        let height = 0;
        let nodes = [];
        let pointer = null;
        let heroVisible = !('IntersectionObserver' in window);
        let rafId = null;
        let lastTime = 0;
        let colors = readColors();

        function readColors() {
            return {
                node: readColor('--accent', '#1d5c86'),
                line: readColor('--ink-3', '#6b7785')
            };
        }

        function makeNode() {
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 22,
                vy: (Math.random() - 0.5) * 22,
                r: 1 + Math.random() * 1.2
            };
        }

        function syncNodeCount() {
            const target = width < 768 ? 30 : 60;
            while (nodes.length < target) nodes.push(makeNode());
            if (nodes.length > target) nodes.length = target;
            nodes.forEach(function (node) {
                if (node.x > width || node.y > height) {
                    node.x = Math.random() * width;
                    node.y = Math.random() * height;
                }
            });
        }

        function resize() {
            const rect = canvas.getBoundingClientRect();
            const w = Math.max(0, rect.width);
            const h = Math.max(0, rect.height);
            if (!w || !h) return;
            width = w;
            height = h;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            syncNodeCount();
        }

        function update(dt) {
            for (let i = 0; i < nodes.length; i++) {
                const node = nodes[i];
                node.x += node.vx * dt;
                node.y += node.vy * dt;

                if (pointer) {
                    const pdx = node.x - pointer.x;
                    const pdy = node.y - pointer.y;
                    const pdist = Math.sqrt(pdx * pdx + pdy * pdy) || 1;
                    if (pdist < POINTER_RADIUS) {
                        const force = (1 - pdist / POINTER_RADIUS) * 28 * dt;
                        node.x += (pdx / pdist) * force;
                        node.y += (pdy / pdist) * force;
                    }
                }

                if (node.x < -10) node.x = width + 10;
                else if (node.x > width + 10) node.x = -10;
                if (node.y < -10) node.y = height + 10;
                else if (node.y > height + 10) node.y = -10;
            }
        }

        function draw() {
            if (!width || !height) return;
            ctx.clearRect(0, 0, width, height);

            // Lines between near neighbours
            ctx.strokeStyle = colors.line;
            ctx.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < LINE_DIST) {
                        ctx.globalAlpha = (1 - dist / LINE_DIST) * 0.45;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            // Nodes
            ctx.fillStyle = colors.node;
            ctx.globalAlpha = 0.75;
            for (let k = 0; k < nodes.length; k++) {
                const node = nodes[k];
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        function startLoop() {
            if (rafId !== null || document.hidden || !heroVisible) return;
            lastTime = 0;
            rafId = requestAnimationFrame(tick);
        }

        function stopLoop() {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        function tick(now) {
            rafId = null;
            if (document.hidden || !heroVisible) return;
            if (!lastTime) lastTime = now;
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            update(dt);
            draw();
            rafId = requestAnimationFrame(tick);
        }

        function onPointerMove(event) {
            const rect = canvas.getBoundingClientRect();
            pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        }

        function onPointerLeave() {
            pointer = null;
        }

        pointerTarget.addEventListener('pointermove', onPointerMove, { passive: true });
        pointerTarget.addEventListener('pointerleave', onPointerLeave);

        window.addEventListener('resize', function () {
            resize();
            draw();
        });

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stopLoop();
            else startLoop();
        });

        if ('MutationObserver' in window) {
            const themeObserver = new MutationObserver(function () {
                colors = readColors();
            });
            themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        }

        const reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        if (reduceMotionQuery && reduceMotionQuery.addEventListener) {
            reduceMotionQuery.addEventListener('change', function (event) {
                if (event.matches) {
                    stopLoop();
                    ctx.clearRect(0, 0, width, height);
                } else {
                    startLoop();
                }
            });
        }

        if ('IntersectionObserver' in window) {
            const visibilityObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    heroVisible = entry.isIntersecting;
                    if (heroVisible) startLoop();
                    else stopLoop();
                });
            }, { threshold: 0 });
            visibilityObserver.observe(hero || canvas);
        }

        resize();
        draw();
        startLoop();
    }

    if (typeof root.onSectionsLoaded === 'function') {
        root.onSectionsLoaded(init);
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(typeof window !== 'undefined' ? window : globalThis);
