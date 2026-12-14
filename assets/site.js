'use strict';
// Accessible evolution tabs: arrows, Home/End, and ordinary Tab navigation.
document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const activate = tab => tabs.forEach(t => { const selected = t === tab; t.setAttribute('aria-selected', String(selected)); t.tabIndex = selected ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !selected; });
    tabs.forEach((tab, i) => { tab.addEventListener('click', () => activate(tab)); tab.addEventListener('keydown', e => { let next; if (e.key === 'ArrowRight') next = (i + 1) % tabs.length; if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length; if (e.key === 'Home') next = 0; if (e.key === 'End') next = tabs.length - 1; if (next !== undefined) { e.preventDefault(); activate(tabs[next]); tabs[next].focus(); } }); });
});
// Preserve useful inbound links to the previous single projects page.
if (location.pathname.endsWith('project.html')) { const map = { '#supplyHub': 'supply-hub.html', '#graduate-outcomes': 'graduate-outcomes.html', '#journalDBSM': 'journal-database.html' }; if (map[location.hash]) location.replace(map[location.hash]); }

// Chrome treats local PDF files as separate origins when opening the HTML directly.
if (location.protocol === 'file:' && document.querySelector('a[download][href="Jim_Castellvi_Resume.pdf"]')) {
    const script = document.createElement('script');
    script.src = 'assets/resume-download.js';
    document.head.append(script);
}
