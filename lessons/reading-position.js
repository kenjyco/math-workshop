// If Back reconstructs the document, restore its disclosures before native scroll restoration.
(() => {
  const disclosures = Array.from(document.querySelectorAll('main details[id]'));
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type === 'back_forward' && Array.isArray(history.state?.openDisclosures)) {
    for (const disclosure of disclosures) {
      disclosure.open = history.state.openDisclosures.includes(disclosure.id);
    }
  }
  function rememberDisclosures() {
    const openDisclosures = disclosures.filter(item => item.open).map(item => item.id);
    history.replaceState({...history.state, openDisclosures}, '');
  }
  if (navigation?.type === 'reload' && history.state?.openDisclosures) {
    rememberDisclosures();
  }
  for (const disclosure of disclosures) {
    disclosure.addEventListener('toggle', rememberDisclosures);
  }
})();
