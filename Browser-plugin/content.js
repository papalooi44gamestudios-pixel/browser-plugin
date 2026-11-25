function purgeElements() {
  // =========================================================================
  // 1. STATISCHE ELEMENTE, PLAYABLES & AGGRESSIVE WERBE-FILTER
  // =========================================================================
  
  const filterButton = document.querySelector('#filter-button.ytd-search-header-renderer');
  if (filterButton) filterButton.remove();
  
  const aboutResults = document.querySelector('#about-these-results.ytd-search-header-renderer');
  if (aboutResults) aboutResults.remove();
  
  const voiceSearch = document.querySelector('ytd-masthead button[aria-label="Sprachsuche verwenden"]');
  if (voiceSearch) {
    const renderer = voiceSearch.closest('ytd-button-renderer');
    if (renderer) renderer.remove();
  }
  
  // Aggressive Ad- & Promo-Selektoren Liste (inkl. Playables-Container)
  const adSelectors = [
    'ytd-in-feed-ad-layout-renderer',
    'ytd-ad-slot-renderer',
    '.ytd-in-feed-ad-layout-renderer',
    'ytd-promoted-sparkles-web-renderer',
    'ytd-banner-promo-renderer',
    'ytd-statement-banner-renderer',
    'ytd-primetime-promo-renderer',
    'ytd-playables-shelf-renderer'
  ];
  document.querySelectorAll(adSelectors.join(',')).forEach(ad => ad.remove());

  // Playables als Feed-Shelves herausfiltern
  document.querySelectorAll('ytd-rich-shelf-renderer').forEach(shelf => {
    const title = shelf.querySelector('#title-text, #title');
    if (title && title.textContent.toLowerCase().includes('playables')) {
      shelf.remove();
    }
  });

  // =========================================================================
  // 2. SUCHKORREKTUREN
  // =========================================================================
  
  document.querySelectorAll('yt-search-query-correction, yt-did-you-mean-renderer').forEach(box => box.remove());

  // =========================================================================
  // 3. SEITENLEISTE (Playlists bleiben erhalten)
  // =========================================================================

  const sidebarLinks = document.querySelectorAll('ytd-guide-entry-renderer a, ytd-mini-guide-entry-renderer a');
  sidebarLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    const text = link.textContent ? link.textContent.toLowerCase().trim() : '';
    if (href.includes('/shorts') || text === 'shorts' || text === 'downloads') {
      const entry = link.closest('ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer');
      if (entry) entry.remove();
    }
  });

  const sidebarSections = document.querySelectorAll('ytd-guide-section-renderer');
  sidebarSections.forEach((section) => {
    const header = section.querySelector('#header, .style-scope ytd-guide-section-renderer, h3');
    if (header && header.textContent) {
      const headerText = header.textContent.toLowerCase().trim();
      if ((headerText.includes('entdecken') || headerText.includes('mehr von youtube') || headerText.includes('explore')) &&
          !headerText.includes('bibliothek') && !headerText.includes('verlauf')) {
        section.remove();
      }
    }
  });

  const footer = document.querySelector('#footer.style-scope ytd-guide-renderer');
  if (footer) footer.remove();

  // =========================================================================
  // 4. SUCHSEITE & HOME-FEED
  // =========================================================================

  document.querySelectorAll('grid-shelf-view-model, ytd-reel-shelf-renderer').forEach(shelf => {
    if (shelf.textContent.toLowerCase().includes('shorts')) shelf.remove();
  });

  document.querySelectorAll('ytd-rich-item-renderer, ytd-video-renderer').forEach(item => {
    const content = item.querySelector('#content');
    if (content && content.children.length === 0 && content.textContent.trim() === '') {
      item.remove();
      return;
    }
    const itemText = item.textContent ? item.textContent.toLowerCase() : '';
    if ((itemText.includes('shorts') && !itemText.includes('abonnements')) || item.querySelector('a[href*="/shorts/"]')) {
      item.remove();
    }
  });

  document.querySelectorAll('yt-chip-cloud-chip-renderer').forEach(chip => {
    if (chip.textContent.toLowerCase().trim() === 'shorts') chip.remove();
  });

  // =========================================================================
  // 5. VIDEO-PAGE (KI-Zusammenfassungen & AI Overviews)
  // =========================================================================

  // 1. Ältere und Standard-Sektionen (sofern kein Kapitel)
  document.querySelectorAll('ytd-expandable-metadata-renderer').forEach(block => {
    const blockText = block.textContent.toLowerCase();
    if (!blockText.includes('kapitel') && !blockText.includes('chapters')) {
      if (blockText.includes('ki-generiert') || blockText.includes('zusammenfassung') || blockText.includes('overview') || blockText.includes('ai-generated')) {
        block.remove();
      }
    }
  });

  // 2. Neuere YouTube AI-Summary Blöcke & Boxen
  const aiSelectors = [
    'ytd-ai-summary-renderer',
    'ytd-structured-description-summary-renderer',
    '[target-id="video-ai-summary"]',
    '#ai-summary-box'
  ];
  document.querySelectorAll(aiSelectors.join(',')).forEach(el => el.remove());

  // 3. Generische Textprüfung in Beschreibungs-Containern
  document.querySelectorAll('ytd-structured-description-content-renderer #items > *').forEach(item => {
    const text = item.textContent.toLowerCase();
    if ((text.includes('ki-generierte zusammenfassung') || text.includes('ai-generated summary') || text.includes('zusammenfassung anzeigen')) && !text.includes('kapitel')) {
      item.remove();
    }
  });
}

// Initialisierung & Überwachung
const safetyTimer = setInterval(purgeElements, 500);

if (document.body) {
  const observer = new MutationObserver(purgeElements);
  observer.observe(document.body, { childList: true, subtree: true });
} else {
  document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(purgeElements);
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

window.addEventListener('yt-navigate-finish', purgeElements);
window.addEventListener('yt-page-data-updated', purgeElements);
window.addEventListener('load', purgeElements);

purgeElements();
