/* EFB Brasil V1.5 — consultas AISWEB. Dados XML apresentados sem inferir campos ausentes. */
(() => {
  'use strict';
  const WORKER = 'https://efb-brasil-api.brunoborghettidossantos231.workers.dev';
  const $ = (id) => document.getElementById(id);
  const icaoInput = $('aiswebIcao');
  const status = $('aiswebStatus');
  const result = $('aiswebResult');
  const buttons = [$('aiswebRotaer'), $('aiswebMet'), $('aiswebNotam')];

  function setStatus(message, good = false) {
    status.textContent = message;
    status.style.color = good ? '#67e4a5' : '#f0b65e';
  }
  function setBusy(busy) { buttons.forEach((button) => { button.disabled = busy; }); }

  function labelize(tag) {
    return String(tag || '').replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ').trim().toUpperCase() || 'CAMPO';
  }
  function addGroup(parent, title, entries) {
    if (!entries.length) return;
    const section = document.createElement('section');
    section.className = 'aisweb-group';
    const heading = document.createElement('h3');
    heading.textContent = title;
    section.append(heading);
    const dl = document.createElement('dl');
    dl.className = 'aisweb-fields';
    for (const [key, value] of entries) {
      const dt = document.createElement('dt');
      dt.textContent = labelize(key);
      const dd = document.createElement('dd');
      dd.textContent = value;
      dl.append(dt, dd);
    }
    section.append(dl);
    parent.append(section);
  }
  function renderNode(node, parent, depth = 0) {
    if (depth > 5 || !node || node.nodeType !== 1) return;
    const elementChildren = Array.from(node.children || []);
    if (!elementChildren.length) {
      const ownText = (node.textContent || '').trim();
      if (ownText) addGroup(parent, labelize(node.tagName), [[node.tagName, ownText]]);
      return;
    }
    const leafEntries = [];
    const nested = [];
    for (const child of elementChildren) {
      const text = (child.textContent || '').trim();
      if (child.children.length === 0) {
        if (text) leafEntries.push([child.tagName, text]);
      } else nested.push(child);
    }
    const attrs = Array.from(node.attributes || []).map(a => [`@${a.name}`, a.value]);
    if (leafEntries.length || attrs.length) addGroup(parent, labelize(node.tagName), [...attrs, ...leafEntries]);
    for (const child of nested.slice(0, 100)) renderNode(child, parent, depth + 1);
  }
  function prettyXml(xml) {
    return xml.replace(/>\s*</g, '>\n<').trim();
  }
  async function consult(kind) {
    const icao = (icaoInput.value || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(icao)) {
      result.replaceChildren();
      const error = document.createElement('p');
      error.className = 'aisweb-error';
      error.textContent = 'Informe um código ICAO válido com quatro caracteres.';
      result.append(error);
      icaoInput.focus();
      return;
    }
    const endpoint = { rotaer: '/api/rotaer', met: '/api/met', notam: '/api/notam' }[kind];
    const title = { rotaer: 'ROTAER', met: 'METAR / TAF', notam: 'NOTAM' }[kind];
    const url = `${WORKER}${endpoint}?icao=${encodeURIComponent(icao)}`;
    setBusy(true);
    setStatus('CONSULTANDO');
    result.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'aisweb-empty';
    loading.textContent = `Consultando ${title} para ${icao}…`;
    result.append(loading);
    const started = new Date();
    try {
      const response = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/xml, text/xml' }, cache: 'no-store' });
      const body = await response.text();
      if (!response.ok) {
        throw new Error(`O servidor respondeu HTTP ${response.status}. ${body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500)}`);
      }
      const doc = new DOMParser().parseFromString(body, 'application/xml');
      if (doc.querySelector('parsererror')) throw new Error('A resposta recebida não pôde ser interpretada como XML.');
      const root = doc.documentElement;
      if (!root || root.tagName.toLowerCase() !== 'aisweb') throw new Error('A resposta não contém o elemento AISWEB esperado.');
      const errorNode = root.querySelector('efb-error');
      if (errorNode) throw new Error(errorNode.textContent || 'Erro retornado pelo servidor.');
      result.replaceChildren();
      const meta = document.createElement('div');
      meta.className = 'aisweb-meta';
      meta.textContent = `Fonte: AISWEB / DECEA · Consulta: ${title} · ICAO: ${icao} · Recebido em: ${started.toLocaleString('pt-BR')} · HTTP ${response.status}`;
      result.append(meta);
      const tree = document.createElement('div');
      tree.className = 'aisweb-tree';
      const children = Array.from(root.children);
      if (children.length) {
        for (const child of children.slice(0, 100)) renderNode(child, tree);
      } else {
        const text = (root.textContent || '').trim();
        const p = document.createElement('p');
        p.className = 'aisweb-empty';
        p.textContent = text || 'A AISWEB respondeu sem campos textuais para esta consulta.';
        tree.append(p);
      }
      if (!tree.childElementCount) {
        const p = document.createElement('p');
        p.className = 'aisweb-empty';
        p.textContent = 'A resposta XML não apresentou campos textuais para exibição estruturada. Consulte o XML original abaixo.';
        tree.append(p);
      }
      result.append(tree);
      const details = document.createElement('details');
      details.className = 'aisweb-raw';
      const summary = document.createElement('summary');
      summary.textContent = 'VER RESPOSTA XML ORIGINAL';
      const pre = document.createElement('pre');
      pre.textContent = prettyXml(body);
      details.append(summary, pre);
      result.append(details);
      setStatus('RESPOSTA RECEBIDA', true);
    } catch (error) {
      result.replaceChildren();
      const p = document.createElement('p');
      p.className = 'aisweb-error';
      p.textContent = `Falha na consulta ${title}: ${error && error.message ? error.message : 'erro desconhecido'}`;
      result.append(p);
      setStatus('FALHA NA CONSULTA');
    } finally {
      setBusy(false);
    }
  }

  buttons[0].addEventListener('click', () => consult('rotaer'));
  buttons[1].addEventListener('click', () => consult('met'));
  buttons[2].addEventListener('click', () => consult('notam'));
  icaoInput.addEventListener('input', () => {
    icaoInput.value = icaoInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  });
})();
