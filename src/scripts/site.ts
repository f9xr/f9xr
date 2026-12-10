/* F9XR Team client behaviour. Re-initialised on astro:page-load, cleaned on astro:before-swap. */

import { navigate } from 'astro:transitions/client';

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
    const gpc =
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    w.gtag('consent', 'update', {
      analytics_storage: value === 'accepted' && !gpc ? 'granted' : 'denied',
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

/**
 * Mirrors the isActive rule in Header.astro exactly. The header persists across
 * ClientRouter navigations, so this runs on every page load and must not
 * disagree with the server-rendered state (a prefix rule, not an exact match).
 */
const navIsActive = (href: string, path: string): boolean =>
  href === '/' ? path === '/' : path === href || path.startsWith(href);

function updateActiveNav(): void {
  const path = window.location.pathname;
  $all<HTMLAnchorElement>('.primary-nav a.nav-link').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    const active = navIsActive(href, path);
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
    const active = navIsActive(href, path);
    link.classList.toggle('is-active', active);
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
    if (['access_key', 'redirect', 'subject', 'from_name', 'botcheck', 'consent'].includes(key))
      return;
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
          setStatus(
            status,
            'The form was not accepted. Please try again or email us directly.',
            'error',
          );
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
      setStatus(
        status,
        `Opening your email client. If nothing opens, email ${form.dataset.email}.`,
      );
    });
  });
}

/* ---------- Turnstile ---------- */

function renderTurnstile(containers: HTMLElement[]): void {
  const turnstile = (
    window as unknown as { turnstile?: { render: (el: HTMLElement, opts: unknown) => void } }
  ).turnstile;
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

/* ---------- Search palette ---------- */

interface SearchEntry {
  title: string;
  description: string;
  href: string;
  group: string;
  keywords: string;
  external?: boolean;
}

let searchIndex: SearchEntry[] | null = null;
let searchRequest: Promise<SearchEntry[]> | null = null;
let paletteActive = -1;

function loadSearchIndex(): Promise<SearchEntry[]> {
  if (searchIndex) return Promise.resolve(searchIndex);
  if (!searchRequest) {
    searchRequest = fetch('/search-index.json', { headers: { Accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: SearchEntry[]) => {
        searchIndex = Array.isArray(data) ? data : [];
        return searchIndex;
      })
      .catch(() => {
        searchIndex = [];
        return searchIndex;
      });
  }
  return searchRequest;
}

function scoreEntry(entry: SearchEntry, terms: string[]): number {
  const title = entry.title.toLowerCase();
  const haystack =
    `${entry.title} ${entry.description} ${entry.keywords} ${entry.group}`.toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (!term) continue;
    if (title.startsWith(term)) score += 6;
    else if (title.includes(term)) score += 4;
    else if (haystack.includes(term)) score += 1;
    else return -1;
  }
  return score;
}

function paletteResults(query: string): SearchEntry[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const entries = searchIndex ?? [];
  if (terms.length === 0) return entries.slice(0, 14);
  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 14)
    .map((item) => item.entry);
}

function setPaletteActive(index: number): void {
  const results = $all<HTMLAnchorElement>('[data-palette-results] .palette__result');
  if (results.length === 0) {
    paletteActive = -1;
    return;
  }
  paletteActive = (index + results.length) % results.length;
  results.forEach((result, i) => {
    const active = i === paletteActive;
    result.setAttribute('aria-selected', String(active));
    result.classList.toggle('is-active', active);
    if (active) result.scrollIntoView({ block: 'nearest' });
  });
  const input = $('[data-palette-input]');
  if (input) input.setAttribute('aria-activedescendant', results[paletteActive].id);
}

function renderPalette(query: string): void {
  const list = $('[data-palette-results]');
  const empty = $('[data-palette-empty]');
  const hint = $('[data-palette-hint]');
  if (!list) return;

  const entries = paletteResults(query);
  list.innerHTML = '';

  if (entries.length === 0) {
    if (empty) empty.hidden = false;
    if (hint) hint.hidden = true;
    paletteActive = -1;
    return;
  }

  if (empty) empty.hidden = true;
  if (hint) hint.hidden = query.trim().length > 0;

  let lastGroup = '';
  entries.forEach((entry, index) => {
    if (entry.group !== lastGroup) {
      lastGroup = entry.group;
      const group = document.createElement('li');
      group.className = 'palette__group';
      group.setAttribute('role', 'presentation');
      group.textContent = entry.group;
      list.appendChild(group);
    }

    const item = document.createElement('li');
    item.setAttribute('role', 'presentation');
    const link = document.createElement('a');
    link.className = 'palette__result';
    link.id = `palette-result-${index}`;
    link.href = entry.href;
    link.setAttribute('role', 'option');
    link.setAttribute('aria-selected', 'false');
    link.dataset.paletteResult = 'true';
    if (entry.external) {
      link.target = '_blank';
      link.rel = 'noopener';
    }

    const text = document.createElement('span');
    const title = document.createElement('span');
    title.className = 'palette__result-title';
    title.textContent = entry.title;
    const desc = document.createElement('span');
    desc.className = 'palette__result-desc';
    desc.textContent = entry.description;
    text.append(title, desc);

    const group = document.createElement('span');
    group.className = 'palette__result-group';
    group.textContent = entry.group;

    link.append(text, group);
    item.appendChild(link);
    list.appendChild(item);
  });

  paletteActive = -1;
  setPaletteActive(0);
}

function openPalette(): void {
  const dialog = $('[data-palette]') as HTMLDialogElement | null;
  const input = $('[data-palette-input]') as HTMLInputElement | null;
  if (!dialog || !input) return;
  if (!$('[data-mobile-menu]')?.hidden) setMobileMenu(false);

  if (!dialog.open) {
    renderPalette('');
    dialog.showModal();
  }
  input.value = '';
  renderPalette('');
  window.setTimeout(() => input.focus(), 30);
  loadSearchIndex().then(() => renderPalette(input.value));
}

function closePalette(): void {
  const dialog = $('[data-palette]') as HTMLDialogElement | null;
  if (dialog?.open) dialog.close();
}

function openShortcuts(): void {
  const dialog = $('[data-shortcuts]') as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
}

function initPalette(): void {
  const dialog = $('[data-palette]') as HTMLDialogElement | null;
  const input = $('[data-palette-input]') as HTMLInputElement | null;
  if (!dialog || !input || dialog.dataset.bound === 'true') return;
  dialog.dataset.bound = 'true';

  input.addEventListener('input', () => renderPalette(input.value));

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setPaletteActive(paletteActive + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setPaletteActive(paletteActive - 1);
    } else if (event.key === 'Enter') {
      const results = $all<HTMLAnchorElement>('[data-palette-results] .palette__result');
      if (results.length > 0) {
        event.preventDefault();
        (results[Math.max(paletteActive, 0)] as HTMLElement).click();
      }
    }
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  $all('[data-search-open]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';
    button.addEventListener('click', (event) => {
      event.preventDefault();
      openPalette();
    });
  });

  const shortcuts = $('[data-shortcuts]') as HTMLDialogElement | null;
  if (shortcuts) {
    shortcuts.addEventListener('click', (event) => {
      if (event.target === shortcuts) shortcuts.close();
    });
  }
  $all('[data-shortcuts-close]').forEach((button) => {
    button.addEventListener('click', () => shortcuts?.close());
  });
}

function isTyping(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  const tag = element.tagName;
  return (
    tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable === true
  );
}

/* ---------- Selected-work tilt ---------- */

function initProfileCards(): void {
  $all('[data-profile-card]').forEach((card) => {
    if (card.dataset.bound === 'true') return;
    card.dataset.bound = 'true';
    const target = card as HTMLElement;

    const reset = () => {
      target.style.setProperty('--rx', '0deg');
      target.style.setProperty('--ry', '0deg');
      target.style.setProperty('--mx', '50%');
      target.style.setProperty('--my', '50%');
    };

    card.addEventListener('pointermove', (event) => {
      if (!hoverCapable() || reduceMotion()) return;
      const pointer = event as PointerEvent;
      const rect = card.getBoundingClientRect();
      const px = Math.min(Math.max((pointer.clientX - rect.left) / rect.width, 0), 1);
      const py = Math.min(Math.max((pointer.clientY - rect.top) / rect.height, 0), 1);
      target.style.setProperty('--ry', `${(px - 0.5) * 7}deg`);
      target.style.setProperty('--rx', `${(py - 0.5) * -7}deg`);
      target.style.setProperty('--mx', `${px * 100}%`);
      target.style.setProperty('--my', `${py * 100}%`);
    });

    card.addEventListener('pointerleave', reset);
    card.addEventListener('blur', reset);
  });
}

/* ---------- PixelCard canvas ---------- */

interface Pixel {
  x: number;
  y: number;
  life: number;
  fade: number;
  bright: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const value =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const int = Number.parseInt(value, 16);
  if (Number.isNaN(int)) return [0, 85, 255];
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function initPixelCards(): void {
  if (reduceMotion()) return;

  $all<HTMLElement>('[data-pixel]').forEach((card) => {
    if (card.dataset.bound === 'true') return;
    card.dataset.bound = 'true';
    const canvas = card.querySelector('canvas');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const size = Math.max(2, Number(card.dataset.pixelSize) || 5);
    const gap = Math.max(0, Number(card.dataset.pixelGap) || 6);
    const step = size + gap;
    const [r, g, b] = hexToRgb(card.dataset.pixelColor ?? '#0055ff');
    const pixels: Pixel[] = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    let lastSpawn = 0;

    const resize = () => {
      const rect = card.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (let i = pixels.length - 1; i >= 0; i -= 1) {
        const pixel = pixels[i];
        pixel.life -= pixel.fade;
        if (pixel.life <= 0) {
          pixels.splice(i, 1);
          continue;
        }
        const alpha = Math.min(1, pixel.life) * 0.92;
        const lift = Math.round(pixel.bright * 255);
        context.fillStyle = `rgba(${Math.min(255, r + lift)},${Math.min(255, g + lift)},${Math.min(255, b + lift)},${alpha})`;
        context.fillRect(pixel.x, pixel.y, size, size);
      }
      if (pixels.length > 0 && card.isConnected) {
        frame = window.requestAnimationFrame(draw);
      } else {
        frame = 0;
        context.clearRect(0, 0, width, height);
      }
    };

    const spawn = (pointer: PointerEvent, amount: number) => {
      const rect = card.getBoundingClientRect();
      const now = performance.now();
      if (now - lastSpawn < 24) return;
      lastSpawn = now;
      for (let i = 0; i < amount; i += 1) {
        const x = Math.floor(
          ((pointer.clientX - rect.left) / step + (Math.random() - 0.5) * 4) * step,
        );
        const y = Math.floor(
          ((pointer.clientY - rect.top) / step + (Math.random() - 0.5) * 4) * step,
        );
        pixels.push({
          x,
          y,
          life: 1,
          fade: 0.02 + Math.random() * 0.02,
          bright: 0.1 + Math.random() * 0.5,
        });
      }
      while (pixels.length > 260) pixels.shift();
      if (frame === 0) frame = window.requestAnimationFrame(draw);
    };

    card.addEventListener('pointerenter', (event) => spawn(event as PointerEvent, 14));
    card.addEventListener('pointermove', (event) => spawn(event as PointerEvent, 2));
    card.addEventListener('focusin', () => {
      const center = { clientX: width / 2, clientY: height / 2 } as unknown as PointerEvent;
      spawn(center, 18);
    });

    resize();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(resize);
      observer.observe(card);
    }
  });
}

/* ---------- CardSwap ---------- */

const swapTimers: number[] = [];

function stopCardSwaps(): void {
  swapTimers.forEach((timer) => window.clearInterval(timer));
  swapTimers.length = 0;
}

function initCardSwap(): void {
  $all<HTMLElement>('[data-card-swap]').forEach((root) => {
    if (root.dataset.bound === 'true') return;
    root.dataset.bound = 'true';
    const cards = $all<HTMLElement>('[data-card-swap-card]', root);
    if (cards.length === 0) return;
    const count = $('[data-card-swap-count]', root);
    const total = cards.length;
    let index = 0;
    let paused = false;

    const render = () => {
      cards.forEach((card, i) => {
        const position = (i - index + total) % total;
        card.dataset.pos = String(position);
        const link = card.querySelector<HTMLAnchorElement>('a');
        if (position === 0) {
          card.removeAttribute('aria-hidden');
          card.removeAttribute('inert');
          link?.removeAttribute('tabindex');
        } else {
          card.setAttribute('aria-hidden', 'true');
          card.setAttribute('inert', '');
          link?.setAttribute('tabindex', '-1');
        }
      });
      if (count) {
        count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
    };

    const go = (step: number) => {
      index = (index + step + total) % total;
      render();
    };

    $('[data-card-swap-prev]', root)?.addEventListener('click', () => go(-1));
    $('[data-card-swap-next]', root)?.addEventListener('click', () => go(1));
    root.addEventListener('pointerenter', () => {
      paused = true;
    });
    root.addEventListener('pointerleave', () => {
      paused = false;
    });
    root.addEventListener('focusin', () => {
      paused = true;
    });
    root.addEventListener('focusout', (event) => {
      if (!root.contains((event as FocusEvent).relatedTarget as Node)) paused = false;
    });

    render();

    if (!reduceMotion()) {
      const timer = window.setInterval(() => {
        if (!paused && !document.hidden) go(1);
      }, 5200);
      swapTimers.push(timer);
    }
  });
}

/* ---------- Footer extras ---------- */

function initBackToTop(): void {
  $all('[data-back-to-top]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';
    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
  });
}

let clockTimer = 0;

function stopLocalTime(): void {
  if (clockTimer) window.clearInterval(clockTimer);
  clockTimer = 0;
}

function initLocalTime(): void {
  const element = $('[data-local-time]');
  if (!element) return;
  const format = () =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    }).format(new Date());
  element.textContent = format();
  stopLocalTime();
  clockTimer = window.setInterval(() => {
    if (!element.isConnected) {
      stopLocalTime();
      return;
    }
    element.textContent = format();
  }, 30000);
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
  initPalette();
  initProfileCards();
  initPixelCards();
  initCardSwap();
  initBackToTop();
  initLocalTime();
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
  stopCardSwaps();
  stopLocalTime();
  $all<HTMLDialogElement>('dialog[open]').forEach((dialog) => dialog.close());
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

const GOTO: Record<string, string> = {
  h: '/',
  p: '/projects/',
  n: '/network/',
  w: '/write-for-us/',
  c: '/contact/',
};
let goArmed = 0;

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeAllDropdowns();
    return;
  }

  if (isTyping(event.target)) return;

  const palette = $('[data-palette]') as HTMLDialogElement | null;
  const shortcuts = $('[data-shortcuts]') as HTMLDialogElement | null;
  const panelOpen = Boolean(palette?.open || shortcuts?.open);

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openPalette();
    return;
  }

  if (!panelOpen && event.key === '/') {
    event.preventDefault();
    openPalette();
    return;
  }

  if (!panelOpen && event.key === '?') {
    event.preventDefault();
    openShortcuts();
    return;
  }

  if (panelOpen) return;

  if (event.key.toLowerCase() === 'g' && !event.altKey && !event.metaKey && !event.ctrlKey) {
    goArmed = Date.now();
    return;
  }

  if (goArmed && Date.now() - goArmed < 1000) {
    const destination = GOTO[event.key.toLowerCase()];
    goArmed = 0;
    if (destination) {
      event.preventDefault();
      navigate(destination);
    }
  }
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
