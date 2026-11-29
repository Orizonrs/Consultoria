/* dp-charts.js — gráficos em SVG puro (sem biblioteca). Cores vêm das variáveis do tema (claro/escuro).
   Inclui o painel de cada tela (DPDash): é injetado automaticamente após DP.init(). */
const DPChart = (() => {
  const COL = ['var(--accent)','var(--purple)','var(--orange)','var(--green)','var(--cyan)','var(--red)'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const empty = (el, msg) => { el.innerHTML = `<div class="empty"><span class="ico">📊</span><p>${msg || 'Sem dados para exibir'}</p></div>`; };
  const legend = (d, fmt) => `<div class="ch-legend">${d.map((x,i)=>`<div class="ch-li"><i style="background:${COL[i%COL.length]}"></i><span>${esc(x.label)}</span><b>${fmt?fmt(x.value):x.value}</b></div>`).join('')}</div>`;

  function donut(el, d, o = {}) {
    d = d.filter(x => x.value > 0); const tot = d.reduce((s,x)=>s+x.value,0);
    if (!tot) return empty(el, o.empty);
    const r = 52, c = 2*Math.PI*r; let off = 0;
    const arcs = d.map((x,i) => { const len = x.value/tot*c, s = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${COL[i%COL.length]}" stroke-width="18" stroke-dasharray="${len} ${c-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(x.label)}: ${o.fmt?o.fmt(x.value):x.value} (${(x.value/tot*100).toFixed(1)}%)</title></circle>`; off += len; return s; }).join('');
    const ctr = String(o.center ?? tot);
    el.innerHTML = `<div class="ch-donut"><svg viewBox="0 0 140 140" role="img"><circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--card3)" stroke-width="18"/>${arcs}
      <text x="70" y="68" text-anchor="middle" font-size="${ctr.length>7?11:17}" font-weight="800" fill="var(--text)">${esc(ctr)}</text>
      <text x="70" y="84" text-anchor="middle" font-size="8" fill="var(--muted)">${esc(o.sub || '')}</text></svg>${legend(d, o.fmt)}</div>`;
  }

  function bars(el, d, o = {}) {
    if (!d.length || !d.some(x=>x.value>0)) return empty(el, o.empty);
    const max = Math.max(...d.map(x=>x.value)) || 1;
    el.innerHTML = `<div class="ch-bars">${d.map((x,i)=>`<div class="ch-br"><span class="ch-bl" title="${esc(x.label)}">${esc(x.label)}</span>
      <div class="ch-bt"><div style="width:${Math.max(2,x.value/max*100)}%;background:${COL[(o.mono?0:i)%COL.length]}"></div></div><b>${o.fmt?o.fmt(x.value):x.value}</b></div>`).join('')}</div>`;
  }

  /* colunas verticais */
  function cols(el, d, o = {}) {
    if (!d.length || !d.some(x=>x.value>0)) return empty(el, o.empty);
    const W=560,H=210,L=40,R=10,T=18,B=30, max=o.axis?Math.max(...d.map(x=>x.value))*1.15||1:Math.max(2,Math.ceil(Math.max(...d.map(x=>x.value))*1.15)), n=d.length, bw=(W-L-R)/n;
    const y = v => T+(H-T-B)*(1-v/max);
    const grid = [0,.5,1].map(f=>{const v=max*f,yy=y(v);return `<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="var(--border)" stroke-width=".6"/><text x="${L-5}" y="${yy+3}" text-anchor="end" font-size="9" fill="var(--muted)">${o.axis?o.axis(v):Math.round(v)}</text>`;}).join('');
    const bs = d.map((x,i)=>{const h=(H-B)-y(x.value), bx=L+i*bw+bw*0.18, w=bw*0.64, c=COL[(o.mono?0:i)%COL.length];
      return `<rect x="${bx}" y="${y(x.value)}" width="${w}" height="${Math.max(h,0)}" rx="3" fill="${c}"><title>${esc(x.label)}: ${o.fmt?o.fmt(x.value):x.value}</title></rect>
      ${x.value>0?`<text x="${bx+w/2}" y="${y(x.value)-4}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--text2)">${o.fmt?o.fmt(x.value):x.value}</text>`:''}
      <text x="${bx+w/2}" y="${H-12}" text-anchor="middle" font-size="9" fill="var(--muted)">${esc(x.label)}</text>`;}).join('');
    el.innerHTML = `<svg class="ch-line" viewBox="0 0 ${W} ${H}" role="img">${grid}${bs}</svg>`;
  }

  function line(el, labels, vals, o = {}) {
    if (!vals.some(v=>v>0)) return empty(el, o.empty);
    const W=o.W||560,H=o.H||210,L=52,R=12,T=14,B=28, max=Math.max(...vals)*1.1, min=0;
    const x = i => L+(W-L-R)*i/Math.max(vals.length-1,1), y = v => T+(H-T-B)*(1-(v-min)/(max-min));
    const pts = vals.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
    const grid = [0,.25,.5,.75,1].map(f => { const v=max*f, yy=y(v); return `<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="var(--border)" stroke-width=".6"/><text x="${L-6}" y="${yy+3}" text-anchor="end" font-size="9" fill="var(--muted)">${o.fmt?o.fmt(v):Math.round(v)}</text>`; }).join('');
    const xl = labels.map((l,i)=>`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="9" fill="var(--muted)">${esc(l)}</text>`).join('');
    const dots = vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="var(--accent)"><title>${esc(labels[i])}: ${o.fmt?o.fmt(v):v}</title></circle>`).join('');
    el.innerHTML = `<svg class="ch-line" viewBox="0 0 ${W} ${H}" role="img">${grid}${xl}<polygon points="${L},${y(0)} ${pts} ${W-R},${y(0)}" fill="var(--accent)" opacity=".12"/><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>${dots}</svg>`;
  }

  /* medidor semicircular: pct 0-100 */
  function gauge(el, pct, o = {}) {
    pct = Math.max(0, Math.min(100, pct||0));
    const r=60, c=Math.PI*r, len=c*pct/100;
    el.innerHTML = `<div class="ch-gauge"><svg viewBox="0 0 150 90" role="img"><path d="M15 75 A60 60 0 0 1 135 75" fill="none" stroke="var(--card3)" stroke-width="16" stroke-linecap="round"/>
      <path d="M15 75 A60 60 0 0 1 135 75" fill="none" stroke="${o.color||'var(--accent)'}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${len} ${c}"/>
      <text x="75" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="var(--text)">${pct.toFixed(0)}%</text></svg>
      <div class="ch-gl">${esc(o.label||'')}</div></div>`;
  }
  return { donut, bars, cols, line, gauge };
})();

/* ───────── Painéis por tela ───────── */
const DPDash = (() => {
  const brl = v => Fmt.brl(v), k = v => v>=1000 ? 'R$ '+(v/1000).toFixed(v>=10000?0:1).replace('.',',')+'k' : 'R$ '+Math.round(v);
  const MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const sum = (a,f) => a.reduce((s,x)=>s+f(x),0);
  const grp = (a,f,v=()=>1) => { const m={}; a.forEach(x=>{const key=f(x)||'—'; m[key]=(m[key]||0)+v(x);}); return Object.entries(m).map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value); };
  const yrs = d => d ? new Date(d+'T12:00:00') : null;
  const anos = d => { const t=yrs(d); return t ? (Date.now()-t)/31557600000 : null; };
  const bucket = (a, edges, labels, f) => { const r=labels.map(l=>({label:l,value:0})); a.forEach(x=>{const v=f(x); if(v==null) return; let i=edges.findIndex(e=>v<e); if(i<0) i=labels.length-1; r[i].value++;}); return r; };

  /* cria o bloco e devolve {id: elemento} */
  function mount(title, panels, anchorSel) {
    if (document.getElementById('dpCharts')) document.getElementById('dpCharts').remove();
    const wrap = document.createElement('div'); wrap.id = 'dpCharts';
    wrap.innerHTML = `<div class="ch-sec">${title}</div><div class="ch-grid">${panels.map(p=>`<div class="tbl-wrap ${p.wide?'ch-wide':''}"><div class="tbl-hd"><span class="tbl-title">${p.t}</span></div><div class="ch-box" id="ch_${p.id}"></div>${p.note?`<div class="ch-note">${p.note}</div>`:''}</div>`).join('')}</div>`;
    const anchor = anchorSel && document.querySelector(anchorSel);
    if (anchor) anchor.insertAdjacentElement('afterend', wrap);
    else { const c = document.querySelector('.content'); const hd = c && c.querySelector('.sec-hd'); (hd ? hd.insertAdjacentElement('afterend', wrap) : c && c.prepend(wrap)); }
    const q = id => document.getElementById('ch_'+id); return q;
  }

  const pages = {
    index() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'), clt = A.filter(c=>c.tipo==='CLT');
      const bruta = sum(clt,c=>c.salario), enc = Calc.encargosPatronais(bruta);
      const q = mount('📊 Visão gráfica do Departamento Pessoal', [
        {id:'quadro',t:'👥 Composição do Quadro'},
        {id:'custo',t:'💰 Custo Mensal: Salários × Encargos'},
        {id:'depto',t:'🏢 Colaboradores por Departamento'},
        {id:'faixa',t:'💵 Distribuição por Faixa Salarial'},
        {id:'casa',t:'⏳ Tempo de Casa'},
        {id:'adm',t:'📅 Admissões por Ano'},
        {id:'proj',t:'📈 Projeção do Custo da Folha (12 meses)',wide:true,note:'Estimativa: folha CLT + encargos patronais; 13º salário em nov. (1ª parcela) e dez. (2ª).'},
      ], '#kpiCards');
      DPChart.donut(q('quadro'),[{label:'CLT',value:clt.length},{label:'Estagiários',value:A.filter(c=>c.tipo==='Estagiário').length},{label:'Outros',value:A.filter(c=>c.tipo!=='CLT'&&c.tipo!=='Estagiário').length}],{sub:'ativos',empty:'Cadastre colaboradores para ver o quadro'});
      DPChart.donut(q('custo'),[{label:'Salários brutos',value:bruta},{label:'Encargos patronais',value:enc.total}],{center:brl(bruta+enc.total),sub:'custo total/mês',fmt:brl,empty:'Sem folha CLT cadastrada'});
      DPChart.bars(q('depto'),grp(A,c=>c.depto||'Sem depto'),{empty:'Sem colaboradores ativos'});
      DPChart.cols(q('faixa'),bucket(A,[2000,3000,4500,6500,9000],['até 2k','2–3k','3–4,5k','4,5–6,5k','6,5–9k','9k+'],c=>c.salario),{mono:true,empty:'Sem colaboradores ativos'});
      DPChart.cols(q('casa'),bucket(A,[1,2,4,7],['< 1 ano','1–2 anos','2–4 anos','4–7 anos','7+ anos'],c=>anos(c.admissao)),{mono:true,empty:'Sem datas de admissão'});
      const ay = grp(A.filter(c=>c.admissao),c=>c.admissao.slice(0,4)).sort((a,b)=>a.label-b.label);
      DPChart.cols(q('adm'),ay,{mono:true,empty:'Sem datas de admissão'});
      const h=new Date(), lb=[], vl=[];
      for(let i=0;i<12;i++){const m=(h.getMonth()+i)%12; lb.push(MES[m]); let v=bruta+enc.total; if(m===10||m===11) v+=bruta*0.5*(1+enc.total/(bruta||1)); vl.push(v);}
      DPChart.line(q('proj'),lb,vl,{fmt:k,W:1100,H:240,empty:'Sem folha CLT cadastrada'});
    },

    colaboradores() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo');
      const q = mount('📊 Perfil do quadro', [
        {id:'gen',t:'⚧ Gênero'},{id:'esc',t:'🎓 Escolaridade'},{id:'dep',t:'🏢 Por Departamento'},{id:'ec',t:'💍 Estado Civil'}], '.sec-hd');
      DPChart.donut(q('gen'),grp(A,c=>({F:'Feminino',M:'Masculino'}[c.genero]||c.genero||'Não informado')),{sub:'ativos',empty:'Sem colaboradores'});
      DPChart.bars(q('esc'),grp(A,c=>c.escolaridade||'Não informado'),{empty:'Sem colaboradores'});
      DPChart.bars(q('dep'),grp(A,c=>c.depto),{empty:'Sem colaboradores'});
      DPChart.donut(q('ec'),grp(A,c=>c.estadoCivil||'Não informado'),{sub:'ativos',empty:'Sem colaboradores'});
    },

    folha() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo');
      let inss=0,irrf=0,vt=0,liq=0,bruto=0; A.forEach(c=>{const r=Calc.liquido(c,{}); inss+=r.descontos.inss; irrf+=r.descontos.irrf; vt+=r.descontos.vt; liq+=r.liquido; bruto+=r.totalProv;});
      const q = mount('📊 Panorama da folha', [
        {id:'comp',t:'🧾 Para onde vai o bruto'},{id:'top',t:'🏆 Maiores salários'},{id:'dep',t:'🏢 Folha bruta por departamento'},{id:'tipo',t:'📋 Folha por tipo de vínculo'}], '.sec-hd');
      const sobra = Math.max(0, bruto-inss-irrf-vt);
      DPChart.donut(q('comp'),[{label:'Líquido (salário)',value:sobra},{label:'INSS',value:inss},{label:'IRRF',value:irrf},{label:'Desc. VT',value:vt}],{center:brl(bruto),sub:'bruto total',fmt:brl,empty:'Sem colaboradores'});
      DPChart.bars(q('top'),A.slice().sort((a,b)=>b.salario-a.salario).slice(0,6).map(c=>({label:c.nome.split(' ').slice(0,2).join(' '),value:c.salario})),{fmt:brl,mono:true,empty:'Sem colaboradores'});
      DPChart.bars(q('dep'),grp(A,c=>c.depto,c=>c.salario),{fmt:brl,empty:'Sem colaboradores'});
      DPChart.donut(q('tipo'),grp(A,c=>c.tipo,c=>c.salario),{fmt:brl,center:brl(sum(A,c=>c.salario)),sub:'folha bruta',empty:'Sem colaboradores'});
    },

    fgts() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'&&c.tipo==='CLT'), mes = sum(A,c=>Calc.fgts(c.salario));
      const q = mount('📊 FGTS em gráficos', [
        {id:'dep',t:'🏢 FGTS mensal por departamento'},{id:'top',t:'👤 FGTS por colaborador'},
        {id:'acc',t:'📈 Depósitos acumulados (12 meses)',wide:true,note:'Projeção simples: depósito mensal atual × meses; não inclui rendimento (TR + 3% a.a.).'}], '.sec-hd');
      DPChart.bars(q('dep'),grp(A,c=>c.depto,c=>Calc.fgts(c.salario)),{fmt:brl,empty:'Sem CLT ativo'});
      DPChart.bars(q('top'),A.map(c=>({label:c.nome.split(' ').slice(0,2).join(' '),value:Calc.fgts(c.salario)})).sort((a,b)=>b.value-a.value).slice(0,6),{fmt:brl,mono:true,empty:'Sem CLT ativo'});
      const h=new Date(); DPChart.line(q('acc'),Array.from({length:12},(_,i)=>MES[(h.getMonth()+i)%12]),Array.from({length:12},(_,i)=>mes*(i+1)),{fmt:k,W:1100,H:240,empty:'Sem CLT ativo'});
    },

    decimo() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'&&c.tipo==='CLT'), tot = sum(A,c=>c.salario);
      const q = mount('📊 Provisão do 13º salário', [
        {id:'par',t:'💳 Parcelas do 13º (estimativa)'},{id:'dep',t:'🏢 13º bruto por departamento'}], '.sec-hd');
      DPChart.donut(q('par'),[{label:'1ª parcela (nov.)',value:tot/2},{label:'2ª parcela (dez.)',value:tot/2}],{center:brl(tot),sub:'13º bruto total',fmt:brl,empty:'Sem CLT ativo'});
      DPChart.bars(q('dep'),grp(A,c=>c.depto,c=>c.salario),{fmt:brl,empty:'Sem CLT ativo',});
    },

    ferias() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'), F = DP.getFerias();
      const q = mount('📊 Férias em gráficos', [
        {id:'st',t:'📌 Programações por status'},{id:'mes',t:'📅 Férias programadas por mês de início'},
        {id:'per',t:'⏳ Período aquisitivo do quadro'},{id:'dias',t:'🗓️ Dias de férias por colaborador'}], '.sec-hd');
      DPChart.donut(q('st'),grp(F,f=>f.status),{sub:'programações',empty:'Nenhuma programação registrada'});
      const m = MES.map(l=>({label:l,value:0})); F.forEach(f=>{ if(f.inicio) m[+f.inicio.slice(5,7)-1].value++; });
      DPChart.cols(q('mes'),m,{mono:true,empty:'Nenhuma programação registrada'});
      const meses = A.map(c=>Calc.mesesTrabalhados(c.admissao));
      DPChart.donut(q('per'),[{label:'Direito adquirido (12+ meses)',value:meses.filter(x=>x>=12).length},{label:'6 a 11 meses',value:meses.filter(x=>x>=6&&x<12).length},{label:'< 6 meses',value:meses.filter(x=>x<6).length}],{sub:'ativos',empty:'Sem colaboradores'});
      DPChart.bars(q('dias'),grp(F,f=>f.colabNome,f=>+f.dias||0).slice(0,6),{mono:true,fmt:v=>v+'d',empty:'Nenhuma programação registrada'});
    },

    afastamentos() {
      const L = DP.getAfas();
      const q = mount('📊 Afastamentos em gráficos', [
        {id:'tipo',t:'🏥 Ocorrências por tipo'},{id:'dias',t:'🗓️ Dias afastados por tipo'},
        {id:'mes',t:'📅 Afastamentos por mês (últimos 6)'},{id:'st',t:'📌 Situação'}], '.cards-grid');
      DPChart.donut(q('tipo'),grp(L,a=>a.tipo),{sub:'registros',empty:'Nenhum afastamento registrado'});
      DPChart.bars(q('dias'),grp(L,a=>a.tipo,a=>+a.dias||0),{fmt:v=>v+'d',empty:'Nenhum afastamento registrado'});
      const h=new Date(), ms=[]; for(let i=5;i>=0;i--){const d=new Date(h.getFullYear(),h.getMonth()-i,1); ms.push({key:d.toISOString().slice(0,7),label:MES[d.getMonth()],value:0});}
      L.forEach(a=>{const m=ms.find(x=>x.key===(a.inicio||'').slice(0,7)); if(m) m.value++;});
      DPChart.cols(q('mes'),ms,{mono:true,empty:'Nenhum afastamento nos últimos 6 meses'});
      DPChart.donut(q('st'),grp(L,a=>a.status),{sub:'registros',empty:'Nenhum afastamento registrado'});
    },

    ponto() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'), P = DP.getPontos();
      const q = mount('📊 Ponto em gráficos', [
        {id:'reg',t:'🕒 Registros por colaborador'},{id:'dep',t:'🏢 Quadro por departamento'}], '.sec-hd');
      DPChart.bars(q('reg'),grp(P,p=>p.colabNome||p.nome||p.colabId).slice(0,6),{mono:true,empty:'Nenhum registro de ponto'});
      DPChart.bars(q('dep'),grp(A,c=>c.depto),{empty:'Sem colaboradores'});
    },

    beneficios() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo');
      const S={'Básico':320,'Premium':520}, O={'Básico':65,'Premium':100};
      const vt=sum(A,c=>c.vt||0), vr=sum(A,c=>c.vr||0), va=sum(A,c=>c.va||0), sa=sum(A,c=>S[c.saude]||0), od=sum(A,c=>O[c.odonto]||0), sv=sum(A,c=>c.segVida==='Sim'?45:0);
      const cost = c => (c.vt||0)+(c.vr||0)+(c.va||0)+(S[c.saude]||0)+(O[c.odonto]||0)+(c.segVida==='Sim'?45:0);
      const q = mount('📊 Benefícios em gráficos', [
        {id:'tipo',t:'🎁 Custo por tipo de benefício'},{id:'dep',t:'🏢 Custo por departamento'},
        {id:'ades',t:'🩺 Adesão ao plano de saúde'},{id:'top',t:'👤 Maior custo por colaborador'}], '.kpi-row');
      DPChart.donut(q('tipo'),[{label:'Vale transporte',value:vt},{label:'Vale refeição',value:vr},{label:'Vale alimentação',value:va},{label:'Saúde',value:sa},{label:'Odonto',value:od},{label:'Seguro de vida',value:sv}],{center:brl(vt+vr+va+sa+od+sv),sub:'custo/mês',fmt:brl,empty:'Sem benefícios cadastrados'});
      DPChart.bars(q('dep'),grp(A,c=>c.depto,cost),{fmt:brl,empty:'Sem colaboradores'});
      DPChart.donut(q('ades'),grp(A,c=>c.saude&&c.saude!=='Não'?'Plano '+c.saude:'Sem plano'),{sub:'ativos',empty:'Sem colaboradores'});
      DPChart.bars(q('top'),A.map(c=>({label:c.nome.split(' ').slice(0,2).join(' '),value:cost(c)})).sort((a,b)=>b.value-a.value).slice(0,6),{fmt:brl,mono:true,empty:'Sem colaboradores'});
    },

    clt() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'&&c.tipo==='CLT');
      const q = mount('📊 Quadro CLT em gráficos', [
        {id:'faixa',t:'💵 Faixa salarial'},{id:'casa',t:'⏳ Tempo de casa'},{id:'dep',t:'🏢 Por departamento'},{id:'reg',t:'🕘 Regime de jornada'}], '.sec-hd');
      DPChart.cols(q('faixa'),bucket(A,[2000,3000,4500,6500,9000],['até 2k','2–3k','3–4,5k','4,5–6,5k','6,5–9k','9k+'],c=>c.salario),{mono:true,empty:'Sem CLT ativo'});
      DPChart.cols(q('casa'),bucket(A,[1,2,4,7],['< 1 ano','1–2','2–4','4–7','7+'],c=>anos(c.admissao)),{mono:true,empty:'Sem CLT ativo'});
      DPChart.bars(q('dep'),grp(A,c=>c.depto),{empty:'Sem CLT ativo'});
      DPChart.donut(q('reg'),grp(A,c=>c.regime||'Não informado'),{sub:'CLT',empty:'Sem CLT ativo'});
    },

    estagiarios() {
      const E = DP.getColabs().filter(c=>c.tipo==='Estagiário'&&c.situacao==='Ativo');
      const q = mount('📊 Estágio em gráficos', [
        {id:'venc',t:'⏰ Término de contrato (próximos meses)'},{id:'dep',t:'🏢 Estagiários por departamento'},{id:'bolsa',t:'💵 Bolsa por estagiário'}], '.sec-hd');
      const dias = c => c.terminoEstagio ? (new Date(c.terminoEstagio)-new Date())/86400000 : null;
      DPChart.cols(q('venc'),bucket(E,[0,30,90,180,365],['vencido','até 30d','30–90d','90–180d','180–365d','1 ano+'],dias),{mono:true,empty:'Sem estagiários com término informado'});
      DPChart.bars(q('dep'),grp(E,c=>c.depto),{empty:'Sem estagiários ativos'});
      DPChart.bars(q('bolsa'),E.map(c=>({label:c.nome.split(' ').slice(0,2).join(' '),value:c.salario})).sort((a,b)=>b.value-a.value).slice(0,6),{fmt:brl,mono:true,empty:'Sem estagiários ativos'});
    },

    relatorios() {
      const A = DP.getColabs().filter(c=>c.situacao==='Ativo'), clt=A.filter(c=>c.tipo==='CLT');
      const bruta=sum(clt,c=>c.salario), enc=Calc.encargosPatronais(bruta);
      const q = mount('📊 Panorama para relatórios', [
        {id:'q',t:'👥 Quadro'},{id:'c',t:'🏛️ Custo total empresa'},{id:'d',t:'🏢 Folha por departamento'},{id:'a',t:'🎂 Aniversariantes por mês'}], '.sec-hd');
      DPChart.donut(q('q'),grp(A,c=>c.tipo),{sub:'ativos',empty:'Sem colaboradores'});
      DPChart.donut(q('c'),[{label:'Salários',value:bruta},{label:'INSS patronal',value:enc.inssPatronal},{label:'RAT + Terceiros',value:enc.rat+enc.terceiros},{label:'FGTS',value:enc.fgts}],{center:brl(bruta+enc.total),sub:'por mês',fmt:brl,empty:'Sem folha CLT'});
      DPChart.bars(q('d'),grp(A,c=>c.depto,c=>c.salario),{fmt:brl,empty:'Sem colaboradores'});
      const m=MES.map(l=>({label:l,value:0})); A.forEach(c=>{ if(c.nasc) m[+c.nasc.slice(5,7)-1].value++; });
      DPChart.cols(q('a'),m,{mono:true,empty:'Sem datas de nascimento'});
    },
  };

  function run() {
    const nome = (location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
    const fn = pages[nome==='' ? 'index' : nome]; if (!fn) return;
    try { fn(); } catch(e) { console.error('[DPDash]', e); }
  }
  return { run, pages };
})();

/* gancho: monta o painel após DP.init() e atualiza quando os dados são salvos */
(() => {
  if (typeof DP === 'undefined') return;
  const ini = DP.init.bind(DP);
  DP.init = async function(...a){ const r = await ini(...a); setTimeout(DPDash.run, 0); return r; };
  ['saveColabs','saveColab','deleteColab','saveAfas','saveFerias','savePontos','savePonto'].forEach(n => {
    if (typeof DP[n] !== 'function') return;
    const f = DP[n].bind(DP);
    DP[n] = async function(...a){ const r = await f(...a); setTimeout(DPDash.run, 50); return r; };
  });
})();
