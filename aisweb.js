/* EFB Brasil V1.6 — apresentação AISWEB organizada. Mantém XML original para conferência. */
(() => {
  'use strict';
  const WORKER = 'https://efb-brasil-api.brunoborghettidossantos231.workers.dev';
  const $ = (id) => document.getElementById(id);
  const icaoInput = $('aiswebIcao');
  const status = $('aiswebStatus');
  const result = $('aiswebResult');
  const buttons = [$('aiswebRotaer'), $('aiswebMet'), $('aiswebNotam')];
  const friendly = {
    STATUS:'Situação informada', DT:'Data de referência', AERO_CODE:'Código ICAO', CIAD:'Código CIAD', NAME:'Aeródromo', CITY:'Cidade', UF:'UF', LAT:'Latitude', LNG:'Longitude', ELEV:'Elevação',
    LOC:'Localização', METAR:'METAR original', TAF:'TAF original', ID:'Identificação', COD:'Código Q', CAT:'Categoria', DIST:'Distribuição', TP:'Tipo', NUMBER:'Número', N:'Série / número', B:'Início da validade (UTC)', C:'Fim da validade (UTC)', E:'Texto do NOTAM', F:'Limite inferior', G:'Limite superior', NOF:'Órgão emissor', S:'Situação', ICAOAIRPORT_ID:'Aeródromo ICAO'
  };
  function setStatus(message, good = false) { status.textContent = message; status.style.color = good ? '#67e4a5' : '#f0b65e'; }
  function setBusy(busy) { buttons.forEach(button => { button.disabled = busy; }); }
  function norm(s) { return String(s || '').replace(/^@/, '').replace(/[_-]+/g, '').toUpperCase(); }
  function labelize(tag) { const k=norm(tag); return friendly[k] || String(tag || '').replace(/^@/,'').replace(/[_-]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\s+/g,' ').trim(); }
  function nodeText(node, names) {
    const wanted = names.map(norm);
    const all = [node, ...Array.from(node.querySelectorAll('*'))];
    for (const el of all) if (wanted.includes(norm(el.tagName)) && !el.children.length) {
      const value=(el.textContent||'').trim(); if(value) return value;
    }
    return '';
  }
  function attr(node, name) { return node.getAttribute(name) || node.getAttribute('@'+name) || ''; }
  function card(title, subtitle='') {
    const el=document.createElement('section'); el.className='aisweb-card';
    const h=document.createElement('h3'); h.textContent=title; el.append(h);
    if(subtitle){const p=document.createElement('p');p.className='aisweb-card-subtitle';p.textContent=subtitle;el.append(p);}
    return el;
  }
  function addField(parent, label, value, extra='') {
    if(value===undefined || value===null || String(value).trim()==='') return;
    const row=document.createElement('div'); row.className='aisweb-field'+(extra?' '+extra:'');
    const dt=document.createElement('span'); dt.className='aisweb-field-label'; dt.textContent=label;
    const dd=document.createElement('span'); dd.className='aisweb-field-value'; dd.textContent=String(value);
    row.append(dt,dd); parent.append(row);
  }
  function addMetric(parent,label,value,unit='') {
    if(!value) return;
    const box=document.createElement('div');box.className='aisweb-metric';
    const l=document.createElement('span');l.textContent=label;
    const v=document.createElement('strong');v.textContent=value;
    box.append(l,v);
    if(unit){const u=document.createElement('small');u.textContent=unit;box.append(u);}
    parent.append(box);
  }
  function parseMetar(raw) {
    const t=raw.trim().replace(/=$/,'').split(/\s+/); const out={wind:'',visibility:'',weather:[],clouds:[],temperature:'',dewpoint:'',qnh:'',time:'',cavok:false};
    for(let i=0;i<t.length;i++){
      const x=t[i];
      if(x==='CAVOK'){out.cavok=true;out.visibility='10 km ou mais';continue;}
      if(/^\d{6}Z$/.test(x)) out.time=x;
      else if(/^(\d{3}|VRB)\d{2,3}(G\d{2,3})?(KT|MPS|KMH)$/.test(x)){
        const m=x.match(/^(\d{3}|VRB)(\d{2,3})(G\d{2,3})?(KT|MPS|KMH)$/); out.wind=`${m[1]==='VRB'?'Variável':m[1]+'°'} · ${m[2]} ${m[4]}`+(m[3]?` · rajadas ${m[3]} ${m[4]}`:'');
      } else if(/^\d{4}$/.test(x) || /^\d{4}NDV$/.test(x)) out.visibility=x.startsWith('9999')?'10 km ou mais':`${x.slice(0,2)}${x.slice(2)} m`;
      else if(/^(FEW|SCT|BKN|OVC|VV)\d{3}(CB|TCU)?$/.test(x)){
        const m=x.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?$/); const names={FEW:'Poucas nuvens',SCT:'Nuvens dispersas',BKN:'Nuvens fragmentadas',OVC:'Encoberto',VV:'Visibilidade vertical'};
        out.clouds.push(`${names[m[1]]} · ${Number(m[2])*100} ft${m[3]?' · '+m[3]:''}`);
      } else if(/^(M?\d{2})\/(M?\d{2})$/.test(x)) { const m=x.split('/'); out.temperature=`${m[0].replace('M','−')} °C`; out.dewpoint=`${m[1].replace('M','−')} °C`; }
      else if(/^Q\d{4}$/.test(x)) out.qnh=`${x.slice(1)} hPa`;
      else if(/^A\d{4}$/.test(x)) out.qnh=`${(Number(x.slice(1))/100).toFixed(2)} inHg`;
      else if(/^(\+|-)?(RA|DZ|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)/.test(x)) out.weather.push(x);
    }
    return out;
  }
  function renderMet(root) {
    const metNodes=Array.from(root.querySelectorAll('MET, METAR, METEOROLOGY'));
    const sources=metNodes.length?metNodes:[root];
    let found=false;
    for(const n of sources){
      const loc=nodeText(n,['LOC','ICAO']) || icaoInput.value;
      const metar=nodeText(n,['METAR']); const taf=nodeText(n,['TAF']);
      if(!metar && !taf) continue; found=true;
      if(metar){
        const d=parseMetar(metar); const c=card(`METAR · ${loc}`,d.time?`Observação indicada no código: ${d.time} UTC`:'Código recebido da AISWEB');
        const grid=document.createElement('div');grid.className='aisweb-metrics-grid';
        addMetric(grid,'VENTO',d.wind||'Não identificado'); addMetric(grid,'VISIBILIDADE',d.cavok?'≥ 10 km (CAVOK)':(d.visibility||'Não informada'));
        addMetric(grid,'TEMPERATURA',d.temperature||'Não informada'); addMetric(grid,'PONTO DE ORVALHO',d.dewpoint||'Não informado');
        addMetric(grid,'PRESSÃO',d.qnh||'Não informada'); addMetric(grid,'NUVENS',d.cavok?'Sem nuvens abaixo de 5.000 ft ou da MSA (o maior)':(d.clouds.join(' / ')||'Não identificadas'));
        c.append(grid);
        if(d.cavok){const cav=card('CAVOK — Ceiling And Visibility OK','Interpretação do código presente no METAR');cav.classList.add('aisweb-cavok');const p=document.createElement('p');p.className='aisweb-cavok-text';p.textContent='Visibilidade igual ou superior a 10 km; ausência de nuvens abaixo de 5.000 pés ou da MSA, prevalecendo o maior valor; ausência de CB e TCU; e ausência de fenômenos de tempo significativo. Esta é uma interpretação do código informado, não uma garantia de condições meteorológicas favoráveis nem de segurança para o voo.';cav.append(p);c.append(cav);}
        if(d.weather.length){const p=document.createElement('p');p.className='aisweb-inline-note';p.textContent='Fenômenos codificados: '+d.weather.join(', ');c.append(p);}
        addRaw(c,'VER CÓDIGO METAR ORIGINAL',metar); result.append(c);
      }
      if(taf){const c=card(`TAF · ${loc}`,'Previsão codificada recebida da AISWEB');addRaw(c,'VER CÓDIGO TAF ORIGINAL',taf);result.append(c);}
    }
    if(!found) renderGeneric(root,'METAR / TAF');
  }
  function parseNotamDate(value){
    const s=String(value||'').trim();
    // Formato compacto NOTAM YYMMDDHHmm. Exibe UTC sem tentar inferir validade atual.
    const m=s.match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);
    if(!m) return s;
    return `${m[3]}/${m[2]}/20${m[1]} ${m[4]}:${m[5]} UTC`;
  }
  function renderNotams(root){
    const items=Array.from(root.querySelectorAll('ITEM, NOTAMITEM, NOTAM'));
    const total=attr(root,'TOTAL') || String(items.length);
    const updated=attr(root,'UPDATEDAT');
    const summary=card(`NOTAM · ${icaoInput.value}`,`${total} registro(s) informado(s) pela AISWEB${updated?' · Atualização indicada: '+updated:''}`);
    result.append(summary);
    if(!items.length){renderGeneric(root,'Dados NOTAM recebidos');return;}

    const records=items.map((item,index)=>{
      const get=(...keys)=>nodeText(item,keys);
      const values={id:get('N','NUMBER','ID')||attr(item,'ID')||`Registro ${index+1}`,code:get('COD'),status:get('STATUS'),category:get('CAT'),
        location:get('LOC','ICAOAIRPORT_ID','A'),start:get('B'),end:get('C'),schedule:get('D'),description:get('E'),lower:get('F'),upper:get('G'),
        series:get('N'),nof:get('NOF'),situation:get('S'),type:get('TP'),distribution:get('DIST')};
      values.search=Object.values(values).join(' ').toLocaleLowerCase('pt-BR');
      values.startSort=/^\d{10}$/.test(values.start)?values.start:'9999999999';
      values.endSort=/^\d{10}$/.test(values.end)?values.end:'9999999999';
      return {item,values,index};
    });

    const tools=document.createElement('section');tools.className='aisweb-notam-tools';
    const search=document.createElement('input');search.type='search';search.className='aisweb-notam-search';search.placeholder='Buscar por texto, código, categoria ou local';search.setAttribute('aria-label','Buscar NOTAM');
    const sort=document.createElement('select');sort.className='aisweb-notam-sort';sort.setAttribute('aria-label','Ordenar NOTAM');
    [['start','Início da validade (mais antigo)'],['end','Término da validade (mais próximo)'],['original','Ordem recebida']].forEach(([v,label])=>{const o=document.createElement('option');o.value=v;o.textContent=label;sort.append(o);});
    const count=document.createElement('p');count.className='aisweb-notam-count';
    tools.append(search,sort,count);result.append(tools);
    const list=document.createElement('div');list.className='aisweb-notam-list';result.append(list);

    function draw(){
      const term=search.value.trim().toLocaleLowerCase('pt-BR');
      let visible=records.filter(r=>!term||r.values.search.includes(term));
      if(sort.value==='start')visible.sort((a,b)=>a.values.startSort.localeCompare(b.values.startSort));
      else if(sort.value==='end')visible.sort((a,b)=>a.values.endSort.localeCompare(b.values.endSort));
      else visible.sort((a,b)=>a.index-b.index);
      count.textContent=`Exibindo ${visible.length} de ${records.length} NOTAM(s). A validade e a situação são apresentadas conforme os dados recebidos; confira o NOTAM oficial vigente.`;
      list.replaceChildren();
      if(!visible.length){const empty=document.createElement('p');empty.className='aisweb-empty';empty.textContent='Nenhum NOTAM corresponde à pesquisa.';list.append(empty);return;}
      visible.forEach(({item,values:v})=>{
        const c=card(`NOTAM ${v.id}`,[v.code,v.category].filter(Boolean).join(' · '));c.classList.add('aisweb-notam-card');
        if(v.status){const badge=document.createElement('span');badge.className='aisweb-state';badge.textContent=`STATUS INFORMADO: ${v.status}`;c.append(badge);}
        const dates=document.createElement('div');dates.className='aisweb-notam-dates';
        addField(dates,'INÍCIO (B) · UTC',parseNotamDate(v.start));addField(dates,'TÉRMINO (C) · UTC',parseNotamDate(v.end));c.append(dates);
        if(v.location)addField(c,'AERÓDROMO / LOCAL (A)',v.location);
        if(v.schedule)addField(c,'HORÁRIO / PROGRAMAÇÃO (D)',v.schedule);
        if(v.description){const desc=document.createElement('div');desc.className='aisweb-notam-description';const label=document.createElement('strong');label.textContent='DESCRIÇÃO ORIGINAL (CAMPO E)';const p=document.createElement('p');p.textContent=v.description;desc.append(label,p);c.append(desc);}
        const limits=document.createElement('div');limits.className='aisweb-notam-dates';addField(limits,'LIMITE INFERIOR (F)',v.lower);addField(limits,'LIMITE SUPERIOR (G)',v.upper);if(limits.childElementCount)c.append(limits);
        const known=new Set(['ID','N','NUMBER','COD','STATUS','CAT','A','LOC','ICAOAIRPORT_ID','B','C','D','E','F','G','TP','DIST','NOF','S']);
        const extras=[];const seen=new Set();
        for(const el of [item,...Array.from(item.querySelectorAll('*'))]){
          if(el.children.length===0){const key=norm(el.tagName),value=(el.textContent||'').trim();if(value&&!known.has(key)&&!seen.has(key)){extras.push([labelize(el.tagName),value]);seen.add(key);}}
        }
        for(const a of Array.from(item.attributes||[])){const key=norm(a.name),value=String(a.value||'').trim();if(value&&!['ID','TOTAL','UPDATEDAT'].includes(key)&&!seen.has(key)){extras.push([`Atributo ${a.name}`,value]);seen.add(key);}}
        [['SÉRIE / NÚMERO',v.series],['ÓRGÃO EMISSOR (NOF)',v.nof],['SITUAÇÃO (S)',v.situation],['TIPO (TP)',v.type],['DISTRIBUIÇÃO (DIST)',v.distribution]].forEach(([k,val])=>{if(val&&!seen.has(k)){extras.push([k,val]);seen.add(k);}});
        const d=document.createElement('details');d.className='aisweb-extra';const summary=document.createElement('summary');summary.textContent='OUTROS CAMPOS E REGISTRO ORIGINAL';const box=document.createElement('div');box.className='aisweb-extra-content';extras.forEach(([k,val])=>addField(box,k,val));
        const raw=document.createElement('pre');raw.className='aisweb-notam-raw';raw.textContent=new XMLSerializer().serializeToString(item);box.append(raw);d.append(summary,box);c.append(d);list.append(c);
      });
    }
    search.addEventListener('input',draw);sort.addEventListener('change',draw);draw();
  }
  function renderRotaer(root){
    const items=Array.from(root.children); if(!items.length){renderGeneric(root,'ROTAER');return;}
    const preferred=[['IDENTIFICAÇÃO',['AERO_CODE','CIAD','NAME','STATUS']],['LOCALIZAÇÃO',['CITY','UF','LAT','LNG','ELEV','LOC']],['INFORMAÇÕES OPERACIONAIS',['TYPE','OPR','HOR','HOURS','REMARKS','RMK']]];
    const consumed=new Set();
    for(const [title,keys] of preferred){const c=card(title);for(const key of keys){const v=nodeText(root,[key]);if(v){addField(c,labelize(key),v);consumed.add(norm(key));}}if(c.childElementCount>1)result.append(c);}
    const remaining=[];for(const el of root.querySelectorAll('*')){if(el.children.length===0){const k=norm(el.tagName),v=(el.textContent||'').trim();if(v && !consumed.has(k) && !['AERO','ROTAER'].includes(k))remaining.push([labelize(el.tagName),v]);}}
    if(remaining.length){const c=card('DEMAIS DADOS DO ROTAER');remaining.slice(0,100).forEach(([k,v])=>addField(c,k,v));result.append(c);}
    if(result.querySelectorAll('.aisweb-card').length===0)renderGeneric(root,'ROTAER');
  }
  function renderGeneric(root,title){
    const c=card(title,'Campos apresentados conforme a estrutura recebida');
    const dl=document.createElement('div');dl.className='aisweb-generic-fields';
    for(const el of Array.from(root.querySelectorAll('*')).filter(x=>x.children.length===0).slice(0,150)){
      const v=(el.textContent||'').trim();if(v)addField(dl,labelize(el.tagName),v);
    }
    if(dl.childElementCount)c.append(dl);else{const p=document.createElement('p');p.className='aisweb-empty';p.textContent='A resposta não apresentou campos textuais para exibição estruturada.';c.append(p);}result.append(c);
  }
  function addRaw(parent,label,raw){const d=document.createElement('details');d.className='aisweb-raw';const s=document.createElement('summary');s.textContent=label;const p=document.createElement('pre');p.textContent=raw;d.append(s,p);parent.append(d);}
  function prettyXml(xml){return xml.replace(/>\s*</g,'>\n<').trim();}
  async function consult(kind){
    const icao=(icaoInput.value||'').trim().toUpperCase();
    if(!/^[A-Z0-9]{4}$/.test(icao)){result.replaceChildren();const p=document.createElement('p');p.className='aisweb-error';p.textContent='Informe um código ICAO válido com quatro caracteres.';result.append(p);icaoInput.focus();return;}
    const endpoint={rotaer:'/api/rotaer',met:'/api/met',notam:'/api/notam'}[kind];const title={rotaer:'ROTAER',met:'METAR / TAF',notam:'NOTAM'}[kind];
    setBusy(true);setStatus('CONSULTANDO');result.replaceChildren();const loading=document.createElement('p');loading.className='aisweb-empty';loading.textContent=`Consultando ${title} para ${icao}…`;result.append(loading);const started=new Date();
    try{
      const response=await fetch(`${WORKER}${endpoint}?icao=${encodeURIComponent(icao)}`,{headers:{'Accept':'application/xml, text/xml'},cache:'no-store'});const body=await response.text();
      if(!response.ok)throw new Error(`HTTP ${response.status}: ${body.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,350)}`);
      const doc=new DOMParser().parseFromString(body,'application/xml');if(doc.querySelector('parsererror'))throw new Error('A resposta recebida não pôde ser interpretada como XML.');
      const root=doc.documentElement;if(!root||root.tagName.toLowerCase()!=='aisweb')throw new Error('A resposta não contém o elemento AISWEB esperado.');
      const errorNode=root.querySelector('efb-error');if(errorNode)throw new Error(errorNode.textContent||'Erro retornado pelo servidor.');
      result.replaceChildren();const meta=document.createElement('div');meta.className='aisweb-meta';meta.textContent=`FONTE: AISWEB / DECEA · ${title} · ${icao} · RECEBIDO: ${started.toLocaleString('pt-BR')} · HTTP ${response.status}`;result.append(meta);
      if(kind==='met')renderMet(root);else if(kind==='notam')renderNotams(root);else renderRotaer(root);
      addRaw(result,'CONSULTAR RESPOSTA XML ORIGINAL',prettyXml(body));setStatus('RESPOSTA RECEBIDA',true);
    }catch(error){result.replaceChildren();const p=document.createElement('p');p.className='aisweb-error';p.textContent=`Falha na consulta ${title}: ${error&&error.message?error.message:'erro desconhecido'}`;result.append(p);setStatus('FALHA NA CONSULTA');}
    finally{setBusy(false);}
  }
  buttons[0].addEventListener('click',()=>consult('rotaer'));buttons[1].addEventListener('click',()=>consult('met'));buttons[2].addEventListener('click',()=>consult('notam'));
  icaoInput.addEventListener('input',()=>{icaoInput.value=icaoInput.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);});
})();
