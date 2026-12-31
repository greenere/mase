import { labelById, t, tr, onLanguage, switchLanguage } from './locale.js';
import { words } from './words.js';
import { refreshMessages } from './activities.js';

// Capture the page's literal labels once, before any live counters, form
// values or exhibition text exist. Keep the original nodes and their events.
export function setupLanguage() {
  const renderers = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const source = node.data, key = source.trim();
    if (Object.hasOwn(words, key)) renderers.push(() => { node.data = source.replace(key, tr(key)); });
  }
  for (const el of document.querySelectorAll('[aria-label], [title], [alt], [placeholder]')) {
    for (const name of ['aria-label', 'title', 'alt', 'placeholder']) {
      const source = el.getAttribute(name);
      if (source && Object.hasOwn(words, source)) renderers.push(() => el.setAttribute(name, tr(source)));
    }
  }
  for (const button of document.querySelectorAll('.language-toggle')) {
    button.onclick = switchLanguage;
    renderers.push(() => {
      button.lang = t('zh-CN', 'en');
      button.textContent = t('中文', 'EN');
      button.title = t('切换到简体中文', 'Switch to English');
      button.setAttribute('aria-label', button.title);
    });
  }
  const render = () => {
    document.documentElement.lang = t('en', 'zh-CN');
    document.title = labelById('museum_of_ancient_software_engineering');
    for (const update of renderers) update();
  };
  render();
  onLanguage(render);
}

// Activities own their simulation state. Localise only their display strings,
// including new responses, without replacing controls, replaying a move or
// touching visitor input, program output, terminal buffers or guest entries.
export function bindActivity(root) {
  const source = new WeakMap();
  const observer = new MutationObserver(render);
  function render() {
    observer.disconnect();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('pre, code, textarea, .term, .tokens, .duck-log .you, .language-picker, .ticket-line, .guest-entries blockquote, [translate=no]')) continue;
      const original = source.get(node) ?? node.data;
      const key = original.trim();
      if (!key) continue;
      if (node.parentElement.dataset.message==='text') continue;
      const value = original.replace(key, () => tr(key));
      if (node.data !== value) {
        source.set(node, original);
        node.data = value;
      }
    }
    for (const el of root.querySelectorAll('[placeholder], [aria-label], [title]')) {
      if (el.closest('.language-picker, [translate=no]')) continue;
      for (const attr of ['aria-label','placeholder','title']) {
        const node = el.getAttributeNode(attr);
        if (!node) continue;
        const previous = source.get(node);
        const original = previous?.value === node.value ? previous.original : node.value;
        if (el.dataset.message===attr) continue;
        const value = tr(original);
        if (node.value !== value) { source.set(node, { original, value }); node.value = value; }
      }
    }
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
  }
  render();
  const unsubscribe = onLanguage(() => { refreshMessages(root); render(); });
  return () => { observer.disconnect(); unsubscribe(); };
}
