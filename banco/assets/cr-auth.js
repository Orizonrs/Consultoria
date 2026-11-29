/** cr-auth.js — cliente único (Supabase real ou modo demonstração) + proteção de páginas */
(function () {
  var C = window.CR_CONFIG || {};
  if (C.DEMO || !C.SB_URL) { window._sb = window.CABDemo.client(); }
  else if (window.supabase) { window._sb = window.supabase.createClient(C.SB_URL, C.SB_KEY); }
  else { document.addEventListener('DOMContentLoaded', function () { document.body.insertAdjacentHTML('afterbegin', '<div style="background:#b91c1c;color:#fff;padding:.7rem 1rem;font:600 14px sans-serif">Não foi possível carregar o Supabase (sem internet ou bloqueio do CDN). Recarregue a página.</div>'); }); return; }
  (async function () {
    var r = await window._sb.auth.getSession(), session = r.data && r.data.session;
    if (/login\.html$/.test(location.pathname)) { if (session) location.replace('index.html'); return; }
    if (!session) location.replace('login.html?next=' + encodeURIComponent((location.pathname.split('/').pop() || 'index.html') + location.search));
  })();
})();
