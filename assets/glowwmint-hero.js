(function () {
  document.documentElement.classList.add('gm-js');

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function initHeroVideo(stage) {
    if (!stage) return;
    var webm = stage.dataset.webm;
    var hevc = stage.dataset.hevc;
    var webmHd = stage.dataset.webmHd || webm;
    var hevcHd = stage.dataset.hevcHd || hevc;
    if (window.matchMedia('(min-width: 900px)').matches) {
      webm = webmHd;
      hevc = hevcHd;
    }
    if (prefersReducedMotion() || (navigator.connection && navigator.connection.saveData)) return;

    var ua = navigator.userAgent;
    var testVideo = document.createElement('video');
    var isSafari = /AppleWebKit/.test(ua) && !/(Chrome|Chromium|Edg|OPR|Android)\//.test(ua);
    var src = isSafari
      ? (testVideo.canPlayType('video/mp4; codecs="hvc1"') ? hevc : null)
      : (testVideo.canPlayType('video/webm; codecs="vp9"') ? webm : null);
    if (!src) return;

    var mount = function () {
      var video = document.createElement('video');
      Object.assign(video, {
        muted: true,
        loop: true,
        playsInline: true,
        autoplay: true,
        preload: 'auto',
        disablePictureInPicture: true
      });
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      video.width = 640;
      video.height = 800;
      video.className = 'gm-hero__video';
      video.src = src;
      video.addEventListener('playing', function () {
        stage.classList.add('is-playing');
      }, { once: true });

      var poster = stage.querySelector('.gm-hero__poster');
      if (poster) poster.after(video);

      var visible = true;
      var syncPlay = function () {
        if (visible && !document.hidden) {
          video.play().catch(function () {});
        } else {
          video.pause();
        }
      };

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          syncPlay();
        }).observe(stage);
      }
      document.addEventListener('visibilitychange', syncPlay);
    };

    var schedule = function () {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(mount, { timeout: 1500 });
      } else {
        setTimeout(mount, 300);
      }
    };

    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true });
    }
  }

  function initHeroParallax(hero) {
    if (!hero || prefersReducedMotion()) return;
    var em = hero.querySelector('.gm-hero__em');
    if (!em) return;
    var rafId = 0;
    var prev = '';
    var update = function () {
      rafId = 0;
      var y = (Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight))) * -24).toFixed(1);
      if (y !== prev) {
        prev = y;
        em.style.setProperty('--py', y + 'px');
      }
    };
    window.addEventListener('scroll', function () {
      if (!rafId) rafId = requestAnimationFrame(update);
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.gm-hero').forEach(function (hero) {
      initHeroVideo(hero.querySelector('[data-hero-stage]'));
      initHeroParallax(hero);
    });
  });
})();
