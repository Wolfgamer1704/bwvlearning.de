'use strict';
// Gleicher Speicher-Schlüssel wie auf den Fachseiten
(function () {
  const root = document.documentElement;
  const lesen = () => { try { return JSON.parse(window.localStorage.getItem('theme')); } catch (e) { return null; } };
  const gespeichert = lesen();
  if (gespeichert) root.setAttribute('data-theme', gespeichert);
  document.getElementById('theme').addEventListener('click', () => {
    const dunkel = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const neu = (root.getAttribute('data-theme') || (dunkel ? 'dark' : 'light')) === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', neu);
    try { window.localStorage.setItem('theme', JSON.stringify(neu)); } catch (e) { /* ohne Speicher weiter */ }
  });
})();
