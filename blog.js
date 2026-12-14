// Apply the saved palette before the stylesheet loads.
const root = document.documentElement;
try {
  root.classList.toggle('light', localStorage.getItem('theme') === 'light');
} catch { /* Storage may be disabled. */ }

document.addEventListener('DOMContentLoaded', () => {
  const theme = document.querySelector('#theme');
  theme.hidden = false;
  theme.setAttribute('aria-pressed', root.classList.contains('light'));
  theme.addEventListener('click', () => {
    const light = root.classList.toggle('light');
    theme.setAttribute('aria-pressed', light);
    try {
      localStorage.setItem('theme', light ? 'light' : 'dark');
    } catch { /* Keep the choice for this page. */ }
  });

  const projects = document.querySelector('nav details');
  function closeOutside(event) {
    if (!projects.contains(event.target)) projects.open = false;
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && projects.open) {
      projects.open = false;
      projects.querySelector('summary').focus();
    }
  });

  const filters = document.querySelector('#filters');
  if (!filters) return;

  const search = filters.querySelector('input');
  const select = filters.querySelector('select');
  const results = document.querySelector('#results');
  const normalize = str => str.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const articles = Array.from(document.querySelectorAll('.row'), row => ({
    row, topic: row.querySelector('.meta b').textContent, text: normalize(row.textContent)
  }));
  for (const topic of [...new Set(articles.map(article => article.topic))].sort()) {
    select.add(new Option(topic, topic));
  }

  function filter() {
    const words = normalize(search.value.trim()).split(/\s+/);
    let count = 0;
    for (const { row, topic, text } of articles) {
      row.hidden = (select.value && topic !== select.value) || !words.every(word => text.includes(word));
      if (!row.hidden) count++;
    }
    results.textContent = count === articles.length ? '' : count
      ? count + (count === 1 ? ' article found' : ' articles found')
      : 'No matches. Try a different search or choose All topics.';
  }
  filters.hidden = false;
  filters.addEventListener('input', filter);
  window.addEventListener('pageshow', filter);
});
