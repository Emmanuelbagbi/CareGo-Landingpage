import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PAGE_LOADERS, type ProvaraPageData } from '../routes/pageRegistry';
import { usePageAssets } from '../hooks/usePageAssets';
import { useElementorInteractions } from '../hooks/useElementorInteractions';
import { DEFAULT_PROVARA_QR, ProvaraQrModal } from './ProvaraQrModal';
import { ElementorPopupOverlay } from './ElementorPopupOverlay';
import { ScrollToTopButton } from './ScrollToTopButton';

interface ProvaraPageProps {
  slug: string;
}

const pageCache = new Map<string, ProvaraPageData>();

export function ProvaraPage({ slug }: ProvaraPageProps) {
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);

  const [pageData, setPageData] = useState<ProvaraPageData | null>(() => pageCache.get(slug) ?? null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState(DEFAULT_PROVARA_QR);
  const [activePopupId, setActivePopupId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setActivePopupId(null);
    setQrModalOpen(false);

    const cached = pageCache.get(slug);
    if (cached) {
      setPageData(cached);
      return;
    }

    const loader = PAGE_LOADERS[slug];
    if (!loader) return;

    loader().then((mod) => {
      pageCache.set(slug, mod.default);
      if (active) setPageData(mod.default);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  const stylesReady = usePageAssets(pageData);

  // Scroll to top or hash anchor cleanly on route change
  useEffect(() => {
    if (!pageData) return;
    if (location.hash) {
      const id = location.hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, location.hash, pageData?.slug]);

  const handleOpenQrModal = useCallback((url?: string) => {
    setActivePopupId(null);
    setQrUrl(url || DEFAULT_PROVARA_QR);
    setQrModalOpen(true);
  }, []);

  const handleCloseQrModal = useCallback(() => {
    setQrModalOpen(false);
  }, []);

  const handleOpenPopup = useCallback((popupId: string) => {
    setQrModalOpen(false);
    setActivePopupId(popupId);
  }, []);

  const handleClosePopup = useCallback(() => {
    setActivePopupId(null);
  }, []);

  useElementorInteractions({
    containerRef,
    page: pageData,
    stylesReady,
    onOpenQrModal: handleOpenQrModal,
    onOpenPopup: handleOpenPopup,
    onClosePopup: handleClosePopup,
  });

  const activePopup = useMemo(() => {
    if (!activePopupId || !pageData) return null;
    return pageData.popups.find((p) => p.id === activePopupId) ?? null;
  }, [activePopupId, pageData]);

  const combinedMarkup = useMemo(() => {
    if (!pageData) return '';
    return `${pageData.headerHtml}\n${pageData.pageHtml}`;
  }, [pageData]);

  if (!pageData) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: '"Work Sans", sans-serif',
          color: '#1C4B42',
        }}
      >
        Loading Provara...
      </div>
    );
  }

  return (
    <>
      <div id="top" />
      <div
        ref={containerRef}
        key={pageData.slug}
        data-provara-route={pageData.route}
        style={{ opacity: stylesReady ? 1 : 0, transition: 'opacity 120ms ease' }}
        dangerouslySetInnerHTML={{ __html: combinedMarkup }}
      />
      <ScrollToTopButton />
      <ElementorPopupOverlay
        popup={activePopup}
        onClose={handleClosePopup}
        onOpenQrModal={handleOpenQrModal}
      />
      <ProvaraQrModal
        isOpen={qrModalOpen}
        qrUrl={qrUrl}
        onClose={handleCloseQrModal}
      />
    </>
  );
}
