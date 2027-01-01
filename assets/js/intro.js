// Change enabled to false to open the site normally without the video.
const INTRO_CONFIG = {
  enabled: true,
  oncePerBrowser: true,
  videoUrl: 'assets/videos/exam-instructions.mp4'
};

(() => {
  const intro = document.getElementById('examIntro');
  const video = document.getElementById('introVideo');
  const play = document.getElementById('introPlay');
  const sound = document.getElementById('introSound');
  const progress = document.getElementById('introProgress');
  const watchedKey = 'examIntroWatched-v2';
  if (!intro || !video || !INTRO_CONFIG.enabled) return;

  const seen = () => {
    try { return localStorage.getItem(watchedKey) === '1'; }
    catch { return false; }
  };
  const markSeen = () => {
    try { localStorage.setItem(watchedKey, '1'); }
    catch { /* The site still works when browser storage is unavailable. */ }
  };
  if (INTRO_CONFIG.oncePerBrowser && seen()) return;

  let closed = false;
  const enterSite = (completed = false) => {
    if (closed) return;
    closed = true;
    if (completed) markSeen();
    video.pause();
    intro.hidden = true;
    document.body.classList.remove('intro-open');
  };

  intro.hidden = false;
  document.body.classList.add('intro-open');
  video.src = INTRO_CONFIG.videoUrl;
  video.addEventListener('ended', () => enterSite(true));
  video.addEventListener('error', () => enterSite());
  video.addEventListener('timeupdate', () => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      progress.style.width = `${Math.min(100, video.currentTime / video.duration * 100)}%`;
    }
  });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? 'تشغيل الصوت' : 'إيقاف الصوت';
  });
  play.addEventListener('click', () => {
    video.play().then(() => { play.hidden = true; }).catch(() => { play.hidden = false; });
  });
  video.play().catch(() => { play.hidden = false; });
})();
