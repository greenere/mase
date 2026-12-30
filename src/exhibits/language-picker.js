import { t, onLanguage } from '../i18n/locale.js';

// An inline chooser so the tree stays in view even in a narrow reader.
export function languagePicker(root, entries, choose) {
  root.innerHTML = `<button class="picker-toggle" aria-expanded="false" aria-controls="picker-body">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v10q0 3 3 3h6M6 11h9"/>
      <circle cx="6" cy="4" r="2"/><circle cx="17" cy="11" r="2"/><circle cx="17" cy="18" r="2"/></svg>
    <strong></strong><time></time><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
  </button>
  <div id="picker-body" hidden>
    <input autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list"
           aria-expanded="true" aria-controls="picker-options">
    <div role="listbox" id="picker-options"></div><p class="small" role="status" hidden></p>
  </div>`;
  const button = root.querySelector('button'), body = root.querySelector('#picker-body');
  const input = root.querySelector('input'), list = root.querySelector('[role=listbox]');
  const empty = root.querySelector('p');
  const options = entries.map(([name, year], i) => {
    const row = document.createElement('div');
    row.setAttribute('role', 'option');
    row.id = 'language-' + i;
    row.innerHTML = '<span></span><time></time>';
    row.firstChild.textContent = name;
    row.lastChild.textContent = year;
    row.onclick = () => { choose(name); close(true); };
    list.append(row);
    return row;
  });
  let active, selected;
  function label() {
    const title = t('Programming language', '编程语言');
    button.setAttribute('aria-label', title + ' · ' + entries[selected][0]);
    list.setAttribute('aria-label', title);
    input.placeholder = t('Search by name or year', '按名称或年份查找');
    input.setAttribute('aria-label', input.placeholder);
    empty.textContent = t('No matching languages.', '没有匹配的语言。');
  }
  function set(name) {
    selected = entries.findIndex(row => row[0] === name);
    button.querySelector('strong').textContent = name;
    button.querySelector('time').textContent = entries[selected][1];
    options.forEach((row, i) => row.setAttribute('aria-selected', String(i === selected)));
    label();
  }
  function highlight(row) {
    active?.classList.remove('active');
    active = row;
    if (!row) return input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-activedescendant', row.id);
    row.classList.add('active');
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (top < 0) list.scrollTop += top;
    else if (top + row.offsetHeight > list.clientHeight) list.scrollTop += top + row.offsetHeight - list.clientHeight;
  }
  function filter() {
    const q = input.value.trim().toLowerCase();
    options.forEach((row, i) => row.hidden = !(entries[i][0] + ' ' + entries[i][1]).toLowerCase().includes(q));
    const first = options.find(row => !row.hidden);
    empty.hidden = !!first;
    const exact = entries.findIndex(([name]) => name.toLowerCase() === q);
    highlight(q ? options[exact] || first : options[selected]);
  }
  function close(focus) {
    body.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (focus) button.focus();
  }
  function open() {
    body.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    input.value = '';
    filter();
    input.focus({ preventScroll: true });
    body.scrollIntoView({ block: 'nearest' });
  }
  button.onclick = () => body.hidden ? open() : close(true);
  button.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  };
  input.oninput = filter;
  input.onkeydown = e => {
    if (e.isComposing) { e.stopPropagation(); return; }
    if (e.key === 'Escape') close(true);
    else if (e.key === 'Enter') active?.click();
    else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      const rows = options.filter(row => !row.hidden);
      const i = rows.indexOf(active) + (e.key === 'ArrowUp' ? -1 : 1);
      highlight(e.key === 'Home' ? rows[0] : e.key === 'End' ? rows.at(-1) : rows[i] || active);
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };
  // Keep focus in the search box while a mouse selects a row.
  list.onmousedown = e => e.preventDefault();
  root.onfocusout = e => { if (e.relatedTarget && !root.contains(e.relatedTarget)) close(false); };
  const outside = e => { if (!body.hidden && !root.contains(e.target)) close(false); };
  document.addEventListener('pointerdown', outside);
  const unsubscribe = onLanguage(label);
  return { set, button, dispose() { unsubscribe(); document.removeEventListener('pointerdown', outside); } };
}
