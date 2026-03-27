// ===========================
// XINWEIDA Language Switcher
// ===========================

(function () {
  const STORAGE_KEY = 'xinweida_lang';
  const DEFAULT_LANG = 'en';

  // Detect current language
  function getCurrentLang() {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
  }

  // Apply translations to the page
  function applyLang(lang) {
    const t = XINWEIDA_I18N[lang];
    if (!t) return;

    // Text content
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (t[key] !== undefined) el.innerHTML = t[key];
    });

    // Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (t[key] !== undefined) el.placeholder = t[key];
    });

    // Update html lang attribute
    document.documentElement.lang = lang;

    // Save preference
    localStorage.setItem(STORAGE_KEY, lang);
  }

  // Build the switcher HTML and inject into header
  function buildSwitcher() {
    const lang = getCurrentLang();
    const meta = LANG_META[lang];

    const wrapper = document.createElement('div');
    wrapper.className = 'lang-switcher';
    wrapper.innerHTML = `
      <button class="lang-current" aria-haspopup="listbox" aria-expanded="false">
        <span class="lang-flag">${meta.flag}</span>
        <span class="lang-label">${meta.label}</span>
        <svg class="lang-arrow" viewBox="0 0 10 6" width="10" height="6">
          <path d="M0 0l5 6 5-6z" fill="currentColor"/>
        </svg>
      </button>
      <ul class="lang-dropdown" role="listbox">
        ${Object.entries(LANG_META).map(([code, m]) => `
          <li role="option" data-lang="${code}" class="${code === lang ? 'active' : ''}">
            <span class="lang-flag">${m.flag}</span>
            <span>${m.label}</span>
          </li>
        `).join('')}
      </ul>
    `;

    // Toggle dropdown
    const btn = wrapper.querySelector('.lang-current');
    const dropdown = wrapper.querySelector('.lang-dropdown');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrapper.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen);
    });

    // Select language
    dropdown.querySelectorAll('li').forEach(li => {
      li.addEventListener('click', () => {
        const selected = li.getAttribute('data-lang');
        // Update active state
        dropdown.querySelectorAll('li').forEach(x => x.classList.remove('active'));
        li.classList.add('active');
        // Update button display
        btn.querySelector('.lang-flag').textContent = LANG_META[selected].flag;
        btn.querySelector('.lang-label').textContent = LANG_META[selected].label;
        // Close dropdown
        wrapper.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        // Apply
        applyLang(selected);
      });
    });

    // Close on outside click
    document.addEventListener('click', () => {
      wrapper.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });

    return wrapper;
  }

  // Init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    // Remove old static lang-switch li if present
    document.querySelectorAll('.lang-switch').forEach(el => el.remove());

    // Insert switcher into header
    const headerInner = document.querySelector('.header-inner');
    if (headerInner) {
      const switcher = buildSwitcher();
      // Insert before mobile menu button
      const mobileBtn = headerInner.querySelector('.mobile-menu-btn');
      if (mobileBtn) {
        headerInner.insertBefore(switcher, mobileBtn);
      } else {
        headerInner.appendChild(switcher);
      }
    }

    // Apply saved language
    applyLang(getCurrentLang());
  });
})();
