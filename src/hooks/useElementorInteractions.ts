import { useEffect, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { PAGE_LOADERS, ROUTE_TO_SLUG, type ProvaraPageData } from '../routes/pageRegistry';
import { getBundledStylesheetUrl } from '../styles/theme';
import { DEFAULT_PROVARA_QR } from '../components/ProvaraQrModal';

interface SwiperInstance {
  destroy?: (deleteInstance?: boolean, cleanStyles?: boolean) => void;
  update?: () => void;
}

declare global {
  interface Window {
    Swiper?: new (el: Element, options: Record<string, unknown>) => SwiperInstance;
  }
}

function parseJsonAttr(el: Element | null, attr = 'data-settings'): Record<string, unknown> {
  if (!el) return {};
  const raw = el.getAttribute(attr);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function parsePopupAction(href: string): { action: 'open' | 'close'; id?: string } | null {
  if (!href.includes('elementor-action')) return null;
  try {
    const decoded = decodeURIComponent(href);
    const actionMatch = decoded.match(/action=popup:(open|close)/i);
    if (!actionMatch) return null;
    const action = actionMatch[1].toLowerCase() as 'open' | 'close';
    const settingsMatch = decoded.match(/settings=([A-Za-z0-9+/=]+)/);
    let id: string | undefined;
    if (settingsMatch) {
      const parsed = JSON.parse(atob(settingsMatch[1])) as { id?: string | number };
      if (parsed.id !== undefined) id = String(parsed.id);
    }
    return { action, id };
  } catch {
    return null;
  }
}

function isGetProvaraButton(anchor: HTMLAnchorElement): boolean {
  if (
    anchor.closest('.elementor-nav-menu') ||
    anchor.classList.contains('elementor-item') ||
    anchor.closest('.menu')
  ) {
    return false;
  }
  const btnTextEl = anchor.querySelector('.elementor-button-text');
  const text = (btnTextEl?.textContent || anchor.textContent || '').trim().toLowerCase();
  if (!/^get\s+provara\b/.test(text)) return false;

  return (
    anchor.classList.contains('elementor-button') ||
    anchor.classList.contains('elementor-button-link') ||
    Boolean(btnTextEl?.closest('.elementor-button'))
  );
}

interface UseElementorInteractionsOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  page: ProvaraPageData | null;
  stylesReady?: boolean;
  onOpenQrModal: (qrUrl?: string) => void;
  onOpenPopup: (popupId: string) => void;
  onClosePopup?: () => void;
}

export function useElementorInteractions({
  containerRef,
  page,
  stylesReady = true,
  onOpenQrModal,
  onOpenPopup,
  onClosePopup,
}: UseElementorInteractionsOptions) {
  const navigate = useNavigate();

  // Re-measure active Swiper carousels whenever page stylesheets finish loading
  useEffect(() => {
    if (!stylesReady) return;
    const root = containerRef.current;
    if (!root) return;
    const raf = window.requestAnimationFrame(() => {
      root.querySelectorAll<HTMLElement & { swiper?: SwiperInstance }>('.swiper').forEach((el) => {
        try {
          el.swiper?.update?.();
        } catch {
          // ignore
        }
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [containerRef, stylesReady, page?.slug]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !page) return;

    const cleanups: Array<() => void> = [];
    const swiperInstances: SwiperInstance[] = [];
    const timers: number[] = [];

    // -----------------------------------------------------------------------
    // 1. Lazyload backgrounds (.e-con.e-parent) & Entrance animations
    // -----------------------------------------------------------------------
    const lazyContainers = Array.from(root.querySelectorAll('.e-con.e-parent'));
    const invisibleEls = Array.from(root.querySelectorAll('.elementor-invisible'));

    const revealElement = (el: Element) => {
      const settings = parseJsonAttr(el);
      const anim =
        (settings._animation as string) ||
        (settings.animation as string) ||
        'fadeIn';
      el.classList.remove('elementor-invisible');
      if (anim && anim !== 'none') {
        el.classList.add('animated', anim);
      }
    };

    if ('IntersectionObserver' in window) {
      const lazyObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('e-lazyloaded');
              lazyObs.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '250px 0px 250px 0px' }
      );
      lazyContainers.forEach((el) => lazyObs.observe(el));

      const animObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              animObs.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '80px 0px 80px 0px', threshold: 0.01 }
      );
      invisibleEls.forEach((el) => animObs.observe(el));

      cleanups.push(() => {
        lazyObs.disconnect();
        animObs.disconnect();
      });
    } else {
      lazyContainers.forEach((el) => el.classList.add('e-lazyloaded'));
      invisibleEls.forEach(revealElement);
    }

    // Ensure above-the-fold containers are immediately loaded
    lazyContainers.slice(0, 4).forEach((el) => el.classList.add('e-lazyloaded'));

    // -----------------------------------------------------------------------
    // 1b. VamTam Button Icon Wrappers (exact 1:1 port of vamtam-button.min.js)
    // Restores colored circle background (.vamtam-btn-icon-wrap) & hover slide!
    // -----------------------------------------------------------------------
    const vamtamButtons = Array.from(
      root.querySelectorAll<HTMLElement>(
        '.elementor-widget-button.vamtam-has-hover-anim, .elementor-widget-button.vamtam-has-outside-icon'
      )
    );
    vamtamButtons.forEach((btnWidget) => {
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

    // VamTam Form & Loop-Grid submit button text hover animation wrappers
    root
      .querySelectorAll<HTMLElement>(
        '.vamtam-has-btn-hover-anim button[type="submit"] .elementor-button-text, .vamtam-has-btn-hover-anim .e-loop__load-more .elementor-button-text'
      )
      .forEach((textEl) => {
        if (textEl.parentElement?.classList.contains('vamtam-btn-text-wrap')) return;
        const wrap = document.createElement('span');
        wrap.className = 'vamtam-btn-text-wrap';
        const clone = textEl.cloneNode(true) as HTMLElement;
        clone.classList.add('vamtam-btn-text-abs');
        clone.setAttribute('aria-hidden', 'true');
        textEl.classList.add('vamtam-btn-text');
        textEl.parentNode?.insertBefore(wrap, textEl);
        wrap.appendChild(textEl);
        wrap.appendChild(clone);
      });

    // -----------------------------------------------------------------------
    // 2. VamTam Sticky Header (uses exact VamTam classes — never touches spacer)
    // -----------------------------------------------------------------------
    const primaryStickyHeaders = Array.from(
      root.querySelectorAll<HTMLElement>(
        '.vamtam-sticky-header:not(.vamtam-sticky-header--spacer)'
      )
    );
    const mobileStickyHeaders = Array.from(
      root.querySelectorAll<HTMLElement>(
        '[data-elementor-type="header"] > .elementor-hidden-desktop'
      )
    );

    const onScroll = () => {
      const isScrolled = window.scrollY > 40;
      for (const hdr of primaryStickyHeaders) {
        hdr.classList.toggle('vamtam-sticky-header--fixed-shown', isScrolled);
        hdr.classList.remove('vamtam-sticky-header--fixed-hidden');
      }
      for (const mhdr of mobileStickyHeaders) {
        mhdr.classList.toggle('elementor-sticky--active', isScrolled);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    cleanups.push(() => window.removeEventListener('scroll', onScroll));

    // -----------------------------------------------------------------------
    // 3. Mobile Hamburger Menu Stretch Positioning (.elementor-nav-menu--stretch)
    // -----------------------------------------------------------------------
    const stretchMobileMenu = (toggleEl: HTMLElement) => {
      const widget = toggleEl.closest<HTMLElement>('.elementor-widget-nav-menu');
      const dropdown = toggleEl.nextElementSibling as HTMLElement | null;
      if (!widget || !dropdown || !dropdown.classList.contains('elementor-nav-menu--dropdown')) {
        return;
      }

      const headerEl =
        toggleEl.closest<HTMLElement>('[data-elementor-type="header"] > .e-con') ||
        toggleEl.closest<HTMLElement>('[data-elementor-type="header"]');
      const headerRect = headerEl?.getBoundingClientRect();
      const topPos = Math.max(0, Math.round(headerRect ? headerRect.bottom : toggleEl.getBoundingClientRect().bottom));

      dropdown.style.position = 'fixed';
      dropdown.style.top = `${topPos}px`;
      dropdown.style.left = '0px';
      dropdown.style.right = '0px';
      dropdown.style.width = '100vw';
      dropdown.style.marginTop = '0px';
      dropdown.style.marginLeft = '0px';
      dropdown.style.maxHeight = `calc(100vh - ${topPos}px)`;
    };

    const closeAllMobileNavs = () => {
      root.querySelectorAll<HTMLElement>('.elementor-menu-toggle.elementor-active').forEach((btn) => {
        btn.classList.remove('elementor-active');
        btn.setAttribute('aria-expanded', 'false');
      });
      root.querySelectorAll<HTMLElement>('.provara-submenu-open').forEach((li) => {
        li.classList.remove('provara-submenu-open');
      });
    };

    const syncOpenMobileMenusOnResize = () => {
      root
        .querySelectorAll<HTMLElement>('.elementor-menu-toggle.elementor-active')
        .forEach((btn) => stretchMobileMenu(btn));
    };

    // -----------------------------------------------------------------------
    // 4. Mega-Menu (.e-n-menu) Responsive Layout, Hover & Click
    // -----------------------------------------------------------------------
    const megaMenus = Array.from(root.querySelectorAll<HTMLElement>('.e-n-menu'));

    const positionMegaMenuContent = (item: Element) => {
      if (window.innerWidth <= 1024) return;
      const nav = item.closest<HTMLElement>('.e-n-menu');
      const titleEl = item.querySelector<HTMLElement>(':scope > .e-n-menu-title');
      const content = item.querySelector<HTMLElement>(':scope > .e-n-menu-content');
      const innerCon = content?.querySelector<HTMLElement>(':scope > .e-con');
      if (!nav || !titleEl || !content || !innerCon) return;

      const vw = document.documentElement.clientWidth || window.innerWidth;
      const navRect = nav.getBoundingClientRect();
      const titleRect = titleEl.getBoundingClientRect();
      const headerInner = nav.closest<HTMLElement>('[data-elementor-type="header"] > .e-con > .e-con-inner');
      const headerRect = headerInner?.getBoundingClientRect();

      // Match Elementor's site container width (--container-max-width: 1280px) or header inner width
      const edgeGutter = headerRect ? Math.min(30, Math.max(16, Math.round(headerRect.left))) : 20;
      const maxPanelWidth = headerRect && headerRect.width > 300
        ? Math.min(vw - edgeGutter * 2, Math.round(headerRect.width))
        : Math.min(1280, vw - edgeGutter * 2);

      // Clear any stale inline overrides (never constrain height or add inner scrollbars)
      content.style.left = '';
      content.style.right = '';
      innerCon.style.maxWidth = '';
      innerCon.style.maxHeight = '';
      innerCon.style.overflowY = '';
      innerCon.style.removeProperty('--width');

      // Step 1: Stretch .e-n-menu-content to full container width (like Elementor's mega-menu-stretch-content)
      // so wide multi-column mega-menus (e.g. Industries) expand naturally instead of being crushed to nav width.
      content.style.setProperty('--stretch-width', `${maxPanelWidth}px`);
      content.style.setProperty('--stretch-left', `${Math.round(-navRect.left)}px`);
      content.style.setProperty('--stretch-right', 'auto');

      // Step 2: Measure natural fit-content width (small dropdowns stay ~195-260px; Industries expands full width)
      const measuredWidth = Math.ceil(innerCon.getBoundingClientRect().width);
      const panelWidth = Math.max(1, Math.min(measuredWidth, maxPanelWidth));

      // Step 3: Position left-aligned under the item's own title (content_horizontal_position: "left"),
      // or centered flush with the header container for wide mega-menus that exceed the remaining right space.
      let desiredLeft = titleRect.left;
      if (panelWidth >= vw * 0.55) {
        desiredLeft = headerRect && headerRect.width >= panelWidth
          ? Math.round(headerRect.left + (headerRect.width - panelWidth) / 2)
          : Math.round((vw - panelWidth) / 2);
      } else if (desiredLeft + panelWidth > vw - edgeGutter) {
        desiredLeft = vw - edgeGutter - panelWidth;
      }

      if (desiredLeft < edgeGutter) {
        desiredLeft = edgeGutter;
      }

      const relativeLeft = Math.round(desiredLeft - navRect.left);
      content.style.setProperty('--stretch-width', `${panelWidth}px`);
      content.style.setProperty('--stretch-left', `${relativeLeft}px`);
      content.style.setProperty('--stretch-right', 'auto');
    };

    const syncMenuBreakpoint = () => {
      const isMobile = window.innerWidth <= 1024;
      for (const nav of megaMenus) {
        if (isMobile) {
          nav.setAttribute('data-layout', 'dropdown');
          nav.querySelectorAll<HTMLElement>('.e-n-menu-content').forEach((content) => {
            content.style.removeProperty('--stretch-width');
            content.style.removeProperty('--stretch-left');
            content.style.removeProperty('--stretch-right');
            content.style.left = '';
            content.style.right = '';
          });
        } else {
          nav.removeAttribute('data-layout');
          const toggle = nav.querySelector<HTMLButtonElement>('.e-n-menu-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
      }
      syncOpenMobileMenusOnResize();
      if (!isMobile) {
        root.querySelectorAll('.e-n-menu-item').forEach((item) => {
          if (item.querySelector(':scope > .e-n-menu-content.e-active')) {
            positionMegaMenuContent(item);
          }
        });
      }
    };
    syncMenuBreakpoint();
    window.addEventListener('resize', syncMenuBreakpoint, { passive: true });
    cleanups.push(() => window.removeEventListener('resize', syncMenuBreakpoint));

    const closeAllDropdowns = (scope: Element = root) => {
      scope.querySelectorAll('.e-n-menu-content.e-active').forEach((el) => {
        el.classList.remove('e-active');
        el.querySelectorAll(':scope > .e-con.e-active').forEach((c) => c.classList.remove('e-active'));
      });
      scope.querySelectorAll('.e-n-menu-dropdown-icon[aria-expanded="true"]').forEach((btn) => {
        btn.setAttribute('aria-expanded', 'false');
      });
    };

    const setMenuItemOpen = (item: Element, open: boolean) => {
      const content = item.querySelector<HTMLElement>(':scope > .e-n-menu-content');
      const innerCon = content?.querySelector<HTMLElement>(':scope > .e-con');
      const btn = item.querySelector('.e-n-menu-dropdown-icon');
      if (content) content.classList.toggle('e-active', open);
      if (innerCon) innerCon.classList.toggle('e-active', open);
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        // Ensure background images inside mega-menu panel are loaded & position clamped in viewport
        if (innerCon) {
          innerCon.classList.add('e-lazyloaded');
          innerCon.querySelectorAll('.e-con').forEach((c) => c.classList.add('e-lazyloaded'));
        }
        positionMegaMenuContent(item);
      }
    };

    const menuItems = Array.from(root.querySelectorAll('.e-n-menu-item'));
    const hoverTimers = new WeakMap<Element, number>();

    menuItems.forEach((item) => {
      if (!item.querySelector(':scope > .e-n-menu-content')) return;

      const onEnter = () => {
        if (window.innerWidth <= 1024) return;
        const existing = hoverTimers.get(item);
        if (existing) window.clearTimeout(existing);
        const parentMenu = item.closest('.e-n-menu');
        if (parentMenu) closeAllDropdowns(parentMenu);
        setMenuItemOpen(item, true);
      };

      const onLeave = () => {
        if (window.innerWidth <= 1024) return;
        const tid = window.setTimeout(() => {
          setMenuItemOpen(item, false);
        }, 160);
        hoverTimers.set(item, tid);
        timers.push(tid);
      };

      item.addEventListener('mouseenter', onEnter);
      item.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        item.removeEventListener('mouseenter', onEnter);
        item.removeEventListener('mouseleave', onLeave);
      });
    });

    // -----------------------------------------------------------------------
    // 5. Nested Tabs (.e-n-tabs) — Add .e-activated so first-child NEVER duplicates!
    // -----------------------------------------------------------------------
    const tabWidgets = Array.from(root.querySelectorAll<HTMLElement>('.e-n-tabs'));
    tabWidgets.forEach((tabsEl) => {
      // CRITICAL: widget-nested-tabs.min.css forces :first-child { display: flex }
      // unless .e-activated is present on .e-n-tabs!
      tabsEl.classList.add('e-activated');

      const heading = tabsEl.querySelector(':scope > .e-n-tabs-heading');
      const content = tabsEl.querySelector(':scope > .e-n-tabs-content');
      if (!heading || !content) return;

      const buttons = Array.from(heading.querySelectorAll<HTMLElement>(':scope > .e-n-tab-title'));
      const panels = Array.from(content.querySelectorAll<HTMLElement>(':scope > .e-con'));

      const activateTab = (index: number) => {
        const activeBtn = buttons[index];
        const targetPanelId = activeBtn?.getAttribute('aria-controls') || '';

        buttons.forEach((btn, i) => {
          const isSelected = i === index;
          btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
          btn.setAttribute('tabindex', isSelected ? '0' : '-1');
        });

        panels.forEach((panel, i) => {
          const isMatch = targetPanelId ? panel.id === targetPanelId : i === index;
          panel.classList.toggle('e-active', isMatch);

          if (isMatch) {
            // Immediately ensure background images & nested elements inside switched tab are visible
            panel.classList.add('e-lazyloaded');
            panel.querySelectorAll('.e-con').forEach((c) => c.classList.add('e-lazyloaded'));
            panel.querySelectorAll('.elementor-invisible').forEach((el) => revealElement(el));
          }
        });
      };

      const initialIdx = Math.max(
        0,
        buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true')
      );
      activateTab(initialIdx);

      buttons.forEach((btn, idx) => {
        const handler = (e: Event) => {
          e.preventDefault();
          activateTab(idx);
        };
        btn.addEventListener('click', handler);
        cleanups.push(() => btn.removeEventListener('click', handler));
      });
    });

    // -----------------------------------------------------------------------
    // 6. Animated Headlines (.elementor-widget-animated-headline)
    // Exact 1:1 port of Elementor Pro's AnimatedHeadlineHandler (typing + rotate)
    // -----------------------------------------------------------------------
    const headlineWidgets = Array.from(
      root.querySelectorAll<HTMLElement>('.elementor-widget-animated-headline')
    );
    headlineWidgets.forEach((widget) => {
      const settings = parseJsonAttr(widget);
      const headlineEl = widget.querySelector<HTMLElement>('.elementor-headline');
      const wrapper = widget.querySelector<HTMLElement>('.elementor-headline-dynamic-wrapper');
      if (!headlineEl || !wrapper) return;

      // Prefer the rendered DOM spans (always up-to-date Provara copy), fall back to data-settings
      const existingSpans = Array.from(
        wrapper.querySelectorAll<HTMLElement>('.elementor-headline-dynamic-text')
      );
      let phrases = existingSpans
        .map((sp) => (sp.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);

      if (phrases.length === 0) {
        const rawRotating = typeof settings.rotating_text === 'string' ? settings.rotating_text : '';
        phrases = rawRotating
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
      }

      if (phrases.length === 0) return;

      const animationType =
        typeof settings.animation_type === 'string'
          ? settings.animation_type
          : headlineEl.classList.contains('elementor-headline-animation-type-typing')
            ? 'typing'
            : 'rotate';
      const loopEnabled = settings.loop !== 'no' && settings.loop !== false;
      const animationDelay = Number(settings.rotate_iteration_delay) || 2500;
      const typeLettersDelay = 150;
      const selectionDuration = 500;
      const typeAnimationDelay = selectionDuration + 800;

      // Clean reset for React StrictMode remounts
      wrapper.classList.remove('elementor-headline-typing-selected');
      wrapper.innerHTML = '';

      const wordEls: HTMLSpanElement[] = phrases.map((phrase, idx) => {
        const span = document.createElement('span');
        span.className =
          idx === 0
            ? 'elementor-headline-dynamic-text elementor-headline-text-active'
            : 'elementor-headline-dynamic-text';

        if (animationType === 'typing' || headlineEl.classList.contains('elementor-headline-letters')) {
          for (const ch of Array.from(phrase)) {
            const letter = document.createElement('span');
            letter.className =
              idx === 0
                ? 'elementor-headline-dynamic-letter elementor-headline-animation-in'
                : 'elementor-headline-dynamic-letter';
            letter.textContent = ch === ' ' ? '\u00A0' : ch;
            span.appendChild(letter);
          }
        } else {
          span.textContent = phrase;
        }

        wrapper.appendChild(span);
        return span;
      });

      if (wordEls.length <= 1) return;

      let cancelled = false;
      const localTimers: number[] = [];
      const schedule = (fn: () => void, ms: number) => {
        const id = window.setTimeout(() => {
          if (!cancelled) fn();
        }, ms);
        localTimers.push(id);
        timers.push(id);
      };

      const switchWord = (oldWord: HTMLElement, newWord: HTMLElement) => {
        oldWord.classList.remove('elementor-headline-text-active');
        oldWord.classList.add('elementor-headline-text-inactive');
        newWord.classList.remove('elementor-headline-text-inactive');
        newWord.classList.add('elementor-headline-text-active');
      };

      if (animationType === 'typing') {
        const showLetter = (
          letters: HTMLElement[],
          letterIdx: number,
          wordIdx: number
        ) => {
          if (letterIdx < letters.length) {
            letters[letterIdx].classList.add('elementor-headline-animation-in');
          }
          if (letterIdx + 1 < letters.length) {
            schedule(() => showLetter(letters, letterIdx + 1, wordIdx), typeLettersDelay);
          } else if (loopEnabled || wordIdx < wordEls.length - 1) {
            schedule(() => hideWord(wordIdx), animationDelay);
          }
        };

        const hideWord = (wordIdx: number) => {
          const currentWord = wordEls[wordIdx];
          const nextIdx = (wordIdx + 1) % wordEls.length;
          const nextWord = wordEls[nextIdx];

          // 1. Highlight-select current phrase (hides blinking cursor)
          wrapper.classList.add('elementor-headline-typing-selected');

          // 2. Erase current phrase after selectionDuration (cursor reappears blinking)
          schedule(() => {
            wrapper.classList.remove('elementor-headline-typing-selected');
            currentWord.classList.remove('elementor-headline-text-active');
            currentWord.classList.add('elementor-headline-text-inactive');
            currentWord
              .querySelectorAll('.elementor-headline-dynamic-letter')
              .forEach((l) => l.classList.remove('elementor-headline-animation-in'));
          }, selectionDuration);

          // 3. Begin typing next phrase letter-by-letter after pause
          schedule(() => {
            nextWord.classList.remove('elementor-headline-text-inactive');
            nextWord.classList.add('elementor-headline-text-active');
            const nextLetters = Array.from(
              nextWord.querySelectorAll<HTMLElement>('.elementor-headline-dynamic-letter')
            );
            nextLetters.forEach((l) => l.classList.remove('elementor-headline-animation-in'));
            showLetter(nextLetters, 0, nextIdx);
          }, typeAnimationDelay);
        };

        schedule(() => hideWord(0), animationDelay);
      } else {
        let currentIdx = 0;
        const stepRotate = () => {
          const nextIdx = (currentIdx + 1) % wordEls.length;
          switchWord(wordEls[currentIdx], wordEls[nextIdx]);
          currentIdx = nextIdx;
          if (loopEnabled || currentIdx < wordEls.length - 1) {
            schedule(stepRotate, animationDelay);
          }
        };
        schedule(stepRotate, animationDelay);
      }

      cleanups.push(() => {
        cancelled = true;
        localTimers.forEach((id) => window.clearTimeout(id));
      });
    });

    // -----------------------------------------------------------------------
    // 7. Swiper Carousels (.swiper) — StrictMode & SPA-navigation safe!
    // -----------------------------------------------------------------------
    const initializedSwiperEls: HTMLElement[] = [];

    const initSwipers = () => {
      const SwiperCtor = window.Swiper;
      if (!SwiperCtor) return false;

      const swiperEls = Array.from(root.querySelectorAll<HTMLElement & { swiper?: SwiperInstance }>('.swiper'));
      swiperEls.forEach((swiperEl) => {
        // Guard against duplicate init on a live instance (never rely on a stale dataset flag!)
        if (swiperEl.swiper) return;

        // Hoist any inline <style> tags out of .swiper-wrapper so Swiper only sees real .swiper-slide children
        const wrapperEl = swiperEl.querySelector(':scope > .swiper-wrapper');
        if (wrapperEl && swiperEl.parentElement) {
          Array.from(wrapperEl.querySelectorAll(':scope > style')).forEach((styleNode) => {
            swiperEl.parentElement?.insertBefore(styleNode, swiperEl);
          });
        }

        const widget = swiperEl.closest('[data-widget_type]');
        const settings = parseJsonAttr(widget);

        const slidesDesktop = Number(settings.slides_to_show) || 1;
        const slidesTablet = Number(settings.slides_to_show_tablet) || Math.min(slidesDesktop, 2);
        const slidesMobile = Number(settings.slides_to_show_mobile) || 1;
        const spacingObj = settings.image_spacing_custom as { size?: number } | undefined;
        const spaceBetween = Number(spacingObj?.size ?? 20);
        const speed = Number(settings.speed) || 500;
        const loop = settings.infinite === 'yes' || settings.infinite === true;
        const autoplayEnabled = settings.autoplay === 'yes' || settings.autoplay === true;
        const autoplaySpeed = Number(settings.autoplay_speed) || 4000;

        const scope = widget || swiperEl.parentElement || swiperEl;
        const nextEl = scope.querySelector('.elementor-swiper-button-next');
        const prevEl = scope.querySelector('.elementor-swiper-button-prev');
        const paginationEl = scope.querySelector('.swiper-pagination');

        const config: Record<string, unknown> = {
          slidesPerView: slidesMobile,
          spaceBetween,
          speed,
          loop,
          watchOverflow: true,
          observer: true,
          observeParents: true,
          resizeObserver: true,
          breakpoints: {
            768: { slidesPerView: slidesTablet, spaceBetween },
            1025: { slidesPerView: slidesDesktop, spaceBetween },
          },
        };

        if (autoplayEnabled) {
          config.autoplay = {
            delay: autoplaySpeed,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          };
        }

        if (nextEl && prevEl) {
          config.navigation = { nextEl, prevEl };
        }

        if (paginationEl) {
          config.pagination = { el: paginationEl, clickable: true };
        }

        try {
          const instance = new SwiperCtor(swiperEl, config);
          swiperEl.dataset.provaraSwiperInit = '1';
          initializedSwiperEls.push(swiperEl);
          swiperInstances.push(instance);
          // Trigger layout recalculation on next paint so slide widths are always exact
          const rafId = window.requestAnimationFrame(() => {
            try {
              instance.update?.();
            } catch {
              // ignore
            }
          });
          cleanups.push(() => window.cancelAnimationFrame(rafId));
        } catch {
          // Ignore malformed swiper configs safely
        }
      });

      return true;
    };

    if (!initSwipers()) {
      let attempts = 0;
      const poll = window.setInterval(() => {
        attempts += 1;
        if (initSwipers() || attempts > 25) {
          window.clearInterval(poll);
        }
      }, 150);
      cleanups.push(() => window.clearInterval(poll));
    }

    // -----------------------------------------------------------------------
    // 8. Forms (.elementor-form)
    // -----------------------------------------------------------------------
    const forms = Array.from(root.querySelectorAll<HTMLFormElement>('form.elementor-form'));
    forms.forEach((form) => {
      const onSubmit = (e: Event) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const existingMsg = form.querySelector('.provara-form-feedback');
        if (existingMsg) existingMsg.remove();

        const msg = document.createElement('div');
        msg.className = 'provara-form-feedback';
        msg.setAttribute('role', 'status');
        msg.textContent =
          'Thank you! Your submission has been received by the Provara team. We will get back to you shortly.';
        form.appendChild(msg);
        form.reset();
      };
      form.addEventListener('submit', onSubmit);
      cleanups.push(() => form.removeEventListener('submit', onSubmit));
    });

    // -----------------------------------------------------------------------
    // 8b. Prefetch page data (and its stylesheets) on navigation intent so
    //     client-side route changes resolve instantly instead of waiting on a
    //     network round-trip for the page chunk.
    // -----------------------------------------------------------------------
    const prefetchedStyleUrls = new Set<string>();

    const prefetchSlug = (slug: string) => {
      const loader = PAGE_LOADERS[slug];
      if (!loader) return;
      loader()
        .then((mod) => {
          for (const sheet of mod.default.stylesheets) {
            const url = getBundledStylesheetUrl(sheet.href) ?? sheet.href;
            if (!url || prefetchedStyleUrls.has(url)) continue;
            if (document.head.querySelector(`link[data-provara-css][href="${url}"]`)) continue;
            if (document.head.querySelector(`link[data-provara-prefetch][href="${url}"]`)) continue;
            prefetchedStyleUrls.add(url);
            const hint = document.createElement('link');
            hint.rel = 'preload';
            hint.as = 'style';
            hint.href = url;
            hint.setAttribute('data-provara-prefetch', '1');
            document.head.appendChild(hint);
          }
        })
        .catch(() => {});
    };

    const slugFromHref = (href: string): string | null => {
      if (!href.startsWith('/') || href.startsWith('//')) return null;
      const [pathPart] = href.split('#');
      const normalized = pathPart === '/' ? '/' : pathPart.replace(/\/+$/, '');
      return ROUTE_TO_SLUG[normalized] ?? null;
    };

    const prefetchAnchorsWithin = (scope: Element | null) => {
      if (!scope) return;
      scope.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
        const slug = slugFromHref(a.getAttribute('href') || '');
        if (slug) prefetchSlug(slug);
      });
    };

    const onNavIntent = (e: Event) => {
      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const slug = slugFromHref(anchor.getAttribute('href') || '');
      if (slug) prefetchSlug(slug);
    };

    root.addEventListener('mouseover', onNavIntent, { passive: true });
    root.addEventListener('focusin', onNavIntent);
    root.addEventListener('touchstart', onNavIntent, { passive: true });
    cleanups.push(() => {
      root.removeEventListener('mouseover', onNavIntent);
      root.removeEventListener('focusin', onNavIntent);
      root.removeEventListener('touchstart', onNavIntent);
    });

    // -----------------------------------------------------------------------
    // 9. Delegated Click Handler (Menus, Mobile Submenus, Popups, QR Modal, SPA Links)
    // -----------------------------------------------------------------------
    const onRootClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;

      // Mobile mega-menu hamburger button
      const menuToggle = target.closest<HTMLButtonElement>('.e-n-menu-toggle');
      if (menuToggle) {
        e.preventDefault();
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (!expanded) prefetchAnchorsWithin(menuToggle.closest('.e-n-menu'));
        return;
      }

      // Mega-menu dropdown arrow button
      const dropdownBtn = target.closest<HTMLButtonElement>('.e-n-menu-dropdown-icon');
      if (dropdownBtn) {
        e.preventDefault();
        const item = dropdownBtn.closest('.e-n-menu-item');
        if (item) {
          const isOpen = dropdownBtn.getAttribute('aria-expanded') === 'true';
          const parentMenu = item.closest('.e-n-menu');
          if (parentMenu && !isOpen) closeAllDropdowns(parentMenu);
          setMenuItemOpen(item, !isOpen);
        }
        return;
      }

      // Classic Elementor nav-menu mobile hamburger toggle
      const classicToggle = target.closest<HTMLElement>('.elementor-menu-toggle');
      if (classicToggle) {
        e.preventDefault();
        const isActive = classicToggle.classList.toggle('elementor-active');
        classicToggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        if (isActive) {
          stretchMobileMenu(classicToggle);
          prefetchAnchorsWithin(
            classicToggle.closest('.elementor-widget-nav-menu') ?? classicToggle.parentElement
          );
        }
        return;
      }

      // Submenu expand/collapse inside mobile dropdown menu
      const mobileDropdown = target.closest('.elementor-nav-menu--dropdown');
      if (mobileDropdown) {
        const subArrow = target.closest('.sub-arrow');
        const clickedAnchor = target.closest<HTMLAnchorElement>('a');
        const parentLi = clickedAnchor?.parentElement;
        const hasSubmenu = Boolean(parentLi?.querySelector(':scope > .sub-menu'));

        if (parentLi && hasSubmenu) {
          const href = (clickedAnchor?.getAttribute('href') || '').trim();
          const isOpen = parentLi.classList.contains('provara-submenu-open');
          // Expand submenu if tapping arrow, hash link, or first tap on parent item
          if (subArrow || href === '#' || href === '/#' || !isOpen) {
            e.preventDefault();
            parentLi.classList.toggle('provara-submenu-open', !isOpen);
            return;
          }
        }
      }

      // Anchor handling
      const anchor = target.closest<HTMLAnchorElement>('a');
      if (!anchor) return;

      // Ignore modified clicks (new tab / download)
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

      const href = (anchor.getAttribute('href') || '').trim();

      // 9a. Elementor Popup Action (#elementor-action...)
      const popupAct = parsePopupAction(href);
      if (popupAct) {
        e.preventDefault();
        closeAllMobileNavs();
        if (popupAct.action === 'open' && popupAct.id) {
          onOpenPopup(popupAct.id);
        } else {
          onClosePopup?.();
        }
        return;
      }

      // 9b. Exact "Get Provara" QR modal trigger (matching Provar-modal.js)
      if (isGetProvaraButton(anchor)) {
        e.preventDefault();
        closeAllMobileNavs();
        let qr = anchor.getAttribute('data-qr') || anchor.getAttribute('href-data') || DEFAULT_PROVARA_QR;
        if (href.startsWith('http://') || href.startsWith('https://')) {
          qr = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(href)}`;
        }
        onOpenQrModal(qr);
        return;
      }

      // 9c. External / tel / mailto / javascript links -> allow default
      if (
        !href ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:')
      ) {
        if (href === '#') e.preventDefault();
        return;
      }

      // 9d. Hash-only / same-page anchor (e.g. #form, /#form, /#)
      if (href === '#' || href === '/#') {
        e.preventDefault();
        return;
      }

      if (href.startsWith('#') || href.startsWith('/#')) {
        const hashId = href.replace(/^\/?#/, '');
        const hashTarget = document.getElementById(hashId);
        if (hashTarget) {
          e.preventDefault();
          closeAllDropdowns();
          closeAllMobileNavs();
          hashTarget.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }

      // 9e. Internal SPA Route Navigation
      if (href.startsWith('/')) {
        const [pathPart, hashPart] = href.split('#');
        const normalizedPath = pathPart === '/' ? '/' : pathPart.replace(/\/+$/, '');
        if (ROUTE_TO_SLUG[normalizedPath] || normalizedPath.startsWith('/')) {
          e.preventDefault();
          closeAllDropdowns();
          closeAllMobileNavs();
          navigate(hashPart ? `${normalizedPath}#${hashPart}` : normalizedPath);
        }
      }
    };

    root.addEventListener('click', onRootClick);
    cleanups.push(() => root.removeEventListener('click', onRootClick));

    // Close open menus when clicking outside
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || !target.closest('.e-n-menu')) {
        closeAllDropdowns();
      }
      if (!target || !target.closest('.elementor-widget-nav-menu')) {
        closeAllMobileNavs();
      }
    };
    document.addEventListener('click', onDocClick);
    cleanups.push(() => document.removeEventListener('click', onDocClick));

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      cleanups.forEach((fn) => fn());
      swiperInstances.forEach((sw) => {
        try {
          sw.destroy?.(true, true);
        } catch {
          // ignore
        }
      });
      initializedSwiperEls.forEach((el) => {
        delete el.dataset.provaraSwiperInit;
      });
    };
  }, [containerRef, page, navigate, onOpenQrModal, onOpenPopup, onClosePopup]);
}
