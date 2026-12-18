const courtToggle = document.querySelector('#court-toggle');

if (courtToggle) {
    const root = document.documentElement;
    const passEffect = document.querySelector('#court-pass-fx');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const passDuration = 620;
    let pinned = false;
    let hovered = false;
    let preview = false;
    let displayed = false;
    let passing = false;
    let currentTransition = null;

    function applyCourtMode(active) {
        displayed = active;
        document.body.classList.toggle('court-on', active);
        document.querySelector('.about-headline-normal').setAttribute('aria-hidden', String(active));
        document.querySelector('.about-headline-court').setAttribute('aria-hidden', String(!active));
    }

    async function playPass(active) {
        passing = true;
        root.classList.add('court-pass-active');
        root.dataset.courtDirection = active ? 'enter' : 'exit';
        try {
            if (typeof document.startViewTransition === 'function') {
                currentTransition = document.startViewTransition(() => {
                    applyCourtMode(active);
                    passEffect.classList.add('is-snapshot');
                });
                currentTransition.ready.catch(() => {});
                await currentTransition.finished;
            } else {
                passEffect.classList.add('is-fallback');
                await new Promise(resolve => setTimeout(resolve, passDuration / 2));
                applyCourtMode(active);
                await new Promise(resolve => setTimeout(resolve, passDuration / 2));
            }
        } catch {
            applyCourtMode(active);
        } finally {
            passEffect.classList.remove('is-snapshot', 'is-fallback');
            root.classList.remove('court-pass-active');
            delete root.dataset.courtDirection;
            currentTransition = null;
            passing = false;
            showCourtMode();
        }
    }

    function showCourtMode() {
        courtToggle.setAttribute('aria-pressed', String(pinned));
        const active = pinned || preview;
        if (active === displayed || passing) return;
        if (reducedMotion.matches || document.hidden) applyCourtMode(active);
        else playPass(active);
    }

    function isOverToggle(event) {
        const rect = courtToggle.getBoundingClientRect();
        return event.clientX >= rect.left && event.clientX <= rect.right &&
            event.clientY >= rect.top && event.clientY <= rect.bottom;
    }

    document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const inside = isOverToggle(event);
        if (inside === hovered) return;
        hovered = inside;
        preview = inside;
        showCourtMode();
    });
    document.documentElement.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse' || event.relatedTarget) return;
        if (event.clientX >= 0 && event.clientX < innerWidth &&
            event.clientY >= 0 && event.clientY < innerHeight) return;
        hovered = false;
        preview = false;
        showCourtMode();
    });
    courtToggle.addEventListener('click', () => {
        pinned = !pinned;
        preview = false;
        showCourtMode();
    });
    document.addEventListener('click', event => {
        // Native transition snapshots can retarget an in-flight click to the root.
        if (passing && event.target === root && isOverToggle(event)) courtToggle.click();
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        pinned = false;
        preview = false;
        showCourtMode();
    });
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) currentTransition?.skipTransition();
    });
}

const canvas = document.querySelector('#basketball-court');

if (canvas) {
    const context = canvas.getContext('2d');
    const angleInput = document.querySelector('#shot-angle');
    const powerInput = document.querySelector('#shot-power');
    const angleValue = document.querySelector('#angle-value');
    const powerValue = document.querySelector('#power-value');
    const shootButton = document.querySelector('#shoot-ball');
    const resetButton = document.querySelector('#reset-court');
    const status = document.querySelector('#shot-status');
    const madeDisplay = document.querySelector('#shots-made');
    const attemptsDisplay = document.querySelector('#shot-attempts');
    const streakDisplay = document.querySelector('#shot-streak');

    const width = 900;
    const height = 460;
    const ground = 416;
    const gravity = 680;
    const radius = 14;
    const origin = { x: 150, y: 330 };
    const rim = { left: 665, right: 737, y: 166 };
    const boardX = 760;
    const step = 1 / 120;
    const radians = Math.PI / 180;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

    let ball = { ...origin, vx: 0, vy: 0, spin: 0 };
    let attempts = 0;
    let made = 0;
    let streak = 0;
    let shot = null;
    let charge = null;
    let animation = 0;
    let lastTime = 0;
    let accumulator = 0;

    function velocity() {
        const speed = 350 + Number(powerInput.value) * 6.8;
        const angle = Number(angleInput.value) * radians;
        return { vx: speed * Math.cos(angle), vy: -speed * Math.sin(angle) };
    }

    function updateControls() {
        angleValue.textContent = angleInput.value + '°';
        powerValue.textContent = powerInput.value + '%';
        madeDisplay.textContent = made;
        attemptsDisplay.textContent = attempts;
        streakDisplay.textContent = streak;
        angleInput.disabled = Boolean(shot || charge);
        powerInput.disabled = Boolean(shot || charge);
        shootButton.setAttribute('aria-disabled', String(Boolean(shot)));
        shootButton.textContent = shot ? 'In the air…' : charge ? 'Release to shoot' : 'Hold to shoot';
    }

    function line(x1, y1, x2, y2, color, thickness = 1) {
        context.strokeStyle = color;
        context.lineWidth = thickness;
        context.beginPath();
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
        context.stroke();
    }

    function drawCourt() {
        const atmosphere = context.createLinearGradient(0, 0, 0, ground);
        atmosphere.addColorStop(0, '#12202a');
        atmosphere.addColorStop(1, '#29313b');
        context.fillStyle = atmosphere;
        context.fillRect(0, 0, width, height);

        const light = context.createRadialGradient(725, 105, 2, 725, 105, 390);
        light.addColorStop(0, '#d69a5d38');
        light.addColorStop(1, '#d69a5d00');
        context.fillStyle = light;
        context.fillRect(0, 0, width, ground);

        // The lower wall and court markings establish a side-view gym.
        context.fillStyle = '#1d2930';
        context.fillRect(0, 280, width, ground - 280);
        for (let x = 30; x < width; x += 90) {
            line(x, 280, x, ground, '#405059');
        }
        line(0, 280, width, 280, '#b6c7c94d', 2);
        line(0, 365, width, 365, '#51606a', 2);
        context.fillStyle = '#84634c';
        context.fillRect(0, ground, width, height - ground);
        context.fillStyle = '#ad815e';
        context.fillRect(0, ground, width, 7);
        line(0, ground + 8, width, ground + 8, '#e5bb87', 2);
        for (let x = -40; x <= width; x += 122) {
            line(x, ground + 8, x + 30, height, '#5f4639');
        }
        line(36, ground + 19, 864, ground + 19, '#e7bb8b', 2);
        line(540, ground + 8, 540, height, '#e7bb8b', 2);
        line(835, ground + 8, 835, height, '#e7bb8b', 2);
        context.strokeStyle = '#e7bb8b';
        context.lineWidth = 2;
        context.beginPath();
        context.ellipse(540, ground + 19, 67, 17, 0, Math.PI / 2, Math.PI * 1.5);
        context.stroke();

        // Backboard, pole, rim and net.
        line(817, ground, 817, 101, '#697c83', 12);
        line(817, 102, boardX + 5, 122, '#697c83', 8);
        context.fillStyle = '#35434b';
        context.fillRect(800, ground - 23, 34, 23);
        context.fillStyle = '#d8dedb';
        context.fillRect(boardX, 91, 12, 109);
        context.fillStyle = '#a5b2b4';
        context.fillRect(boardX + 9, 91, 3, 109);
        line(rim.right, rim.y, boardX, rim.y, '#d78849', 5);

        const netShift = shot?.scored ? Math.sin(shot.elapsed * 14) * 3 : 0;
        const netBottom = rim.y + 56;
        const netLeft = rim.left + 15 + netShift;
        const netRight = rim.right - 15 + netShift;
        for (let i = 0; i <= 5; i++) {
            const t = i / 5;
            line(rim.left + t * (rim.right - rim.left), rim.y + 4,
                netLeft + (1 - t) * (netRight - netLeft), netBottom, '#e5e7e3b5', 1.4);
            line(netLeft + t * (netRight - netLeft), netBottom,
                rim.left + t * (rim.right - rim.left), rim.y + 4, '#e5e7e37b');
        }
        context.strokeStyle = '#ffad70';
        context.lineWidth = 5;
        context.beginPath();
        context.ellipse((rim.left + rim.right) / 2, rim.y, (rim.right - rim.left) / 2, 5, 0, 0, Math.PI * 2);
        context.stroke();
    }

    function drawBall() {
        context.fillStyle = '#16100e55';
        context.beginPath();
        context.ellipse(ball.x, ground + 2, 21, 5, 0, 0, Math.PI * 2);
        context.fill();

        context.save();
        context.translate(ball.x, ball.y);
        context.rotate(ball.spin);
        const leather = context.createRadialGradient(-5, -7, 2, 0, 0, radius);
        leather.addColorStop(0, '#ffce83');
        leather.addColorStop(.6, '#ef9143');
        leather.addColorStop(1, '#b65828');
        context.fillStyle = leather;
        context.beginPath();
        context.arc(0, 0, radius, 0, Math.PI * 2);
        context.fill();
        context.clip();
        context.lineWidth = 1.8;
        context.strokeStyle = '#512819';
        context.beginPath();
        context.moveTo(-radius, 0);
        context.quadraticCurveTo(0, -8, radius, 0);
        context.moveTo(0, -radius);
        context.quadraticCurveTo(8, 0, 0, radius);
        context.moveTo(-10, -10);
        context.quadraticCurveTo(-3, 0, -10, 10);
        context.stroke();
        context.restore();
    }

    function draw() {
        drawCourt();
        if (!shot) {
            const { vx, vy } = velocity();
            for (let t = .10; t <= .9; t += .10) {
                const x = origin.x + vx * t;
                const y = origin.y + vy * t + gravity * t * t / 2;
                if (x > width || y < 0 || y > ground) break;
                context.fillStyle = '#ffc18e' + (t < .5 ? 'd0' : '80');
                context.beginPath();
                context.arc(x, y, t < .4 ? 3 : 2, 0, Math.PI * 2);
                context.fill();
            }
        }
        if (shot && !reducedMotion.matches) {
            context.save();
            for (let i = 0; i < shot.trail.length; i++) {
                const point = shot.trail[i];
                context.globalAlpha = (i + 1) / shot.trail.length * .38;
                context.fillStyle = '#ffc18e';
                context.beginPath();
                context.arc(point.x, point.y, 3 + i / shot.trail.length * 4, 0, Math.PI * 2);
                context.fill();
            }
            if (shot.scored) {
                const progress = Math.min(1, (shot.elapsed - shot.scoredAt) / .65);
                const center = (rim.left + rim.right) / 2;
                context.globalAlpha = 1 - progress;
                for (let i = 0; i < 7; i++) {
                    const angle = Math.PI + i * Math.PI / 6;
                    const inner = 37 + progress * 22;
                    const outer = inner + 16;
                    line(center + Math.cos(angle) * inner, rim.y + Math.sin(angle) * inner,
                        center + Math.cos(angle) * outer, rim.y + Math.sin(angle) * outer, '#ffc18e', 2);
                }
                context.fillStyle = '#ffc18e';
                context.font = '700 28px sans-serif';
                context.textAlign = 'center';
                context.fillText('MADE!', center, rim.y - 62 - progress * 18);
            }
            context.restore();
        }
        drawBall();
    }

    function collideWithRim(x) {
        const dx = ball.x - x;
        const dy = ball.y - rim.y;
        const distance = Math.hypot(dx, dy);
        if (distance === 0 || distance >= radius + 4) return;
        const nx = dx / distance;
        const ny = dy / distance;
        const approach = ball.vx * nx + ball.vy * ny;
        ball.x = x + nx * (radius + 4);
        ball.y = rim.y + ny * (radius + 4);
        if (approach < 0) {
            ball.vx -= 1.68 * approach * nx;
            ball.vy -= 1.68 * approach * ny;
        }
    }

    function finishShot() {
        if (!shot.scored) {
            streak = 0;
            status.textContent = 'Missed. Adjust your angle or power and try again.';
        }
        shot = null;
        ball = { ...origin, vx: 0, vy: 0, spin: 0 };
        updateControls();
    }

    function simulate(delta) {
        const previousX = ball.x;
        const previousY = ball.y;
        ball.vy += gravity * delta;
        ball.x += ball.vx * delta;
        ball.y += ball.vy * delta;
        ball.spin += ball.vx * delta / (radius * 2);
        shot.elapsed += delta;
        shot.trail.push({ x: ball.x, y: ball.y });
        if (shot.trail.length > 20) shot.trail.shift();

        if (ball.y >= 91 - radius && ball.y <= 200 + radius) {
            if (previousX + radius <= boardX && ball.x + radius > boardX) {
                ball.x = boardX - radius;
                ball.vx *= -.68;
            } else if (previousX - radius >= boardX + 12 && ball.x - radius < boardX + 12) {
                ball.x = boardX + 12 + radius;
                ball.vx *= -.68;
            }
        }
        collideWithRim(rim.left);
        collideWithRim(rim.right);

        if (!shot.scored && ball.vy > 0 && previousY < rim.y && ball.y >= rim.y) {
            const crossing = (rim.y - previousY) / (ball.y - previousY);
            const x = previousX + (ball.x - previousX) * crossing;
            if (x > rim.left + radius + 3 && x < rim.right - radius - 3) {
                shot.scored = true;
                shot.scoredAt = shot.elapsed;
                made++;
                streak++;
                status.textContent = 'Made! Nice shot.';
                updateControls();
            }
        }
        if (ball.y + radius >= ground || ball.x < -radius || ball.x > width + radius || shot.elapsed > 5) finishShot();
    }

    function frame(now) {
        animation = 0;
        if (charge) {
            const held = now - charge.started;
            if (held > 130) {
                powerInput.value = Math.round(100 - Math.abs((held - 130) / 10 % 200 - 100));
                powerValue.textContent = powerInput.value + '%';
            }
        }
        if (shot) {
            accumulator += Math.min((now - lastTime) / 1000, .05);
            while (accumulator >= step && shot) {
                simulate(step);
                accumulator -= step;
            }
        }
        lastTime = now;
        draw();
        if (shot || charge) animation = requestAnimationFrame(frame);
    }

    function requestFrame() {
        if (animation) return;
        lastTime = performance.now();
        animation = requestAnimationFrame(frame);
    }

    function shoot() {
        if (shot) return;
        charge = null;
        ball = { ...origin, ...velocity(), spin: 0 };
        shot = { elapsed: 0, scored: false, trail: [] };
        attempts++;
        accumulator = 0;
        status.textContent = 'Shot in the air.';
        updateControls();
        requestFrame();
    }

    function beginCharge() {
        if (charge || shot) return;
        charge = { started: performance.now(), preset: powerInput.value };
        status.textContent = 'Release to shoot.';
        updateControls();
        requestFrame();
    }

    function releaseCharge() {
        if (!charge) return;
        if (performance.now() - charge.started < 130) powerInput.value = charge.preset;
        shoot();
    }

    function cancelCharge() {
        if (!charge) return;
        powerInput.value = charge.preset;
        charge = null;
        status.textContent = 'Ready to shoot.';
        updateControls();
        draw();
    }

    shootButton.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        event.preventDefault();
        shootButton.setPointerCapture(event.pointerId);
        beginCharge();
    });
    shootButton.addEventListener('pointerup', releaseCharge);
    shootButton.addEventListener('pointercancel', cancelCharge);
    shootButton.addEventListener('lostpointercapture', cancelCharge);
    shootButton.addEventListener('contextmenu', event => event.preventDefault());
    shootButton.addEventListener('keydown', event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        if (!event.repeat) beginCharge();
    });
    shootButton.addEventListener('keyup', event => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        releaseCharge();
    });
    shootButton.addEventListener('click', event => {
        if (event.detail === 0 && !shot && !charge) shoot();
    });
    shootButton.addEventListener('blur', cancelCharge);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelCharge();
        lastTime = performance.now();
    });
    for (const input of [angleInput, powerInput]) {
        input.addEventListener('input', () => {
            updateControls();
            draw();
        });
    }

    resetButton.addEventListener('click', () => {
        cancelAnimationFrame(animation);
        animation = 0;
        shot = null;
        charge = null;
        attempts = made = streak = 0;
        ball = { ...origin, vx: 0, vy: 0, spin: 0 };
        angleInput.value = 52;
        powerInput.value = 53;
        status.textContent = 'Ready to shoot.';
        updateControls();
        draw();
    });
    updateControls();
    draw();
}
