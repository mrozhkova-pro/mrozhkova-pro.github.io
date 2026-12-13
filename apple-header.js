/* Логотип: вращение яблока из видео -> золотой блик (1 с) -> пауза 4 с -> повтор.
   Спрайт: генерация/apple-medal.webp — 62 кадра (3 полных оборота), 8 x 8, кадр 110 x 127.
   Весь ролик в листе, поэтому цикл без рывка. */
(function () {
    const canvas = document.querySelector('.apple-canvas');
    if (!canvas) return;
    const logoText = document.querySelector('.logo-text');

    const ctx = canvas.getContext('2d');
    const FRAME_W = 110;    /* размер кадра в спрайте */
    const FRAME_H = 127;
    const COLS = 8;          /* раскладка спрайт-листа: 8 x 8 */
    const COUNT = 62;        /* кадров в листе — весь ролик (3 оборота) */
    const SPIN_MS = 2000;    /* длительность вращения — единственная настройка темпа */
    const SHINE_MS = 1000;   /* золотой блик на тексте */
    const PAUSE_MS = 4000;   /* пауза между циклами */
    const FRAME_MS = SPIN_MS / COUNT;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function drawFrame(i) {
        if (!sheetReady) return;
        const sx = (i % COLS) * FRAME_W;
        const sy = Math.floor(i / COLS) * FRAME_H;
        ctx.clearRect(0, 0, FRAME_W, FRAME_H);
        ctx.drawImage(sheet, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    }

    let sheetReady = false;
    const sheet = new Image();
    sheet.onload = () => {
        sheetReady = true;
        if (reduced) drawFrame(0); /* без анимации — просто статичный кадр */
    };
    sheet.onerror = () => {
        /* WebP не поддержан — берём PNG-версию того же листа */
        if (sheet.src.slice(-5) !== '.webp') return;
        sheet.src = sheet.src.slice(0, -5) + '.png';
    };
    sheet.src = 'генерация/apple-medal.webp';

    if (reduced) return;

    const CYCLE_MS = SPIN_MS + SHINE_MS + PAUSE_MS;
    let start = performance.now();
    let drawn = -1;
    let shining = false;

    function setShine(on) {
        if (!logoText) return;
        logoText.classList.toggle('shine', on);
    }

    function tick(now) {
        const t = now - start;

        if (t >= CYCLE_MS) {          /* цикл закончился — начинаем заново */
            start = now;
            drawn = -1;
            if (shining) {
                shining = false;
                setShine(false);
            }
            requestAnimationFrame(tick);
            return;
        }

        if (t < SPIN_MS) {
            const i = Math.min(COUNT - 1, Math.floor(t / FRAME_MS));
            if (i !== drawn) {
                drawn = i;
                drawFrame(i);
            }
            if (shining) {
                shining = false;
                setShine(false);
            }
        } else if (t < SPIN_MS + SHINE_MS) {
            if (!shining) {
                shining = true;
                if (drawn !== COUNT - 1) {
                    drawn = COUNT - 1;
                    drawFrame(COUNT - 1);
                }
                setShine(true);
            }
        } else if (shining) {
            shining = false;
            setShine(false);
        }

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
})();
