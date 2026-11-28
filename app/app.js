// FridayFinds — the deal finder itself: search, filters, sort, detail pages.
// All data lives in deals.js (checked tonight); nothing is fetched at run time.

import { deals, checkedAt } from './deals.js';

const grid = document.getElementById('deal-grid');
const detail = document.getElementById('deal-detail');
const resultLine = document.getElementById('result-line');
const searchInput = document.getElementById('search');
const chipsBox = document.getElementById('category-chips');
const storeFilter = document.getElementById('store-filter');
const discountFilter = document.getElementById('discount-filter');
const sortSelect = document.getElementById('sort-select');

const state = { query: '', category: 'All', store: 'All', minDiscount: 0, sort: 'discount' };

function pctOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

function saved(d) {
  return d.was - d.price;
}

// Honest verdict from the discount alone — never an "all-time low" claim.
function verdict(d) {
  const p = pctOff(d);
  if (p >= 50) return { label: 'Deep cut', cls: 'deep', note: `${p}% off the usual price — the steepest tier tonight.` };
  if (p >= 35) return { label: 'Strong deal', cls: 'strong', note: `${p}% off the usual price — well below a routine sale.` };
  if (p >= 25) return { label: 'Solid deal', cls: 'solid', note: `${p}% off the usual price — a real saving, not a token cut.` };
  return { label: 'Modest sale', cls: 'modest', note: `${p}% off the usual price — a small cut; check the store first.` };
}

function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

function checkLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function cardHtml(d) {
  const v = verdict(d);
  return `<article class="card">
    <div class="card-top"><span class="store-badge">${esc(d.store)}</span><span class="cat-tag">${esc(d.category)}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <div class="prices">
      <span class="price-now">${money(d.price)}</span>
      <span class="price-was">${money(d.was)}</span>
      <span class="off-badge">−${pctOff(d)}%</span>
    </div>
    <p class="verdict ${v.cls}">${v.label} · save ${money(saved(d))}</p>
    <p class="checked">Checked ${checkLabel(d.checked)} · ${esc(d.source)}</p>
    <div class="card-foot">
      <a class="shop-btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      <a class="details-link" href="#/deal/${d.id}">Details</a>
    </div>
  </article>`;
}

function applyFilters(list) {
  const q = state.query.trim().toLowerCase();
  let out = list.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (pctOff(d) < state.minDiscount) return false;
    if (q && !(d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a),
    verdict: (a, b) => pctOff(b) - pctOff(a) || a.price - b.price,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    savings: (a, b) => saved(b) - saved(a),
  }[state.sort];
  return out.sort(by);
}

function renderStats() {
  const stores = new Set(deals.map((d) => d.store)).size;
  const cats = new Set(deals.map((d) => d.category)).size;
  const avg = Math.round(deals.reduce((s, d) => s + pctOff(d), 0) / deals.length);
  document.getElementById('stats').innerHTML =
    `<div class="stat"><b>${deals.length}</b><span>deals checked</span></div>` +
    `<div class="stat"><b>${stores}</b><span>stores</span></div>` +
    `<div class="stat"><b>${cats}</b><span>categories</span></div>` +
    `<div class="stat"><b>${avg}%</b><span>avg discount</span></div>`;
}

function renderChips() {
  const cats = ['All', ...new Set(deals.map((d) => d.category))];
  chipsBox.innerHTML = cats.map((c) =>
    `<button class="chip" data-cat="${esc(c)}" aria-pressed="${c === state.category}">${esc(c)}</button>`).join('');
  chipsBox.querySelectorAll('.chip').forEach((b) =>
    b.addEventListener('click', () => { state.category = b.dataset.cat; renderChips(); renderGrid(); }));
}

function renderStores() {
  const stores = ['All', ...new Set(deals.map((d) => d.store))].sort();
  storeFilter.innerHTML = stores.map((s) =>
    `<option value="${esc(s)}"${s === state.store ? ' selected' : ''}>${esc(s === 'All' ? 'All stores' : s)}</option>`).join('');
}

function renderGrid() {
  const list = applyFilters(deals);
  resultLine.textContent = list.length === deals.length
    ? `${deals.length} deals, checked ${checkLabel(checkedAt)} — sorted by ${sortSelect.options[sortSelect.selectedIndex].text.toLowerCase()}.`
    : `${list.length} of ${deals.length} deals match.`;
  grid.innerHTML = list.length
    ? list.map(cardHtml).join('')
    : `<div class="empty"><p>No deals match that combination.</p><p>Try clearing the search or lowering the discount filter.</p></div>`;
}

// Same product at more than one store — a shopper can compare at a glance.
function sameProduct(d) {
  const key = d.title.replace(/\s*\((PS5|PS4|PC|Xbox|Switch)\)\s*/gi, '').trim().toLowerCase();
  return deals.filter((x) => x.id !== d.id &&
    x.title.replace(/\s*\((PS5|PS4|PC|Xbox|Switch)\)\s*/gi, '').trim().toLowerCase() === key);
}

function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) { detail.hidden = true; grid.hidden = false; return; }
  const v = verdict(d);
  const others = sameProduct(d);
  const rows = [d, ...others].sort((a, b) => a.price - b.price);
  const bestPrice = rows.length ? rows[0].price : 0;
  detail.innerHTML = `
    <a class="back" href="#/">← Back to all deals</a>
    <h2>${esc(d.title)}</h2>
    <div class="prices">
      <span class="price-now">${money(d.price)}</span>
      <span class="price-was">${money(d.was)}</span>
      <span class="off-badge">−${pctOff(d)}%</span>
    </div>
    <p class="verdict ${v.cls}">${v.label} — ${esc(v.note)}</p>
    <dl>
      <dt>Store</dt><dd>${esc(d.store)}</dd>
      <dt>Category</dt><dd>${esc(d.category)}</dd>
      <dt>You save</dt><dd>${money(saved(d))} off the usual price of ${money(d.was)}</dd>
      <dt>Price checked</dt><dd>${checkLabel(d.checked)}</dd>
      <dt>Checked at</dt><dd>${esc(d.source)}</dd>
      <dt>Buy it</dt><dd><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.url)}</a></dd>
    </dl>
    ${others.length ? `<div class="compare"><h3>Same product, other stores</h3>
      <table><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Save</th><th></th></tr></thead><tbody>
      ${rows.map((x) => `<tr${x.price === bestPrice ? ' class="best"' : ''}><td>${esc(x.store)}</td><td><b>${money(x.price)}</b>${x.price === bestPrice ? ' <span class="best-tag">Best price</span>' : ''}</td><td>${money(x.was)}</td><td>−${pctOff(x)}%</td><td>${money(saved(x))}</td><td><a href="${esc(x.url)}" target="_blank" rel="noopener">View ↗</a></td></tr>`).join('')}
      </tbody></table></div>` : ''}
    <p class="checked">Prices move fast on Black Friday — confirm the price at the store before you buy.</p>`;
  detail.hidden = false;
  grid.hidden = true;
  window.scrollTo(0, 0);
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) renderDetail(m[1]);
  else { detail.hidden = true; grid.hidden = false; renderGrid(); }
}

searchInput.addEventListener('input', () => { state.query = searchInput.value; renderGrid(); });
storeFilter.addEventListener('change', () => { state.store = storeFilter.value; renderGrid(); });
discountFilter.addEventListener('change', () => { state.minDiscount = Number(discountFilter.value); renderGrid(); });
sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; renderGrid(); });
window.addEventListener('hashchange', route);

renderStats();
renderChips();
renderStores();
route();
