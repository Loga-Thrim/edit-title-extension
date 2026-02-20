// Content script to change page titles based on saved rules
(function() {
  const currentUrl = window.location.href;
  const currentHostname = window.location.hostname;

  // Get rules from storage and apply matching rule
  chrome.storage.sync.get(['titleRules'], (result) => {
    const rules = result.titleRules || [];
    
    for (const rule of rules) {
      if (matchesRule(currentUrl, currentHostname, rule.pattern)) {
        changeTitle(rule.newTitle);
        observeTitleChanges(rule.newTitle);
        if (rule.faviconUrl) {
          changeFavicon(rule.faviconUrl);
        }
        break;
      }
    }
  });

  function matchesRule(url, hostname, pattern) {
    // Support both full URL and hostname matching
    const normalizedPattern = pattern.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    const normalizedHostname = hostname.toLowerCase();
    const normalizedUrl = url.toLowerCase().replace(/^https?:\/\//, '');
    
    return normalizedHostname.includes(normalizedPattern) || 
           normalizedUrl.startsWith(normalizedPattern);
  }

  function changeTitle(newTitle) {
    document.title = newTitle;
  }

  function changeFavicon(faviconUrl) {
    // Remove existing favicons
    const existingIcons = document.querySelectorAll('link[rel*="icon"]');
    existingIcons.forEach(icon => icon.remove());

    // Create new favicon link
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/x-icon';
    link.href = faviconUrl;
    document.head.appendChild(link);

    // Also add as shortcut icon for compatibility
    const shortcutLink = document.createElement('link');
    shortcutLink.rel = 'shortcut icon';
    shortcutLink.href = faviconUrl;
    document.head.appendChild(shortcutLink);
  }

  // Observe title changes (for SPAs that dynamically change titles)
  function observeTitleChanges(newTitle) {
    const titleElement = document.querySelector('title');
    if (titleElement) {
      const observer = new MutationObserver(() => {
        if (document.title !== newTitle) {
          document.title = newTitle;
        }
      });
      observer.observe(titleElement, { childList: true, characterData: true, subtree: true });
    }
  }
})();
