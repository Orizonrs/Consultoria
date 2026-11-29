/* cab-app.js — apoio comum do pack de cartas: espera o cliente, registra ações, cadastra modelos-padrão. */
(function () {
  window.crPronto = function () { return new Promise(function (r) { var t = setInterval(function () { if (window._sb) { clearInterval(t); r(); } }, 40); }); };
  window.logAcao = function (acao, detalhe) { try { if (window._sb) window._sb.rpc('cab_log', { p_acao: acao, p_detalhe: detalhe || null }); } catch (e) {} };
  window.CABApp = {
    // garante que exista ao menos um modelo de cada tipo usado (insere os padrões que faltam)
    seedModelos: async function () {
      var r = await _sb.from('cab_modelos').select('*').order('id'), L = r.data || [];
      for (var i = 0; i < CAB.MODELOS_PADRAO.length; i++) { var m = CAB.MODELOS_PADRAO[i]; if (!L.some(function (x) { return x.tipo === m.tipo; })) await _sb.from('cab_modelos').insert(m); }
      r = await _sb.from('cab_modelos').select('*').order('id'); return r.data || [];
    },
    config: async function () { var r = await _sb.from('cab_config').select('*').order('id').limit(1); return (r.data && r.data[0] && r.data[0].dados) || {}; },
    fmtData: function (iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; }
  };
})();
