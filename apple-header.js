/* 3D apple video in header — same rhythm as the backup:
   the whole rotation plays in ~2 s (SPIN_MS) -> the video stops on its
   last frame -> golden shine on the logo text 1 s -> stay stopped 4 s
   -> restart from the very beginning. Every cycle is identical, so the
   rotation always starts and ends at the same point (even rhythm). */
(function () {
    const logoText = document.querySelector('.logo-text');
    const video = document.querySelector('.apple-video');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const SPIN_MS = 2000;     /* the whole video (full rotation) plays in 2 s, as in the backup */
    const SHINE_MS = 1000;    /* shine sweep on the text while the apple is stopped */
    const PAUSE_MS = 4000;    /* stay stopped before the next rotation */

    function play() {
        if (!video) return;
        try { video.currentTime = 0; } catch (e) {}
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
    }

    function stopHere() {
        if (!video) return;
        try { video.pause(); } catch (e) {}
    }

    if (video) {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.loop = false;             /* we control the restart ourselves */

        /* speed the video up so the full rotation fits into SPIN_MS
           (the backup played the whole sprite — 3 turns — in 2 s) */
        function tune() {
            if (isFinite(video.duration) && video.duration > 0) {
                video.playbackRate = video.duration * 1000 / SPIN_MS;
            }
        }
        if (video.readyState >= 1) tune();
        else video.addEventListener('loadedmetadata', tune, { once: true });

        if (reduced) {
            /* no animation — just a static first frame */
            video.removeAttribute('autoplay');
            stopHere();
            const showFrame = function () {
                try { video.currentTime = 0.05; } catch (e) {}
                stopHere();
            };
            if (video.readyState >= 1) showFrame();
            else video.addEventListener('loadedmetadata', showFrame, { once: true });
            return;
        }

        stopHere();                      /* autoplay in the markup is only a no-JS fallback */

        /* rotation finished (video ended on its last frame) ->
           shine on the letters -> stay stopped -> rotate again */
        video.addEventListener('ended', function () {
            if (logoText) {
                logoText.classList.add('shine');
                setTimeout(function () {
                    logoText.classList.remove('shine');
                    setTimeout(play, PAUSE_MS);
                }, SHINE_MS);
            } else {
                setTimeout(play, PAUSE_MS);
            }
        });

        /* first cycle: start as soon as the metadata (duration) is known */
        if (video.readyState >= 1) play();
        else video.addEventListener('loadedmetadata', play, { once: true });
    }
})();
