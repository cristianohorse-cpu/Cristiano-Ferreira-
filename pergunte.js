/* "Pergunte aqui" (Fernandinho, 08/12/2026).
   Botão nas telas da fábrica, do técnico e do CRM (Eliene, Carla e gestor). A resposta vem na hora,
   pela Paula (PCP) ou pelo Fernandinho (CRM), só com os dados que o perfil da pessoa já pode ver.
   Funciona de segunda a sexta, das 06:20 às 15:30. Cada pergunta e resposta fica registrada. */
(function () {
  'use strict';
  const CFG = window.CRM_CONFIG || {};
  const PODE = ['fabrica', 'tecnico', 'suporte', 'gestor'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = s => esc(s).replace(/\n/g, '<br>');
  const quando = d => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
  const nomeCurto = n => { const p = String(n || '').split(' ')[0].toLowerCase(); return p.charAt(0).toUpperCase() + p.slice(1); };
  const PARA = { 'JOÃO BATISTA': 'João', 'ELIENE': 'Eliene', 'CARLA SUPORTE': 'Carla', 'CRISTIANO FERREIRA': 'Cristiano' };
  function expediente(d) {
    d = d || new Date();
    const dia = d.getDay(), m = d.getHours() * 60 + d.getMinutes();
    return dia >= 1 && dia <= 5 && m >= 380 && m <= 930;
  }

  const st = document.createElement('style');
  st.textContent = `#pqb{position:fixed;z-index:7;left:max(16px,calc(50% - 224px));bottom:calc(88px + env(safe-area-inset-bottom,0px));border:0;border-radius:28px;padding:0 18px 0 14px;height:52px;background:#0E4C5C;color:#fff;font:700 15px Figtree,system-ui,sans-serif;display:flex;align-items:center;gap:8px;box-shadow:0 6px 16px rgba(10,52,64,.28);cursor:pointer}
#pqb span{font-size:20px}
#pqv{position:fixed;inset:0;z-index:9998;background:#F4F1EA;overflow:auto;font-family:Figtree,system-ui,sans-serif;color:#0A3440;display:flex;flex-direction:column}
#pqv .hd{background:#0A3440;color:#fff;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 14px;display:flex;align-items:center;gap:12px;position:sticky;top:0}
#pqv .hd small{display:block;color:#E8C27A;font-weight:700;letter-spacing:.06em;font-size:12px;text-transform:uppercase}
#pqv .hd h1{font-family:Archivo,sans-serif;font-size:21px;margin:2px 0 0}
#pqv .x{margin-left:auto;background:transparent;border:2px solid rgba(255,255,255,.5);color:#fff;border-radius:10px;font:700 15px Figtree,sans-serif;padding:8px 12px;cursor:pointer}
#pqv .bd{max-width:640px;width:100%;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px;flex:1}
#pqv .cx{background:#fff;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px}
#pqv textarea{font:inherit;font-size:17px;padding:12px;border:1.5px solid #BFD3D8;border-radius:12px;min-height:96px;resize:vertical}
#pqv .bt{font:700 16px Figtree,sans-serif;border-radius:12px;padding:14px;border:0;background:#0E4C5C;color:#fff;cursor:pointer}
#pqv .bt:disabled{opacity:.5}
#pqv .sub{font-size:14px;color:#4A6470;line-height:1.4}
#pqv .eu{align-self:flex-end;max-width:88%;background:#0E4C5C;color:#fff;border-radius:16px 16px 4px 16px;padding:10px 14px;font-size:16px;line-height:1.4}
#pqv .ia{align-self:flex-start;max-width:92%;background:#fff;border-left:5px solid #C8963E;border-radius:4px 16px 16px 16px;padding:10px 14px;font-size:16px;line-height:1.45}
#pqv .ia b.q{display:block;font-size:13px;color:#C8963E;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
#pqv .ia .enc{margin-top:8px;font-size:14px;font-weight:600;color:#0E4C5C}
#pqv .ia .ut{display:flex;gap:8px;margin-top:8px;align-items:center;font-size:13px;color:#4A6470}
#pqv .ia .ut button{border:1.5px solid #BFD3D8;background:#fff;border-radius:10px;padding:6px 10px;font-size:16px;cursor:pointer}
#pqv .ia .ut button.on{background:#E8F2E8;border-color:#1E5B2E}
#pqv .hr{font-size:12px;color:#4A6470;align-self:center}
#pqv .pens{display:flex;gap:6px;align-items:center;font-size:15px;color:#4A6470}`;
  document.head.appendChild(st);

  let sb, eu, papel, hist = [], enviando = false, chave = null, chaveMsg = '';

  function botao() {
    if (document.getElementById('pqb')) return;
    const b = document.createElement('button');
    b.id = 'pqb'; b.type = 'button'; b.setAttribute('aria-label', 'Pergunte aqui');
    b.innerHTML = '<span aria-hidden="true">💬</span>Pergunte aqui';
    b.addEventListener('click', abrir);
    document.body.appendChild(b);
  }

  function bolhas() {
    return hist.slice().reverse().map(h => `<div class="hr">${esc(quando(h.criado))}</div>
      <div class="eu">${br(h.pergunta)}</div>
      ${h.resposta ? `<div class="ia"><b class="q">${h.quem === 'Paula' ? 'Paula · PCP' : '🤖 Fernandinho'}</b>${br(h.resposta)}
        ${h.encaminhado ? `<div class="enc">➜ Passei para ${esc(PARA[h.encaminhado] || nomeCurto(h.encaminhado))}.</div>` : ''}
        ${h.id && h.status === 'respondida' ? `<div class="ut">Ajudou? <button data-pu="1" data-id="${h.id}" class="${h.util === true ? 'on' : ''}" aria-label="Ajudou">👍</button><button data-pu="0" data-id="${h.id}" class="${h.util === false ? 'on' : ''}" aria-label="Não ajudou">👎</button></div>` : ''}</div>` : ''}`).join('');
  }

  function tela(msg) {
    let d = document.getElementById('pqv');
    if (!d) { d = document.createElement('div'); d.id = 'pqv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Pergunte aqui'); document.body.appendChild(d); }
    const ok = expediente() || papel === 'gestor';
    const rasc = (document.getElementById('pqt') || {}).value || '';
    d.innerHTML = `<div class="hd"><div><small>💬 Pergunte aqui</small><h1>Paula e Fernandinho respondem</h1></div><button class="x" data-pq="fechar">Fechar</button></div>
      <div class="bd">
        ${hist.length ? '' : `<div class="ia"><b class="q">🤖 Fernandinho</b>Oi, ${esc(nomeCurto(eu))}! Pode perguntar sobre a programação, uma O.F., uma máquina, material ou entrega. A Paula e eu respondemos na hora. Se precisar de alguém, a gente passa para o João, a Eliene ou a Carla.</div>`}
        ${bolhas()}
        ${enviando ? '<div class="pens">⏳ Pensando…</div>' : ''}
        ${msg ? `<div class="ia">${esc(msg)}</div>` : ''}
        ${papel === 'gestor' ? caixaChave() : ''}
        <div class="cx">
          <label for="pqt"><b>Sua pergunta</b></label>
          <textarea id="pqt" maxlength="1000" placeholder="Ex.: Qual é a próxima O.F. na Impressora 1?" ${ok ? '' : 'disabled'}>${esc(rasc)}</textarea>
          <button class="bt" data-pq="enviar" ${ok && !enviando ? '' : 'disabled'}>${enviando ? 'Enviando…' : 'Perguntar'}</button>
          <div class="sub">${ok ? 'Escreva o número da O.F. quando puder. Fica registrado: nome, data, pergunta e resposta.' : 'O Pergunte aqui funciona de segunda a sexta, das 06:20 às 15:30.'}</div>
        </div>
      </div>`;
    document.body.style.overflow = 'hidden';
    const t = document.getElementById('pqt'); if (t && ok && !enviando && papel !== 'gestor') t.focus();
    d.scrollTop = d.scrollHeight;
  }

  function caixaChave() {
    const on = chave && chave.ligada;
    return `<div class="cx" style="border-left:5px solid ${on ? '#1E5B2E' : '#C8963E'}">
      <b>⚙️ Resposta automática: ${on ? `ligada (chave ${esc(chave.final)})` : 'desligada'}</b>
      <div class="sub">${on ? 'Só você vê este quadro. Para trocar a chave, cole a nova abaixo.' : 'Só você vê este quadro. Cole aqui a chave da API da Anthropic (começa com sk-ant- e é bem comprida). Ela fica guardada no banco do CRM e ninguém consegue ler pelo app.'}</div>
      <input id="pqk" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-…" style="font:inherit;font-size:16px;padding:12px;border:1.5px solid #BFD3D8;border-radius:12px">
      <button class="bt" data-pq="chave">${on ? 'Trocar a chave' : 'Ligar a resposta automática'}</button>
      ${chaveMsg ? `<div class="sub"><b>${esc(chaveMsg)}</b></div>` : ''}
    </div>`;
  }
  async function salvarChave() {
    const k = document.getElementById('pqk'), v = (k && k.value || '').trim();
    if (!v) return;
    const { data, error } = await sb.rpc('salvar_chave_ia', { p_valor: v });
    if (k) k.value = '';
    chaveMsg = error ? (error.message || 'Não foi possível salvar.') : `Pronto! Chave ${data} salva. Faça uma pergunta de teste abaixo.`;
    try { const r = await sb.rpc('chave_ia_status'); chave = r.data; } catch (e) { console.error(e); }
    tela();
  }
  async function carregar() {
    if (papel === 'gestor') { try { const r = await sb.rpc('chave_ia_status'); chave = r.data; } catch (e) { console.error(e); } }
    const { data } = await sb.from('perguntas').select('id,criado,pergunta,resposta,quem,encaminhado,status,util').eq('nome', eu).order('criado', { ascending: false }).limit(10);
    hist = data || [];
  }
  async function abrir() { tela(); try { await carregar(); } catch (e) { console.error(e); } if (document.getElementById('pqv')) tela(); }
  function fechar() { const d = document.getElementById('pqv'); if (d) d.remove(); document.body.style.overflow = ''; }

  async function enviar() {
    const t = document.getElementById('pqt'), p = (t && t.value || '').trim();
    if (p.length < 3 || enviando) return;
    enviando = true;
    hist.unshift({ criado: new Date().toISOString(), pergunta: p }); t.value = '';
    tela();
    let msg = '';
    try {
      const { data, error } = await sb.functions.invoke('pergunte', { body: { pergunta: p } });
      if (error) throw error;
      if (data && data.erro) { msg = data.erro; hist.shift(); }
      else Object.assign(hist[0], { id: data.id, resposta: data.resposta, quem: data.quem, encaminhado: data.encaminhado, status: data.status });
    } catch (e) {
      console.error(e); hist.shift();
      msg = 'Não consegui enviar. Confira a internet e tente de novo.';
      setTimeout(() => { const x = document.getElementById('pqt'); if (x && !x.value) x.value = p; }, 0);
    }
    enviando = false; tela(msg);
  }

  document.addEventListener('click', async e => {
    const a = e.target.closest && e.target.closest('#pqv [data-pq]');
    if (a) { if (a.dataset.pq === 'fechar') fechar(); else if (a.dataset.pq === 'enviar') enviar(); else if (a.dataset.pq === 'chave') salvarChave(); return; }
    const u = e.target.closest && e.target.closest('#pqv [data-pu]');
    if (u) {
      const id = +u.dataset.id, v = u.dataset.pu === '1', h = hist.find(x => x.id === id);
      if (!h) return; h.util = v; tela();
      const { error } = await sb.from('perguntas').update({ util: v }).eq('id', id);
      if (error) console.error(error);
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('pqv')) fechar(); });

  async function iniciar() {
    if (sb || !window.supabase || !CFG.supabaseUrl) return;
    const c = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
    const { data: ss } = await c.auth.getSession(); if (!ss || !ss.session) return;
    const { data: p } = await c.rpc('meu_perfil'); if (!p || !p.length || !PODE.includes(p[0].papel)) return;
    sb = c; eu = p[0].nome; papel = p[0].papel; botao();
  }
  window.addEventListener('load', () => setTimeout(() => iniciar().catch(console.error), 1200));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !sb) iniciar().catch(console.error); });
  setInterval(() => { if (!sb) iniciar().catch(console.error); }, 60e3);
})();
