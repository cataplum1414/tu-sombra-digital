// Paste the deployed Worker's /visit URL here. No browser identifier is sent.
const VISIT_COUNTER_ENDPOINT = 'https://tu-sombra-digital-visitas.jeissonosorio10.workers.dev/visit';
const VISIT_SESSION_KEY = 'tsd_visit_counted';

const visitCounter = document.querySelector('#visit-counter');
const visitCount = document.querySelector('#visit-count');

function formatVisitCount(visits) {
  const locale = document.documentElement.lang === 'en' ? 'en-GB' : 'es-ES';
  return new Intl.NumberFormat(locale).format(visits);
}

function wasCountedInTab() {
  try {
    return window.sessionStorage.getItem(VISIT_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markCountedInTab() {
  try {
    window.sessionStorage.setItem(VISIT_SESSION_KEY, '1');
  } catch {
    // Ignore storage restrictions in strict private browsing modes.
  }
}

if (VISIT_COUNTER_ENDPOINT && visitCounter && visitCount) {
  window.addEventListener('site-languagechange', () => {
    const visits = Number(visitCounter.dataset.visits);
    if (Number.isSafeInteger(visits) && visits >= 1) {
      visitCount.textContent = formatVisitCount(visits);
    }
  });

  const counted = wasCountedInTab();
  fetch(VISIT_COUNTER_ENDPOINT, {
    method: counted ? 'GET' : 'POST',
    mode: 'cors',
    cache: 'no-store',
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  })
    .then((response) => {
      if (!response.ok) throw new Error('El contador no está disponible.');
      return response.json();
    })
    .then(({ visits }) => {
      if (!Number.isSafeInteger(visits) || visits < 1) return;
      if (!counted) markCountedInTab();
      visitCounter.dataset.visits = String(visits);
      visitCount.textContent = formatVisitCount(visits);
      visitCounter.hidden = false;
    })
    .catch(() => {
      // Keep the story usable if the independent counter is offline.
    });
}
