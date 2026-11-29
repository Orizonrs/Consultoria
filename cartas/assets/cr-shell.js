/** cr-shell.js — menu único (RT-04), tema claro/escuro e rodapé do usuário */
(function () {
  var MENU = [
    { g: 'Visão geral', items: [['index.html', '🏠', 'Painel Geral']] },
    { g: 'Contratos digitais', z: 'auto', zn: 'AUTOMÁTICO', zi: '⚡', zs: 'Contratos digitais · assinatura e envio online', items: [
      ['index-contratos.html', '📁', 'Painel de Contratos'],
      ['novo-contrato.html', '➕', 'Novo Contrato (TCE / CLT)'],
      ['index-contratos.html#aguardando', '⏳', 'Aguardando assinatura'],
      ['index-contratos.html#assinados', '✅', 'Assinados (arquivo)'],
      ['vencimentos.html', '🗓️', 'Vencimentos'],
      ['empresas.html', '🏢', 'Empresas'],
      ['instituicoes.html', '🎓', 'Instituições'],
      ['candidatos.html', '🧑‍🎓', 'Candidatos']] },
    { g: 'Cartas e documentos', z: 'manual', zn: 'MANUAL', zi: '✋', zs: 'Cartas e documentos · você gera e entrega', items: [
      ['index-cartas.html', '📋', 'Painel de Cartas'],
      ['nova-carta.html', '✉️', 'Nova Carta'],
      ['assinar-carta.html', '✍️', 'Carta + Assinatura']] },
    { g: 'Conta', items: [['historico.html', '🕘', 'Histórico de acessos'], ['configuracoes.html', '⚙️', 'Configurações']] }
  ];
  var H = location.hash;
  function act(u) { var p = u.split('#'), h = p[1] ? '#' + p[1] : ''; if (p[0] !== page) return false; return h ? H === h : (H !== '#aguardando' && H !== '#assinados'); }
  var ALIAS = { 'novo-movimento.html': 'index-contratos.html', 'visualizar-assinado.html': 'index-contratos.html', 'anexos.html': 'index-contratos.html', 'visualizar.html': 'nova-carta.html' };
  var page = location.pathname.split('/').pop() || 'index.html'; page = ALIAS[page] || page; if (page === 'index-contratos.html' && /anexos\.html$/.test(location.pathname) && /[?&]carta=/.test(location.search)) page = 'index-cartas.html';
  function theme(t) { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('cr_theme', t); localStorage.setItem('orizon_tema', t); } catch (e) {} }
  var saved = 'dark'; try { saved = localStorage.getItem('cr_theme') || localStorage.getItem('orizon_tema') || 'dark'; } catch (e) {}
  document.documentElement.setAttribute('data-theme', saved);
  window.toggleTheme = function () {
    var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; theme(t);
    var b = document.getElementById('crThemeBtn'); if (b) b.textContent = t === 'light' ? '🌙 Modo escuro' : '☀️ Modo claro';
  };
  function render() {
    H = location.hash;
    var el = document.querySelector('aside.sidebar'); if (!el) return;
    var h = '<div class="sb-head"><div class="sb-logo"><img src="' + (window.CR_BRAND ? CR_BRAND.logo : '') + '" alt="Orizon Consultoria e Gestão"/></div><div><div class="sb-name">Orizon <em>Consultoria e Gestão</em></div><div class="sb-sub">Documentos</div></div><div class="sb-head-btns"><button type="button" class="theme-toggle theme-toggle-side" onclick="toggleTheme()" title="Alternar modo claro/escuro" aria-label="Alternar modo claro/escuro"><svg class="ico-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="ico-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button><button type="button" class="sb-collapse" id="sbCollapse" onclick="toggleSidebarCollapse()" title="Recolher menu" aria-label="Recolher menu">◀</button></div></div><nav class="sb-nav">';
    var zona = '';
    MENU.forEach(function (g) { if (g.z && g.items.some(function (i) { return i[0].split('#')[0] === page; })) zona = g.z; });
    if (zona) document.documentElement.setAttribute('data-zone', zona); else document.documentElement.removeAttribute('data-zone');
    MENU.forEach(function (g) {
      var itens = '';
      g.items.forEach(function (i) { itens += '<a class="sb-item' + (act(i[0]) ? ' active' : '') + '" href="' + i[0] + '"><span class="sb-ico">' + i[1] + '</span><span class="sb-txt">' + i[2] + '</span></a>'; });
      if (g.z) {
        // Zona AUTOMÁTICO / MANUAL: bloco próprio, com cor e cabeçalho (separação visual forte)
        h += '<div class="sb-zone z-' + g.z + '"><div class="sb-zhead"><span class="sb-zico">' + g.zi + '</span><div><div class="sb-zname">' + g.zn + '</div><div class="sb-zsub">' + g.zs + '</div></div></div>' + itens + '</div>';
      } else {
        h += '<div class="sb-sep">' + g.g + '</div>' + itens;
      }
    });
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    h += '</nav><div class="sb-foot"><div class="sb-foot-user"><div class="sb-av" id="sb-av-init">OR</div><div class="sb-user-info"><div class="sb-uname" id="user-nome">—</div><div class="sb-uemail" id="user-email">—</div></div></div>' +
      '<button class="sb-theme" id="crThemeBtn" onclick="toggleTheme()">' + (light ? '🌙 Modo escuro' : '☀️ Modo claro') + '</button>' +
      '<button class="sb-logout" onclick="doLogout()" title="Sair"><span class="sb-logout-ico">⏻</span> Sair da conta</button></div>';
    el.innerHTML = h; colapsar(document.documentElement.classList.contains('sb-collapsed'));
    var tbR = document.querySelector('.topbar .tb-right') || document.querySelector('.topbar');
    if (tbR && !document.getElementById('crThemeTop')) { var tb = document.createElement('button'); tb.type = 'button'; tb.id = 'crThemeTop'; tb.className = 'theme-toggle theme-toggle-top'; tb.title = 'Alternar modo claro/escuro'; tb.setAttribute('aria-label', 'Alternar modo claro/escuro'); tb.onclick = function () { toggleTheme(); }; tb.innerHTML = '<svg class="ico-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="ico-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'; tbR.appendChild(tb); }
    var tbL = document.querySelector('.topbar .tb-left') || document.querySelector('.topbar');
    var velho = document.querySelector('.topbar .zone-pill'); if (velho) velho.parentNode.removeChild(velho);
    if (tbL && zona) { var pill = document.createElement('span'); pill.className = 'zone-pill z-' + zona; pill.textContent = zona === 'auto' ? '⚡ AUTOMÁTICO' : '✋ MANUAL'; tbL.appendChild(pill); }
    var t = setInterval(async function () {
      if (!window._sb) return; clearInterval(t);
      try { var r = await window._sb.auth.getUser(); if (r.data.user && window.populateUser) populateUser(r.data.user); } catch (e) { console.error('cr-shell', e); }
    }, 80);
  }
  function colapsar(v) { document.documentElement.classList.toggle('sb-collapsed', v); var b = document.getElementById('sbCollapse'); if (b) { b.textContent = v ? '▶' : '◀'; b.title = v ? 'Expandir menu' : 'Recolher menu'; } try { localStorage.setItem('cr_sb_collapsed', v ? '1' : '0'); } catch (e) {} }
  window.toggleSidebarCollapse = function () { colapsar(!document.documentElement.classList.contains('sb-collapsed')); };
  try { if (localStorage.getItem('cr_sb_collapsed') === '1') document.documentElement.classList.add('sb-collapsed'); } catch (e) {}
  window.addEventListener('hashchange', render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
