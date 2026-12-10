import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PAGE_SEARCH_INDEX, ROUTE_TO_SLUG, type PagePopup } from '../routes/pageRegistry';

interface ElementorPopupOverlayProps {
  popup: PagePopup | null;
  onClose: () => void;
  onOpenQrModal: (qrUrl?: string) => void;
}

/**
 * Renders the exact original Elementor popup DOM (Search 2949/1495, Contact Drawer 2917,
 * Schedule Session 4286) using its original Elementor CSS, wired up with live React
 * interactivity for search results, close buttons, forms, and SPA navigation.
 */
export function ElementorPopupOverlay({
  popup,
  onClose,
  onOpenQrModal,
}: ElementorPopupOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!popup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popup, onClose]);

  useEffect(() => {
    const root = containerRef.current;
    if (!popup || !root) return;

    const cleanups: Array<() => void> = [];

    // Ensure all popup containers & search wrappers are immediately visible and lazyloaded
    root.querySelectorAll('.e-con').forEach((el) => el.classList.add('e-lazyloaded'));
    root.querySelectorAll('.elementor-invisible').forEach((el) => el.classList.remove('elementor-invisible'));
    root.querySelectorAll('.e-search.hidden').forEach((el) => el.classList.remove('hidden'));

    // Initialize VamTam outside-icon button circle wrappers inside popups (e.g. popup 2917)
    root
      .querySelectorAll<HTMLElement>(
        '.elementor-widget-button.vamtam-has-hover-anim, .elementor-widget-button.vamtam-has-outside-icon'
      )
      .forEach((btnWidget) => {
        const icon = btnWidget.querySelector<HTMLElement>('.elementor-button-icon');
        if (!icon || icon.parentElement?.classList.contains('vamtam-btn-icon-wrap')) return;
        const wrap = document.createElement('span');
        wrap.className = 'vamtam-btn-icon-wrap';
        const clone = icon.cloneNode(true) as HTMLElement;
        clone.classList.add('vamtam-btn-icon-abs');
        clone.setAttribute('aria-hidden', 'true');
        icon.classList.add('vamtam-btn-icon');
        icon.parentNode?.insertBefore(wrap, icon.nextSibling);
        wrap.appendChild(icon);
        if (btnWidget.classList.contains('vamtam-has-hover-anim')) {
          wrap.appendChild(clone);
        }
      });

    // 1. Live client-side search inside Elementor Search Popups (2949 / 1495)
    const searchInput = root.querySelector<HTMLInputElement>('input.e-search-input');
    const searchResultsBox = root.querySelector<HTMLElement>('.e-search-results');
    const searchForm = root.querySelector<HTMLFormElement>('form.e-search-form');
    const clearIcon = root.querySelector<HTMLElement>('.e-search-input-wrapper > i');

    if (searchInput && searchResultsBox) {
      window.setTimeout(() => searchInput.focus(), 60);

      const syncClearBtn = (val: string) => {
        if (!clearIcon) return;
        clearIcon.classList.toggle('provara-clear-hidden', val.trim().length === 0);
      };
      syncClearBtn(searchInput.value);

      const renderResults = (query: string) => {
        syncClearBtn(query);
        const q = query.trim().toLowerCase();
        if (!q) {
          searchResultsBox.innerHTML = '';
          return;
        }
        const matches = PAGE_SEARCH_INDEX.filter(
          (entry) =>
            entry.title.toLowerCase().includes(q) ||
            entry.description.toLowerCase().includes(q) ||
            entry.route.toLowerCase().includes(q) ||
            entry.headings.some((h) => h.toLowerCase().includes(q))
        ).slice(0, 8);

        if (matches.length === 0) {
          const safeQ = query.replace(/[<>&"]/g, '');
          searchResultsBox.innerHTML = `<div class="provara-live-search-list"><div style="padding:14px 18px;color:#555;font-size:14px;">No pages found for "${safeQ}"</div></div>`;
          return;
        }

        const listHtml = matches
          .map(
            (m) =>
              `<li class="provara-live-search-item"><a href="${m.route}"><div class="provara-live-search-title">${m.title}</div><div class="provara-live-search-route">${m.headings[0] || m.route}</div></a></li>`
          )
          .join('');
        searchResultsBox.innerHTML = `<ul class="provara-live-search-list">${listHtml}</ul>`;
      };

      const onInput = () => renderResults(searchInput.value);
      searchInput.addEventListener('input', onInput);
      cleanups.push(() => searchInput.removeEventListener('input', onInput));

      if (clearIcon) {
        const onClear = () => {
          searchInput.value = '';
          renderResults('');
          searchInput.focus();
        };
        clearIcon.addEventListener('click', onClear);
        cleanups.push(() => clearIcon.removeEventListener('click', onClear));
      }

      if (searchForm) {
        const onSearchSubmit = (e: Event) => {
          e.preventDefault();
          renderResults(searchInput.value);
          // Navigate directly to top match if Enter is pressed with a query
          const topLink = searchResultsBox.querySelector<HTMLAnchorElement>('a');
          if (topLink) {
            const href = topLink.getAttribute('href') || '';
            if (href && ROUTE_TO_SLUG[href]) {
              onClose();
              navigate(href);
            }
          }
        };
        searchForm.addEventListener('submit', onSearchSubmit);
        cleanups.push(() => searchForm.removeEventListener('submit', onSearchSubmit));
      }
    }

    // 2. Forms inside popup (e.g., Popup 4286 Schedule a Free Session)
    const forms = Array.from(root.querySelectorAll<HTMLFormElement>('form.elementor-form'));
    forms.forEach((form) => {
      const onSubmit = (e: Event) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        let fb = form.querySelector<HTMLElement>('.provara-form-feedback');
        if (!fb) {
          fb = document.createElement('div');
          fb.className = 'provara-form-feedback';
          form.appendChild(fb);
        }
        fb.textContent = 'Thank you! Your Provara session request has been received.';
        form.reset();
      };
      form.addEventListener('submit', onSubmit);
      cleanups.push(() => form.removeEventListener('submit', onSubmit));
    });

    // 3. Click handler inside popup (close actions, Get Provara button, SPA links)
    const onPopupClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = (anchor.getAttribute('href') || '').trim();
      if (href.includes('popup%3Aclose') || href.includes('popup:close')) {
        e.preventDefault();
        onClose();
        return;
      }

      const btnText = (anchor.querySelector('.elementor-button-text')?.textContent || '')
        .trim()
        .toLowerCase();
      if (btnText && /^get\s+provara\b/.test(btnText)) {
        e.preventDefault();
        onClose();
        onOpenQrModal();
        return;
      }

      if (href === '#' || href === '/#') {
        e.preventDefault();
        return;
      }

      if (href.startsWith('mailto:') || href.startsWith('tel:')) return;

      try {
        const url = new URL(href, window.location.origin);
        if (url.origin === window.location.origin) {
          const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
          if (ROUTE_TO_SLUG[cleanPath]) {
            e.preventDefault();
            onClose();
            navigate(cleanPath + url.search + url.hash);
          }
        }
      } catch {
        // ignore
      }
    };

    root.addEventListener('click', onPopupClick);
    cleanups.push(() => root.removeEventListener('click', onPopupClick));

    return () => cleanups.forEach((fn) => fn());
  }, [popup, navigate, onClose, onOpenQrModal]);

  if (!popup) return null;

  const isSlideRight = popup.id === '2917';
  const isTopSearch = popup.id === '2949' || popup.id === '1495';

  const backdropClass = [
    'provara-elementor-popup-backdrop',
    'dialog-widget',
    'dialog-lightbox-widget',
    'dialog-type-buttons',
    'dialog-type-lightbox',
    'elementor-popup-modal',
    isSlideRight ? 'provara-popup-slide-right' : '',
    isTopSearch ? 'provara-popup-top' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      id={`elementor-popup-modal-${popup.id}`}
      className={backdropClass}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-widget-content dialog-lightbox-widget-content">
        <div
          ref={containerRef}
          className="dialog-message dialog-lightbox-message"
          dangerouslySetInnerHTML={{ __html: popup.html }}
        />
      </div>
    </div>
  );
}
