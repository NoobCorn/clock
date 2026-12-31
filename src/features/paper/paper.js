// The research paper panel. Its text is in index.html.

const paperOverlay = document.getElementById('paperOverlay');
const paperBackdrop = document.getElementById('paperBackdrop');
const paperCloseBtn = document.getElementById('paperCloseBtn');
const paperScroll = document.getElementById('paperScroll');
const paperProgressBar = document.getElementById('paperProgressBar');

let paperSectionObserver = null;

export function setupPaper() {
  paperCloseBtn.addEventListener('click', closePaper);
  paperBackdrop.addEventListener('click', closePaper);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && paperOverlay.classList.contains('open')) {
      closePaper();
    }
  });

  paperScroll.addEventListener('scroll', updatePaperProgress, { passive: true });

  // Sections fade in when they are scrolled into view.
  if ('IntersectionObserver' in window) {
    paperSectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('paper-visible');
            paperSectionObserver.unobserve(entry.target);
          }
        });
      },
      { root: paperScroll, threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    );
  }
}

export function openPaper() {
  paperOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  paperScroll.scrollTop = 0;
  updatePaperProgress();

  const sections = paperScroll.querySelectorAll('.paper-section');
  sections.forEach((section) => {
    section.classList.remove('paper-visible');
    if (paperSectionObserver) {
      paperSectionObserver.observe(section);
    } else {
      section.classList.add('paper-visible');
    }
  });
}

function closePaper() {
  paperOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function updatePaperProgress() {
  const scrollable = paperScroll.scrollHeight - paperScroll.clientHeight;
  const pct = scrollable > 0 ? (paperScroll.scrollTop / scrollable) * 100 : 0;
  paperProgressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
}
