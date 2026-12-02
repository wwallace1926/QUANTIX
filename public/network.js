// Enhanced Interactive Node Network & Particle Field Background
(function () {
    const canvas = document.getElementById('network-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;

    const isLegalTheme = document.body.classList.contains('legal-theme');
    const primaryRGB = isLegalTheme ? '212, 175, 55' : '50, 139, 168';
    const accentRGB = isLegalTheme ? '245, 215, 110' : '0, 229, 255';

    const nodes = [];
    const sparkles = [];
    const ripples = [];
    const nodeCount = Math.min(95, Math.max(55, Math.floor((width * height) / 16000)));
    const sparkleCount = 35;
    const connectionDistance = 165;
    const mouse = { x: null, y: null, radius: 170 };

    class Node {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.baseVx = (Math.random() - 0.5) * 0.65;
            this.baseVy = (Math.random() - 0.5) * 0.65;
            this.vx = this.baseVx;
            this.vy = this.baseVy;
            this.radius = Math.random() * 2.2 + 1.2;
            this.pulsePhase = Math.random() * Math.PI * 2;
        }

        update(time) {
            this.pulsePhase += 0.03;

            // Mouse attraction / gentle orbit
            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance > 1 && distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.vx += (dx / distance) * force * 0.22;
                    this.vy += (dy / distance) * force * 0.22;
                }
            }

            // Ripple push
            for (const r of ripples) {
                const dx = this.x - r.x;
                const dy = this.y - r.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (Math.abs(dist - r.radius) < 35 && dist > 1) {
                    const push = (1 - r.radius / r.maxRadius) * 0.45;
                    this.vx += (dx / dist) * push;
                    this.vy += (dy / dist) * push;
                }
            }

            this.x += this.vx;
            this.y += this.vy;

            // Smooth return to base drift
            this.vx = this.vx * 0.96 + this.baseVx * 0.04;
            this.vy = this.vy * 0.96 + this.baseVy * 0.04;

            if (this.x < 0 || this.x > width) {
                this.vx *= -1;
                this.baseVx *= -1;
            }
            if (this.y < 0 || this.y > height) {
                this.vy *= -1;
                this.baseVy *= -1;
            }

            this.x = Math.max(0, Math.min(width, this.x));
            this.y = Math.max(0, Math.min(height, this.y));
        }

        draw() {
            const pulse = 0.75 + Math.sin(this.pulsePhase) * 0.25;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * pulse, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${primaryRGB}, ${0.85 * pulse})`;
            ctx.fill();

            // Subtle glow
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${accentRGB}, ${0.08 * pulse})`;
            ctx.fill();
        }
    }

    class Sparkle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vy = -(Math.random() * 0.4 + 0.15);
            this.vx = (Math.random() - 0.5) * 0.25;
            this.size = Math.random() * 1.6 + 0.5;
            this.alpha = Math.random() * 0.5 + 0.2;
            this.phase = Math.random() * Math.PI * 2;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.phase += 0.05;
            if (this.y < -10 || this.x < -10 || this.x > width + 10) {
                this.reset();
                this.y = height + 5;
            }
        }
        draw() {
            const a = this.alpha * (0.5 + 0.5 * Math.sin(this.phase));
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${accentRGB}, ${a})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < nodeCount; i++) nodes.push(new Node());
    for (let i = 0; i < sparkleCount; i++) sparkles.push(new Sparkle());

    function drawConnections() {
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < connectionDistance) {
                    const opacity = (1 - distance / connectionDistance) * 0.34;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.strokeStyle = `rgba(${primaryRGB}, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            // Connect node to mouse cursor if nearby
            if (mouse.x !== null && mouse.y !== null) {
                const dx = nodes[i].x - mouse.x;
                const dy = nodes[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const opacity = (1 - dist / mouse.radius) * 0.55;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(${accentRGB}, ${opacity})`;
                    ctx.lineWidth = 1.1;
                    ctx.stroke();
                }
            }
        }
    }

    function drawRipples() {
        for (let i = ripples.length - 1; i >= 0; i--) {
            const r = ripples[i];
            r.radius += 4.2;
            const alpha = (1 - r.radius / r.maxRadius) * 0.45;
            if (r.radius >= r.maxRadius) {
                ripples.splice(i, 1);
                continue;
            }
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${accentRGB}, ${alpha})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    function animate(time) {
        ctx.clearRect(0, 0, width, height);

        for (const s of sparkles) {
            s.update();
            s.draw();
        }

        drawConnections();
        drawRipples();

        for (const node of nodes) {
            node.update(time);
            node.draw();
        }

        if (mouse.x !== null && mouse.y !== null) {
            const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 90);
            grad.addColorStop(0, `rgba(${accentRGB}, 0.14)`);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(mouse.x, mouse.y, 90, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('click', (e) => {
        ripples.push({
            x: e.clientX,
            y: e.clientY,
            radius: 6,
            maxRadius: 190
        });
    });

    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });

    requestAnimationFrame(animate);
})();
