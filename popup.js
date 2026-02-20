document.addEventListener('DOMContentLoaded', () => {
  const patternInput = document.getElementById('pattern');
  const newTitleInput = document.getElementById('newTitle');
  const faviconUrlInput = document.getElementById('faviconUrl');
  const addRuleBtn = document.getElementById('addRule');
  const rulesList = document.getElementById('rulesList');
  const noRulesMsg = document.getElementById('noRules');

  // Load and display existing rules
  loadRules();

  // Add new rule
  addRuleBtn.addEventListener('click', () => {
    const pattern = patternInput.value.trim();
    const newTitle = newTitleInput.value.trim();
    const faviconUrl = faviconUrlInput.value.trim();

    if (!pattern || !newTitle) {
      alert('Please fill in URL Pattern and New Title');
      return;
    }

    chrome.storage.sync.get(['titleRules'], (result) => {
      const rules = result.titleRules || [];
      
      // Check for duplicate pattern
      const existingIndex = rules.findIndex(r => r.pattern.toLowerCase() === pattern.toLowerCase());
      if (existingIndex !== -1) {
        rules[existingIndex].newTitle = newTitle;
        rules[existingIndex].faviconUrl = faviconUrl || null;
      } else {
        rules.push({ pattern, newTitle, faviconUrl: faviconUrl || null });
      }

      chrome.storage.sync.set({ titleRules: rules }, () => {
        patternInput.value = '';
        newTitleInput.value = '';
        faviconUrlInput.value = '';
        loadRules();
      });
    });
  });

  function loadRules() {
    chrome.storage.sync.get(['titleRules'], (result) => {
      const rules = result.titleRules || [];
      rulesList.innerHTML = '';

      if (rules.length === 0) {
        noRulesMsg.style.display = 'block';
        return;
      }

      noRulesMsg.style.display = 'none';

      rules.forEach((rule, index) => {
        const ruleItem = document.createElement('div');
        ruleItem.className = 'rule-item';
        const faviconHtml = rule.faviconUrl 
          ? `<div class="rule-favicon">🖼️ ${escapeHtml(rule.faviconUrl)}</div>` 
          : '';
        ruleItem.innerHTML = `
          <div class="rule-info">
            <div class="rule-pattern">${escapeHtml(rule.pattern)}</div>
            <div class="rule-title">→ ${escapeHtml(rule.newTitle)}</div>
            ${faviconHtml}
          </div>
          <button class="btn-delete" data-index="${index}">Delete</button>
        `;
        rulesList.appendChild(ruleItem);
      });

      // Add delete event listeners
      document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const index = parseInt(e.target.dataset.index);
          deleteRule(index);
        });
      });
    });
  }

  function deleteRule(index) {
    chrome.storage.sync.get(['titleRules'], (result) => {
      const rules = result.titleRules || [];
      rules.splice(index, 1);
      chrome.storage.sync.set({ titleRules: rules }, () => {
        loadRules();
      });
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
