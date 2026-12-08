(function () {
  try {
    var saved = localStorage.getItem('mcg:theme');
    var theme = saved ? JSON.parse(saved) : null;
    if (theme !== 'light' && theme !== 'dark') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    /* storage blocked: keep the default light theme */
  }
})();
