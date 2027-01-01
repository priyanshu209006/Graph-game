(() => {
    const params = new URLSearchParams(location.search);
    if (['mode', 'lesson', 'daily', 'equation'].some(key => params.has(key))) {
        location.replace('/play/' + location.search + location.hash);
    }
})();
