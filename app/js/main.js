// StatVerania router and shell wiring: hash routes render each section's view,
// mount its interactivity, and manage nav state, the methodology modal and the
// last-updated stamp. No framework, no network calls.

import { SECTIONS, homeView, mountHome, populationView, mountPopulation,
  economyView, mountEconomy, laborView, mountLabor, educationView, mountEducation,
  regionsView, mountRegions, regionDetailView, mountRegionDetail,
  explorerView, mountExplorer, aboutView } from './views.js';
import { prefs, clearPrefs } from './util.js';

const app = document.getElementById('app');

const VIEWS = {
  home: { view: homeView, mount: mountHome },
  population: { view: populationView, mount: mountPopulation },
  economy: { view: economyView, mount: mountEconomy },
  labor: { view: laborView, mount: mountLabor },
  education: { view: educationView, mount: mountEducation },
  regions: { view: regionsView, mount: mountRegions },
  explorer: { view: explorerView, mount: mountExplorer },
  about: { view: aboutView, mount: () => {} },
};

function render() {
  const hash = location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/');
  const page = parts[0] || 'home';
  app.classList.remove('fade-in');
  void app.offsetWidth; // restart the fade animation
  if (page === 'region') {
    app.innerHTML = regionDetailView(parts[1]);
    mountRegionDetail();
  } else if (VIEWS[page]) {
    app.innerHTML = VIEWS[page].view();
    VIEWS[page].mount();
  } else {
    app.innerHTML = `<section class="panel"><h1>Page not found</h1>
      <p class="panel-sub">That section does not exist. <a href="#/">Return to the overview →</a></p></section>`;
  }
  app.classList.add('fade-in');
  // nav state
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === page);
    a.setAttribute('aria-current', a.dataset.nav === page ? 'page' : 'false');
  });
  window.scrollTo(0, 0);
  // keep the hash route discoverable
  document.title = `StatVerania — ${SECTIONS.find(s => s.id === page)?.label ?? 'Statistics'}`;
}

function wire() {
  window.addEventListener('hashchange', render);
  // methodology modal
  const dlg = document.getElementById('method-modal');
  document.getElementById('method-open').addEventListener('click', () => dlg.showModal());
  document.getElementById('method-close').addEventListener('click', () => dlg.close());
  document.getElementById('prefs-clear').addEventListener('click', () => {
    clearPrefs();
    const el = document.getElementById('prefs-clear');
    el.textContent = 'Preferences cleared';
    setTimeout(() => { el.textContent = 'Clear saved preferences'; }, 2000);
  });
  document.getElementById('year-stamp').textContent = String(new Date().getFullYear());
  const saved = prefs();
  const stamp = document.getElementById('last-updated');
  if (saved.seen) stamp.textContent += ' · welcome back';
  prefs({ seen: true });
  render();
}

wire();
