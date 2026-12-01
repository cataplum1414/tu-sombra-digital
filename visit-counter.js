// Paste the deployed Worker's /visit URL here. No browser identifier is sent.
const VISIT_COUNTER_ENDPOINT = '';

const visitCounter = document.querySelector('#visit-counter');
const visitCount = document.querySelector('#visit-count');

function formatVisitCount(visits) {
  const locale = document.documentElement.lang === 'en' ? 'en-GB' : 'es-ES';
  return new Intl.NumberFormat(locale).format(visits);
}

if (VISIT_COUNTER_ENDPOINT && visitCounter && visitCount) {
  window.addEventListener('site-languagechange', () => {
    const visits = Number(visitCounter.dataset.visits);
    if (Number.isSafeInteger(visits) && visits >= 1) {
      visitCount.textContent = formatVisitCount(visits);
    }
  });

  fetch(VISIT_COUNTER_ENDPOINT, {
    method: 'POST',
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
      visitCounter.dataset.visits = String(visits);
      visitCount.textContent = formatVisitCount(visits);
      visitCounter.hidden = false;
    })
    .catch(() => {
      // Keep the story usable if the independent counter is offline.
    });
}
