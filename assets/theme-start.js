// Apply the existing preference before styles and first paint.
try {
 if (JSON.parse(localStorage.getItem('nova:v1:theme')) === 'light') {
  document.documentElement.dataset.theme='light';
  document.querySelector('meta[name=color-scheme]').content='light';
  document.querySelector('meta[name=theme-color]').content='#eef6f6';
 }
} catch { /* The HTML defaults to dark even if storage is blocked. */ }
