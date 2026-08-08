document.addEventListener('DOMContentLoaded', () => {
    const itinerary = {
        date: '',
        time: '',
        location: '',
        foods: [],
        drink: '',
        additional: '',
        id: ''
    };

    const steps = [
        document.getElementById('step0'),
        document.getElementById('step1'),
        document.getElementById('step2'),
        document.getElementById('step3'),
        document.getElementById('step4'),
        document.getElementById('step5'),
        document.getElementById('step6'),
        document.getElementById('step7')
    ];

    const noBtn = document.getElementById('noBtn');
    const yesBtn = document.getElementById('yesBtn');
    let evadeCount = 0;

    const triggerEvasion = (e) => {
        e.preventDefault();
        evadeCount++;
        const xOffset = (Math.random() - 0.5) * 160;
        const yOffset = (Math.random() - 0.5) * 80;
        noBtn.style.transform = `translate(${xOffset}px, ${yOffset}px)`;

        if (evadeCount === 3) noBtn.textContent = "Are you sure?";
        else if (evadeCount === 5) noBtn.textContent = "Think again!";
        else if (evadeCount >= 6) {
            noBtn.style.opacity = '0';
            noBtn.style.pointerEvents = 'none';
        }
    };

    noBtn.addEventListener('mouseover', triggerEvasion);
    noBtn.addEventListener('click', triggerEvasion);
    noBtn.addEventListener('touchstart', triggerEvasion);

    function goToStep(stepIndex) {
        steps.forEach((step, idx) => {
            if (idx === stepIndex) {
                step.classList.remove('hidden-step');
                step.classList.add('active-step');
            } else {
                step.classList.remove('active-step');
                step.classList.add('hidden-step');
            }
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    yesBtn.addEventListener('click', () => {
        goToStep(1);
        startConfetti();
    });

    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetStepId = btn.getAttribute('data-target');
            const targetIndex = steps.findIndex(s => s.id === targetStepId);
            if (targetIndex !== -1) goToStep(targetIndex);
        });
    });

    const dateInput = document.getElementById('dateInput');
    const next1 = document.getElementById('next1');

    const todayStr = new Date().toISOString().split('T')[0];
    dateInput.min = todayStr;

    dateInput.addEventListener('input', () => {
        if (dateInput.value) {
            itinerary.date = dateInput.value;
            next1.removeAttribute('disabled');
        } else {
            next1.setAttribute('disabled', 'true');
        }
    });

    next1.addEventListener('click', () => goToStep(2));

    const timeInput = document.getElementById('timeInput');
    const next2 = document.getElementById('next2');

    next2.addEventListener('click', () => {
        let val = timeInput.value || "12:00";
        if (val < "08:00") val = "08:00";
        if (val > "17:00") val = "17:00";
        
        itinerary.time = formatTime12Hour(val);
        goToStep(3);
    });

    function formatTime12Hour(time24) {
        const [hourStr, minuteStr] = time24.split(':');
        let hour = parseInt(hourStr, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        hour = hour % 12;
        hour = hour ? hour : 12;
        return `${hour}:${minuteStr} ${ampm}`;
    }

    const locationGrid = document.getElementById('locationGrid');
    const next3 = document.getElementById('next3');

    locationGrid.addEventListener('click', (e) => {
        const chip = e.target.closest('.option-chip');
        if (!chip) return;

        locationGrid.querySelectorAll('.option-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        itinerary.location = chip.getAttribute('data-value');
        next3.removeAttribute('disabled');
    });

    next3.addEventListener('click', () => goToStep(4));

    const foodGrid = document.getElementById('foodGrid');
    const next4 = document.getElementById('next4');

    foodGrid.addEventListener('click', (e) => {
        const chip = e.target.closest('.option-chip');
        if (!chip) return;

        chip.classList.toggle('selected');
        
        const selectedChips = foodGrid.querySelectorAll('.option-chip.selected');
        itinerary.foods = Array.from(selectedChips).map(c => c.getAttribute('data-value'));

        if (itinerary.foods.length > 0) {
            next4.removeAttribute('disabled');
        } else {
            next4.setAttribute('disabled', 'true');
        }
    });

    next4.addEventListener('click', () => goToStep(5));

    const drinkGrid = document.getElementById('drinkGrid');
    const next5 = document.getElementById('next5');

    drinkGrid.addEventListener('click', (e) => {
        const chip = e.target.closest('.option-chip');
        if (!chip) return;

        drinkGrid.querySelectorAll('.option-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        itinerary.drink = chip.getAttribute('data-value');
        next5.removeAttribute('disabled');
    });

    next5.addEventListener('click', () => goToStep(6));

    const additionalInput = document.getElementById('additionalInput');
    const submitBtn = document.getElementById('submitBtn');

    submitBtn.addEventListener('click', () => {
        itinerary.additional = additionalInput.value.trim();
        itinerary.id = Math.floor(100000 + Math.random() * 900000);
        itinerary.timestamp = new Date().toISOString();

        const existing = JSON.parse(localStorage.getItem('date_itineraries') || '[]');
        existing.push(itinerary);
        localStorage.setItem('date_itineraries', JSON.stringify(existing));

        buildReceipt();
        goToStep(7);
    });

    function buildReceipt() {
        document.getElementById('receiptId').textContent = `ID: #${itinerary.id}`;

        const receiptList = document.getElementById('receiptList');
        let htmlContent = `
            <li><span class="label">Date:</span> <span class="value">${itinerary.date}</span></li>
            <li><span class="label">Time:</span> <span class="value">${itinerary.time}</span></li>
            <li><span class="label">Place:</span> <span class="value">${itinerary.location}</span></li>
            <li><span class="label">Foods:</span> <span class="value">${itinerary.foods.join(', ')}</span></li>
            <li><span class="label">Drinks:</span> <span class="value">${itinerary.drink}</span></li>
        `;

        if (itinerary.additional) {
            htmlContent += `<li><span class="label">Notes:</span> <span class="value">${itinerary.additional}</span></li>`;
        }

        receiptList.innerHTML = htmlContent;
    }

    const downloadBtn = document.getElementById('downloadBtn');
    const restartBtn = document.getElementById('restartBtn');

    downloadBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = 800;
        canvas.height = 1000;

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨ DATE ITINERARY ✨', canvas.width / 2, 80);

        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillStyle = '#64748b';
        ctx.fillText(`ID: #${itinerary.id}`, canvas.width / 2, 120);

        // Dashed Divider Line
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(60, 160);
        ctx.lineTo(canvas.width - 60, 160);
        ctx.stroke();
        ctx.setLineDash([]);

        const items = [
            { label: 'Date:', value: itinerary.date },
            { label: 'Time:', value: itinerary.time },
            { label: 'Place:', value: itinerary.location },
            { label: 'Foods:', value: itinerary.foods.join(', ') },
            { label: 'Drinks:', value: itinerary.drink }
        ];

        if (itinerary.additional) {
            items.push({ label: 'Notes:', value: itinerary.additional });
        }

        let startY = 220;
        items.forEach(item => {
            ctx.font = '600 20px "JetBrains Mono", monospace';
            ctx.fillStyle = '#64748b';
            ctx.textAlign = 'left';
            ctx.fillText(item.label, 80, startY);

            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'right';

            const maxWidth = 440;
            const words = item.value.split(' ');
            let line = '';
            let currentY = startY;

            for (let i = 0; i < words.length; i++) {
                let testLine = line + words[i] + ' ';
                let metrics = ctx.measureText(testLine);
                if (metrics.width > maxWidth && i > 0) {
                    ctx.fillText(line, canvas.width - 80, currentY);
                    line = words[i] + ' ';
                    currentY += 30;
                } else {
                    line = testLine;
                }
            }
            ctx.fillText(line, canvas.width - 80, currentY);
            startY = currentY + 50;
        });

        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(60, startY + 10);
        ctx.lineTo(canvas.width - 60, startY + 10);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#10b981';
        ctx.textAlign = 'center';
        ctx.fillText('Status: Confirmed & Locked 🔒', canvas.width / 2, startY + 70);

        canvas.toBlob(blob => {
            const fileName = `date-itinerary-${itinerary.id}.png`;
            const file = new File([blob], fileName, { type: 'image/png' });

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                navigator.share({
                    title: 'Date Itinerary Voucher',
                    text: 'Here is our confirmed date itinerary!',
                    files: [file]
                }).catch(() => {
                    triggerFallbackDownload(canvas.toDataURL('image/png'), fileName);
                });
            } else {
                triggerFallbackDownload(canvas.toDataURL('image/png'), fileName);
            }
        }, 'image/png');
    });

    function triggerFallbackDownload(dataUrl, fileName) {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    restartBtn.addEventListener('click', () => {
        itinerary.date = '';
        itinerary.time = '';
        itinerary.location = '';
        itinerary.foods = [];
        itinerary.drink = '';
        itinerary.additional = '';
        itinerary.id = '';

        dateInput.value = '';
        timeInput.value = '12:00';
        additionalInput.value = '';
        
        next1.setAttribute('disabled', 'true');
        next3.setAttribute('disabled', 'true');
        next4.setAttribute('disabled', 'true');
        next5.setAttribute('disabled', 'true');

        document.querySelectorAll('.option-chip').forEach(c => c.classList.remove('selected'));
        
        evadeCount = 0;
        noBtn.style.transform = 'translate(0px, 0px)';
        noBtn.style.opacity = '1';
        noBtn.style.pointerEvents = 'auto';
        noBtn.textContent = "No thanks";

        stopConfetti();
        goToStep(0);
    });

    let confettiCanvas = document.getElementById('confettiCanvas');
    let ctx = confettiCanvas.getContext('2d');
    let animationFrameId = null;
    let particles = [];

    function resizeCanvas() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function createParticle() {
        return {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            size: Math.random() * 8 + 4,
            color: ['#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][Math.floor(Math.random() * 5)],
            vx: (Math.random() - 0.5) * 14,
            vy: (Math.random() - 0.7) * 14 - 4,
            gravity: 0.35,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10
        };
    }

    function startConfetti() {
        particles = [];
        for (let i = 0; i < 120; i++) particles.push(createParticle());
        if (!animationFrameId) loop();
    }

    function stopConfetti() {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }

    function loop() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        particles.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rotation += p.rotationSpeed;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();

            if (p.y > window.innerHeight + 20) particles.splice(index, 1);
        });

        if (particles.length > 0) animationFrameId = requestAnimationFrame(loop);
        else animationFrameId = null;
    }
});