import { useEffect, useState } from 'react';
import type { ProvaraPageData } from '../routes/pageRegistry';
import { getBundledStylesheetUrl } from '../styles/theme';

const LINK_ATTR = 'data-provara-css';
const STYLE_ATTR = 'data-provara-inline-style';

/**
 * Synchronizes document title, meta tags, body classes, per-page stylesheets,
 * and inline theme styles identically to the original HTML page while avoiding
 * re-downloading shared stylesheets across React Router transitions.
 */
export function usePageAssets(page: ProvaraPageData | null): boolean {
  const [readySlug, setReadySlug] = useState<string | null>(null);

  useEffect(() => {
    if (!page) return;
    let cancelled = false;

    // 1. Title & meta tags
    document.title = page.title;

    if (page.description) {
      let desc = document.querySelector('meta[name="description"]');
      if (!desc) {
        desc = document.createElement('meta');
        desc.setAttribute('name', 'description');
        document.head.appendChild(desc);
      }
      desc.setAttribute('content', page.description);
    }

    if (page.keywords) {
      let kw = document.querySelector('meta[name="keywords"]');
      if (!kw) {
        kw = document.createElement('meta');
        kw.setAttribute('name', 'keywords');
        document.head.appendChild(kw);
      }
      kw.setAttribute('content', page.keywords);
    }

    // 2. Exact body classes (Elementor selectors like .elementor-page-20 depend on these)
    document.body.className = page.bodyClass;

    // 3. Synchronize inline <style> blocks (#vamtam-theme-options, @font-face, etc.)
    const oldInline = document.head.querySelectorAll(`style[${STYLE_ATTR}]`);
    oldInline.forEach((el) => el.remove());

    for (const st of page.inlineStyles) {
      const styleEl = document.createElement('style');
      if (st.id) styleEl.id = st.id;
      styleEl.setAttribute(STYLE_ATTR, '1');
      styleEl.textContent = st.css;
      document.head.appendChild(styleEl);
    }

    // 4. Synchronize <link rel="stylesheet"> tags preserving exact cascade order.
    //    Stylesheets whose CSS is bundled by Vite are loaded from the emitted
    //    asset URL instead of the legacy WordPress path, so the app no longer
    //    depends on /wp-content/themes/** or /wp-includes/** at runtime.
    const desiredEntries: Array<[string, { id: string; href: string; media: string }]> = [];
    const desiredMap = new Map<string, { id: string; href: string; media: string }>();
    for (const s of page.stylesheets) {
      const key = `${s.href}|${s.media}`;
      if (!desiredMap.has(key)) {
        desiredMap.set(key, s);
        desiredEntries.push([key, s]);
      }
    }

    const existingLinks = Array.from(
      document.head.querySelectorAll<HTMLLinkElement>(`link[${LINK_ATTR}]`)
    );
    const existingByKey = new Map<string, HTMLLinkElement>();
    for (const el of existingLinks) {
      const key = el.getAttribute(LINK_ATTR) || '';
      existingByKey.set(key, el);
    }

    // Insert newly-added links right before the next already-mounted link in desired order
    // so per-page CSS keeps its exact Elementor cascade position without moving existing links!
    const addedLinks: HTMLLinkElement[] = [];
    for (let i = 0; i < desiredEntries.length; i += 1) {
      const [key, sheet] = desiredEntries[i];
      if (!existingByKey.has(key)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.type = 'text/css';
        link.href = getBundledStylesheetUrl(sheet.href) ?? sheet.href;
        link.media = sheet.media || 'all';
        if (sheet.id) link.id = sheet.id;
        link.setAttribute(LINK_ATTR, key);

        let anchor: HTMLLinkElement | null = null;
        for (let j = i + 1; j < desiredEntries.length; j += 1) {
          const nextExisting = existingByKey.get(desiredEntries[j][0]);
          if (nextExisting && nextExisting.parentNode === document.head) {
            anchor = nextExisting;
            break;
          }
        }
        if (anchor) {
          document.head.insertBefore(link, anchor);
        } else {
          document.head.appendChild(link);
        }
        existingByKey.set(key, link);
        addedLinks.push(link);
      }
    }

    const finish = () => {
      if (cancelled) return;
      for (const [key, el] of existingByKey.entries()) {
        if (!desiredMap.has(key)) {
          el.remove();
        }
      }
      // Drop navigation-prefetch hints whose stylesheet is now really mounted.
      document.head
        .querySelectorAll<HTMLLinkElement>(`link[data-provara-prefetch]`)
        .forEach((hint) => {
          const href = hint.getAttribute('href') || '';
          if (href && document.head.querySelector(`link[${LINK_ATTR}][href="${href}"]`)) {
            hint.remove();
          }
        });
      setReadySlug(page.slug);
    };

    if (addedLinks.length === 0) {
      finish();
    } else {
      let remaining = addedLinks.length;
      let done = false;
      const doneOnce = () => {
        if (done) return;
        done = true;
        finish();
      };
      const fallbackTimer = window.setTimeout(doneOnce, 450);
      for (const link of addedLinks) {
        const onSettled = () => {
          remaining -= 1;
          if (remaining <= 0) {
            window.clearTimeout(fallbackTimer);
            doneOnce();
          }
        };
        link.addEventListener('load', onSettled, { once: true });
        link.addEventListener('error', onSettled, { once: true });
      }
      return () => {
        cancelled = true;
        window.clearTimeout(fallbackTimer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [page]);

  return Boolean(page && readySlug === page.slug);
}
