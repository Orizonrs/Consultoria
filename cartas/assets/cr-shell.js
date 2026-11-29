/** cr-shell.js — menu único (RT-04), no padrão do disc-admin: tema claro/escuro, recolher e rodapé do usuário */
(function () {
  var MENU = [
    { n: 'Principal', si: '🏠', items: [['index.html', '🏠', 'Painel Geral']] },
    { n: 'Automático', si: '⚡', z: 'auto', items: [
      ['index-contratos.html', '📁', 'Painel de Contratos'],
      ['novo-contrato.html', '➕', 'Novo Contrato (TCE / CLT)'],
      ['index-contratos.html#aguardando', '⏳', 'Aguardando assinatura'],
      ['index-contratos.html#assinados', '✅', 'Assinados (arquivo)'],
      ['vencimentos.html', '🗓️', 'Vencimentos'],
      ['empresas.html', '🏢', 'Empresas'],
      ['instituicoes.html', '🎓', 'Instituições'],
      ['candidatos.html', '🧑‍🎓', 'Candidatos']] },
    { n: 'Manual · Painel', si: '✋', z: 'manual', items: [
      ['index-cartas.html', '📋', 'Painel de Cartas'],
      ['assinar-carta.html', '✍️', 'Carta + Assinatura']] },
    { n: 'Banco', si: '🏦', z: 'manual', items: [
      ['nova-carta.html?tipo=carta_abertura_conta', '🏦', 'Abertura de Conta']] },
    { n: 'Cartas e Atestados', si: '⭐', z: 'manual', items: [
      ['nova-carta.html?tipo=carta_recomendacao', '⭐', 'Carta de Recomendação'],
      ['nova-carta.html?tipo=carta_atestado', '📝', 'Atestado']] },
    { n: 'Estágio', si: '🎓', z: 'manual', items: [
      ['nova-carta.html?tipo=tce', '📑', 'TCE'],
      ['nova-carta.html?tipo=carta_recesso', '🏖️', 'Recesso'],
      ['nova-carta.html?tipo=carta_cancelamento', '❌', 'Cancelamento']] },
    { n: 'Conta', si: '⚙️', items: [['historico.html', '🕘', 'Histórico de acessos'], ['configuracoes.html', '⚙️', 'Configurações']] }
  ];
  var SUN = '<svg class="ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg class="ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var H = location.hash;
  function act(u) {
    var p = u.split('#'), h = p[1] ? '#' + p[1] : '', q = p[0].split('?'), qs = q[1] || '';
    if (q[0] !== page) return false;
    if (qs) { var want = (qs.match(/tipo=(\w+)/) || [])[1], cur = (location.search.match(/[?&]tipo=(\w+)/) || [])[1] || 'carta_recomendacao'; return want === cur; }
    return h ? H === h : (H !== '#aguardando' && H !== '#assinados');
  }
  var ALIAS = { 'novo-movimento.html': 'index-contratos.html', 'visualizar-assinado.html': 'index-contratos.html', 'anexos.html': 'index-contratos.html', 'visualizar.html': 'nova-carta.html' };
  var page = location.pathname.split('/').pop() || 'index.html'; page = ALIAS[page] || page; if (page === 'index-contratos.html' && /anexos\.html$/.test(location.pathname) && /[?&]carta=/.test(location.search)) page = 'index-cartas.html';
  function theme(t) { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('cr_theme', t); localStorage.setItem('orizon_tema', t); } catch (e) {} }
  var saved = 'dark'; try { saved = localStorage.getItem('cr_theme') || localStorage.getItem('orizon_tema') || 'dark'; } catch (e) {}
  document.documentElement.setAttribute('data-theme', saved);
  window.toggleTheme = function () { theme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); };
  function render() {
    H = location.hash;
    var el = document.querySelector('aside.sidebar'); if (!el) return;
    var h = '<div class="sb-head"><div class="sb-logo-ico"><img src="' + (window.CR_BRAND ? CR_BRAND.logo : '') + '" alt="Orizon Consultoria e Gestão"/></div>' +
      '<div class="sb-logo-txt"><div class="sb-logo-name"><span>Orizon</span></div><div class="sb-logo-sub">Documentos</div></div>' +
      '<button type="button" class="theme-toggle theme-toggle-side" onclick="toggleTheme()" title="Alternar modo claro/escuro" aria-label="Alternar modo claro/escuro">' + SUN + MOON + '</button>' +
      '<button type="button" class="sb-close" onclick="closeSidebar()" aria-label="Fechar menu">✕</button></div><nav class="sb-nav" id="sbNav">';
    var zona = '';
    MENU.forEach(function (g) { if (g.z && g.items.some(function (i) { return i[0].split('#')[0].split('?')[0] === page; })) zona = g.z; });
    if (zona) document.documentElement.setAttribute('data-zone', zona); else document.documentElement.removeAttribute('data-zone');
    MENU.forEach(function (g) {
      h += '<div class="sb-sec-label"><span class="sb-sec-ico">' + g.si + '</span> ' + g.n + '</div>';
      g.items.forEach(function (i) {
        h += '<a class="sb-item' + (act(i[0]) ? ' active' : '') + '" href="' + i[0] + '" title="' + i[2] + '" data-tip="' + i[2] + '"><span class="sb-ico">' + i[1] + '</span><span class="sb-txt">' + i[2] + '</span></a>';
      });
    });
    h += '</nav><button class="sb-toggle" id="sbToggle" type="button" onclick="toggleSidebarCollapse()" title="Recolher menu" aria-label="Recolher menu">◀</button>' +
      '<div class="sb-foot"><div class="sb-user"><div class="sb-ava" id="sb-av-init">OR</div><div class="sb-user-info"><div class="sb-user-name" id="user-nome">—</div><div class="sb-user-role">Orizon Documentos</div><span id="user-email"></span></div>' +
      '<button class="btn-sair" type="button" onclick="doLogout()" title="Sair" aria-label="Sair da conta">⏻</button></div></div>';
    el.innerHTML = h; colapsar(document.documentElement.classList.contains('sb-collapsed'));
    var tbR = document.querySelector('.topbar .tb-right') || document.querySelector('.topbar');
    if (tbR && !document.getElementById('crThemeTop')) { var tb = document.createElement('button'); tb.type = 'button'; tb.id = 'crThemeTop'; tb.className = 'theme-toggle theme-toggle-top'; tb.title = 'Alternar modo claro/escuro'; tb.setAttribute('aria-label', 'Alternar modo claro/escuro'); tb.onclick = function () { toggleTheme(); }; tb.innerHTML = SUN + MOON; tbR.appendChild(tb); }
    var tbL = document.querySelector('.topbar .tb-left') || document.querySelector('.topbar');
    var velho = document.querySelector('.topbar .zone-pill'); if (velho) velho.parentNode.removeChild(velho);
    if (tbL && zona) { var pill = document.createElement('span'); pill.className = 'zone-pill z-' + zona; pill.textContent = zona === 'auto' ? '⚡ AUTOMÁTICO' : '✋ MANUAL'; tbL.appendChild(pill); }
    var t = setInterval(async function () {
      if (!window._sb) return; clearInterval(t);
      try { var r = await window._sb.auth.getUser(); if (r.data.user && window.populateUser) populateUser(r.data.user); } catch (e) { console.error('cr-shell', e); }
    }, 80);
  }
  function colapsar(v) { document.documentElement.classList.toggle('sb-collapsed', v); var b = document.getElementById('sbToggle'); if (b) { b.textContent = v ? '▶' : '◀'; b.title = v ? 'Expandir menu' : 'Recolher menu'; b.setAttribute('aria-label', b.title); } try { localStorage.setItem('cr_sb_collapsed', v ? '1' : '0'); } catch (e) {} }
  window.toggleSidebarCollapse = function () { colapsar(!document.documentElement.classList.contains('sb-collapsed')); };
  try { if (localStorage.getItem('cr_sb_collapsed') === '1') document.documentElement.classList.add('sb-collapsed'); } catch (e) {}
  window.crShellRender = render;
  window.addEventListener('hashchange', render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
