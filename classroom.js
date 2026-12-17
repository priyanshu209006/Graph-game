(() => {
    const button = document.getElementById('print-worksheet');
    if (!button) return;
    button.addEventListener('click', () => window.print());
    button.hidden = false;
})();
