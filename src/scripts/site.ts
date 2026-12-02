/* F9XR Team client behaviour. Re-initialised on astro:page-load, cleaned on astro:before-swap. */

type ConsentState = 'accepted' | 'denied' | null;

const CONSENT_COOKIE = 'f9xr_consent';
const hoverCapable = () => window.matchMedia('(hover: hover)').matches;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function $(selector: string, root: ParentNode = document): HTMLElement | null {
  return root.querySelector(selector) as HTMLElement | null;
}

function $all<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function track(name: string, params: Record<string, unknown> = {}): void {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    try {
      w.gtag('event', name, params);
    } catch {
      /* analytics must never break the page */
    }
  }
}

function readConsent(): ConsentState {
  try {
    const value = localStorage.getItem(CONSENT_COOKIE);
    return value === 'accepted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

function writeConsent(value: 'accepted' | 'denied'): void {
  try {
    localStorage.setItem(CONSENT_COOKIE, value);
  } catch {
    /* storage may be blocked */
  }
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('consent', 'update', {
      analytics_storage: value === 'accepted' ? 'granted' : 'denied',
    });
  }
}

/* ---------- Dropdowns ---------- */

function closeAllDropdowns(except?: Element): void {
  $all('[data-dropdown]').forEach((group) => {
    if (group === except) return;
    const trigger = $('[data-dropdown-trigger]', group);
    const panel = $('[data-dropdown-panel]', group);
    if (!panel || !trigger) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    group.removeAttribute('data-open');
  });
}

function isOpen(group: Element): boolean {
  const panel = $('[data-dropdown-panel]', group);
  return Boolean(panel && !panel.hidden);
}

function setOpen(group: Element, open: boolean): void {
  const trigger = $('[data-dropdown-trigger]', group);
  const panel = $('[data-dropdown-panel]', group);
  if (!panel || !trigger) return;
  if (open) closeAllDropdowns(group);
  panel.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  group.toggleAttribute('data-open', open);
}

function initDropdowns(): void {
  $all('[data-dropdown]').forEach((group) => {
    if (group.dataset.bound === 'true') return;
    group.dataset.bound = 'true';
    const trigger = $('[data-dropdown-trigger]', group);
    if (!trigger) return;
    let hoverTimer = 0;

    trigger.addEventListener('click', () => {
      const willOpen = !isOpen(group);
      setOpen(group, willOpen);
      if (willOpen) track('dropdown_open', { menu: trigger.textContent?.trim() });
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen(group)) {
        setOpen(group, false);
        trigger.focus();
      }
    });

    group.addEventListener('pointerenter', () => {
      if (!hoverCapable()) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => setOpen(group, true), 150);
    });

    group.addEventListener('pointerleave', () => {
      if (!hoverCapable()) return;
      window.clearTimeout(hoverTimer);
      window.setTimeout(() => {
        if (!group.contains(document.activeElement)) setOpen(group, false);
      }, 120);
    });

    group.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen(group)) {
        setOpen(group, false);
        trigger.focus();
      }
    });

    group.addEventListener('focusout', () => {
      window.setTimeout(() => {
        if (!group.contains(document.activeElement)) setOpen(group, false);
      }, 0);
    });
  });
}

function updateActiveNav(): void {
  const path = window.location.pathname;
  $all<HTMLAnchorElement>('.primary-nav a.nav-link').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    const active = href === '/' ? path === '/' : path === href;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $all('.nav-trigger').forEach((trigger) => {
    const section = trigger.getAttribute('data-section');
    if (!section) return;
    trigger.classList.toggle('is-active', path.startsWith(section));
  });
  $all<HTMLAnchorElement>('.mobile-menu a').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    const active = href === '/' ? path === '/' : path === href;
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

/* ---------- Mobile menu ---------- */

function trapFocus(container: HTMLElement, event: KeyboardEvent): void {
  const focusable = $all<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
    container,
  ).filter((el) => el.offsetParent !== null);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function setMobileMenu(open: boolean): void {
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  if (!toggle || !menu) return;
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) {
    const first = $('a, button, summary', menu);
    first?.focus();
  }
}

function initMobileMenu(): void {
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  if (!toggle || !menu || toggle.dataset.bound === 'true') return;
  toggle.dataset.bound = 'true';

  toggle.addEventListener('click', () => {
    setMobileMenu(menu.hidden);
  });

  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMobileMenu(false);
      toggle.focus();
    }
    if (event.key === 'Tab') trapFocus(menu, event);
  });

  menu.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target.closest('a')) setMobileMenu(false);
  });
}

/* ---------- Footer reveal ---------- */

function measureFooter(): void {
  const footer = $('[data-footer]');
  const root = document.documentElement;
  if (!footer) return;
  const height = footer.offsetHeight;
  const viewport = window.innerHeight;
  const disabled = reduceMotion() || height > viewport * 0.7 || viewport < 640;
  root.style.setProperty('--footer-h', disabled ? '0px' : `${height}px`);
  root.dataset.footerReveal = disabled ? 'off' : 'on';
}

function initFooter(): void {
  measureFooter();
  const footer = $('[data-footer]');
  if (!footer) return;
  if (footer.dataset.observed !== 'true') {
    footer.dataset.observed = 'true';
    const observer = new ResizeObserver(() => measureFooter());
    observer.observe(footer);
  }
}

/* ---------- Cookie consent ---------- */

function initCookieNotice(): void {
  const notice = $('[data-cookie-notice]');
  if (!notice) return;
  notice.hidden = readConsent() !== null;
}

/* ---------- Forms ---------- */

function setStatus(status: HTMLElement | null, message: string, state?: 'error'): void {
  if (!status) return;
  status.textContent = message;
  status.hidden = message.length === 0;
  if (state) status.dataset.state = state;
  else delete status.dataset.state;
}

function setPending(button: HTMLButtonElement | null, pending: boolean, label?: string): void {
  if (!button) return;
  button.disabled = pending;
  if (pending) {
    button.textContent = 'SENDING…';
  } else if (label) {
    button.textContent = label;
  }
}

function redirectToThanks(kind: string): void {
  window.location.assign(`/thanks/?type=${encodeURIComponent(kind)}`);
}

function serialise(form: FormData): string[] {
  const lines: string[] = [];
  form.forEach((value, key) => {
    if (typeof value !== 'string') return;
    if (!value.trim()) return;
    if (['access_key', 'redirect', 'subject', 'from_name', 'botcheck', 'consent'].includes(key)) return;
    const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    lines.push(`${label}: ${value}`);
  });
  return lines;
}

function initForms(): void {
  $all<HTMLFormElement>('form[data-form]').forEach((form) => {
    if (form.dataset.bound === 'true') return;
    form.dataset.bound = 'true';
    const status = $('[data-form-status]', form);
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const label = submit?.dataset.submitLabel;
    const kind = form.dataset.form ?? 'contact';
    let started = false;

    form.addEventListener('input', () => {
      if (started) return;
      started = true;
      if (kind === 'guest') track('guest_form_start');
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const bot = form.querySelector<HTMLInputElement>('input[name="botcheck"]');
      if (bot && bot.value.trim() !== '') return;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const consent = form.querySelector<HTMLInputElement>('input[name="consent"]');
      if (consent && !consent.checked) {
        setStatus(status, 'Please accept the privacy consent to continue.', 'error');
        consent.focus();
        return;
      }

      const data = new FormData(form);
      data.delete('consent');
      const key = form.dataset.key ?? '';

      if (kind === 'guest') track('guest_form_submit');
      if (kind === 'contribute') track('contribute_submit');

      setPending(submit, true);
      setStatus(status, '');

      if (key) {
        try {
          const response = await fetch(form.dataset.endpoint ?? '', {
            method: 'POST',
            body: data,
            headers: { Accept: 'application/json' },
          });
          const payload = (await response.json().catch(() => ({}))) as { success?: boolean };
          if (response.ok && payload.success !== false) {
            redirectToThanks(kind);
            return;
          }
          setPending(submit, false, label);
          setStatus(status, 'The form was not accepted. Please try again or email us directly.', 'error');
        } catch {
          setPending(submit, false, label);
          setStatus(
            status,
            `We could not reach the form service. Email ${form.dataset.email ?? 'us'} instead.`,
            'error',
          );
        }
        return;
      }

      const subject = form.dataset.subject ?? 'Website enquiry';
      const body = serialise(data).join('\n');
      const mailto = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      setPending(submit, false, label);
      setStatus(status, `Opening your email client. If nothing opens, email ${form.dataset.email}.`);
    });
  });
}

/* ---------- Turnstile ---------- */

function renderTurnstile(containers: HTMLElement[]): void {
  const turnstile = (window as unknown as { turnstile?: { render: (el: HTMLElement, opts: unknown) => void } })
    .turnstile;
  if (!turnstile) return;
  containers.forEach((container) => {
    if (container.dataset.rendered === 'true') return;
    container.dataset.rendered = 'true';
    turnstile.render(container, {
      sitekey: container.dataset.sitekey,
      theme: 'dark',
    });
  });
}

function initTurnstile(): void {
  const containers = $all('[data-turnstile]');
  if (containers.length === 0) return;
  const w = window as unknown as { turnstile?: unknown };
  if (w.turnstile) {
    renderTurnstile(containers);
    return;
  }
  if (!$('[data-turnstile-script]')) {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstileScript = 'true';
    script.addEventListener('load', () => renderTurnstile($all('[data-turnstile]')));
    document.head.appendChild(script);
  }
}

/* ---------- Project filters ---------- */

function initFilters(): void {
  $all('[data-filter-bar]').forEach((bar) => {
    if (bar.dataset.bound === 'true') return;
    bar.dataset.bound = 'true';
    const targetSelector = bar.dataset.target;
    const items = targetSelector ? $all(targetSelector) : $all('[data-filter-item]');
    const buttons = $all<HTMLButtonElement>('button[data-filter]', bar);
    const empty = $('[data-filter-empty]');
    const state = { type: 'all', status: 'all' };

    const apply = () => {
      let visible = 0;
      items.forEach((item) => {
        const matchesType = state.type === 'all' || item.dataset.type === state.type;
        const matchesStatus = state.status === 'all' || item.dataset.status === state.status;
        const show = matchesType && matchesStatus;
        item.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible > 0;
      buttons.forEach((button) => {
        const group = button.dataset.filterGroup;
        const value = button.dataset.filter ?? 'all';
        const pressed = group === 'type' ? state.type === value : state.status === value;
        button.setAttribute('aria-pressed', String(pressed));
      });
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        if (button.dataset.filterGroup === 'type') state.type = button.dataset.filter ?? 'all';
        else state.status = button.dataset.filter ?? 'all';
        apply();
      });
    });

    apply();
  });
}

/* ---------- Network niche selector ---------- */

function initNicheSelector(): void {
  const select = document.querySelector<HTMLSelectElement>('[data-niche-select]');
  if (!select || select.dataset.bound === 'true') return;
  select.dataset.bound = 'true';
  const cards = $all('[data-filter-item]');
  const result = $('[data-niche-result]');
  const empty = $('[data-niche-empty]');

  const apply = () => {
    const query = select.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const haystack = (card.textContent ?? '').toLowerCase();
      const show = query === '' || query === 'all' || haystack.includes(query);
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (result) {
      result.textContent =
        query === '' || query === 'all'
          ? `Showing all ${visible} network sites.`
          : `${visible} site${visible === 1 ? '' : 's'} matched. Select one to read its guest-post page.`;
    }
    if (empty) empty.hidden = visible > 0;
  };

  select.addEventListener('change', apply);
  apply();
}

/* ---------- Wire-up ---------- */

let firstLoad = true;

function init(): void {
  initDropdowns();
  initMobileMenu();
  initFooter();
  initCookieNotice();
  initForms();
  initTurnstile();
  initFilters();
  initNicheSelector();
  updateActiveNav();
}

function cleanup(): void {
  closeAllDropdowns();
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  if (menu && !menu.hidden) {
    menu.hidden = true;
    toggle?.setAttribute('aria-expanded', 'false');
  }
  document.documentElement.style.overflow = '';
}

document.addEventListener('astro:before-swap', cleanup);
document.addEventListener('astro:page-load', () => {
  init();
  if (firstLoad) {
    firstLoad = false;
    return;
  }
  const heading = document.querySelector<HTMLElement>('main h1');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
});

/* Global listeners that must survive navigation. */
document.addEventListener('pointerdown', (event) => {
  const target = event.target as Node;
  $all('[data-dropdown]').forEach((group) => {
    if (!group.contains(target)) {
      const panel = $('[data-dropdown-panel]', group);
      if (panel && !panel.hidden) setOpen(group, false);
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeAllDropdowns();
});

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const consentButton = target.closest<HTMLElement>('[data-consent]');
  if (consentButton) {
    const value = consentButton.dataset.consent === 'accepted' ? 'accepted' : 'denied';
    writeConsent(value);
    const notice = $('[data-cookie-notice]');
    if (notice) notice.hidden = true;
    return;
  }

  const control = target.closest<HTMLElement>('a, button');
  if (!control) return;

  const href = control.getAttribute('href') ?? '';
  if (control.closest('.project-card')) {
    track('screenshot_click', { label: control.textContent?.trim() });
  } else if (control.closest('.network-card') || href.startsWith('/network/')) {
    track('network_site_click', { label: control.textContent?.trim() });
  }
  if (control.classList.contains('btn-primary') || control.classList.contains('btn-secondary')) {
    track('cta_click', { label: control.textContent?.trim() });
  }
});

window.addEventListener('resize', () => measureFooter(), { passive: true });
