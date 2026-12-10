/* "Trocar senha" (Fernandinho, 10/12/2026).
   Botão no CRM só para a Carla (suporte) e o gestor. Escolhe a pessoa da equipe e define a senha nova.
   A senha vai direto para o login do app; não fica gravada em tabela. Fica registrado só quem trocou e de quem. */
(function () {
  'use strict';
  const CFG = window.CRM_CONFIG || {};
  const PODE = ['suporte', 'gestor'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAPEL = { fabrica: 'Fábrica', tecnico: 'Técnico', vendedor: 'Vendedor', suporte: 'Suporte', financeiro: 'Financeiro', gestor: 'Gestor' };

  const st = document.createElement('style');
  st.textContent = `#tsb{position:fixed;z-index:7;left:max(16px,calc(50% - 224px));bottom:calc(150px + env(safe-area-inset-bottom,0px));border:0;border-radius:28px;padding:0 18px 0 14px;height:48px;background:#fff;color:#0E4C5C;border:2px solid #0E4C5C;font:700 15px Figtree,system-ui,sans-serif;display:flex;align-items:center;gap:8px;box-shadow:0 6px 16px rgba(10,52,64,.18);cursor:pointer}
#tsv{position:fixed;inset:0;z-index:9998;background:#F4F1EA;overflow:auto;font-family:Figtree,system-ui,sans-serif;color:#0A3440}
#tsv .hd{background:#0A3440;color:#fff;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 14px;display:flex;align-items:center;gap:12px;position:sticky;top:0}
#tsv .hd small{display:block;color:#E8C27A;font-weight:700;letter-spacing:.06em;font-size:12px;text-transform:uppercase}
#tsv .hd h1{font-family:Archivo,sans-serif;font-size:21px;margin:2px 0 0}
#tsv .x{margin-left:auto;background:transparent;border:2px solid rgba(255,255,255,.5);color:#fff;border-radius:10px;font:700 15px Figtree,sans-serif;padding:8px 12px;cursor:pointer}
#tsv .bd{max-width:520px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px}
#tsv .cx{background:#fff;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px}
#tsv label{font-weight:700;font-size:15px;display:flex;flex-direction:column;gap:6px}
#tsv select,#tsv input{font:inherit;font-size:17px;padding:12px;border:1.5px solid #BFD3D8;border-radius:12px;background:#fff}
#tsv .bt{font:700 16px Figtree,sans-serif;border-radius:12px;padding:14px;border:0;background:#0E4C5C;color:#fff;cursor:pointer}
#tsv .bt:disabled{opacity:.5}
#tsv .sub{font-size:14px;color:#4A6470;line-height:1.4}
#tsv .ok{background:#E8F2E8;border-left:5px solid #1E5B2E;padding:10px 12px;border-radius:8px;font-weight:600}
#tsv .er{background:#FBEBEB;border-left:5px solid #A33;padding:10px 12px;border-radius:8px;font-weight:600}`;
  document.head.appendChild(st);

  let sb, equipe = [], msg = '', tipo = '', enviando = false;

  function botao() {
    if (document.getElementById('tsb')) return;
    const b = document.createElement('button');
    b.id = 'tsb'; b.type = 'button'; b.setAttribute('aria-label', 'Trocar senha');
    b.innerHTML = '<span aria-hidden="true">🔑</span>Trocar senha';
    b.addEventListener('click', abrir);
    document.body.appendChild(b);
  }

  function tela() {
    let v = document.getElementById('tsv');
    if (!v) { v = document.createElement('div'); v.id = 'tsv'; document.body.appendChild(v); }
    v.innerHTML = `<div class="hd"><div><small>🤖 Fernandinho</small><h1>Trocar senha</h1></div><button class="x" type="button" id="tsx">Fechar</button></div>
      <div class="bd"><div class="cx">
        <div class="sub">Escolha a pessoa e digite a senha nova duas vezes. Depois passe a senha para ela pessoalmente. A senha não fica gravada em lugar nenhum do app.</div>
        <label>Pessoa<select id="tsp"><option value="">Escolha…</option>${equipe.map(p => `<option value="${esc(p.nome)}">${esc(p.nome)} · ${esc(PAPEL[p.papel] || p.papel)}</option>`).join('')}</select></label>
        <label>Senha nova<input id="ts1" type="password" autocomplete="new-password" minlength="6"></label>
        <label>Repita a senha<input id="ts2" type="password" autocomplete="new-password" minlength="6"></label>
        <div class="sub">Mínimo de 6 caracteres. Evite datas de nascimento e 123456.</div>
        ${msg ? `<div class="${tipo}">${esc(msg)}</div>` : ''}
        <button class="bt" type="button" id="tsg" ${enviando ? 'disabled' : ''}>${enviando ? 'Trocando…' : 'Trocar a senha'}</button>
      </div></div>`;
    document.getElementById('tsx').onclick = fechar;
    document.getElementById('tsg').onclick = trocar;
  }

  async function abrir() {
    msg = ''; tipo = '';
    tela();
    const r = await sb.functions.invoke('trocar-senha', { body: { acao: 'lista' } });
    if (r.error || !r.data || r.data.erro) { msg = (r.data && r.data.erro) || 'Não consegui carregar a equipe.'; tipo = 'er'; }
    else equipe = r.data.equipe || [];
    tela();
  }
  function fechar() { const v = document.getElementById('tsv'); if (v) v.remove(); }

  async function trocar() {
    const nome = document.getElementById('tsp').value;
    const s1 = document.getElementById('ts1').value, s2 = document.getElementById('ts2').value;
    if (!nome) { msg = 'Escolha a pessoa.'; tipo = 'er'; return tela(); }
    if (s1.length < 6) { msg = 'A senha precisa ter pelo menos 6 caracteres.'; tipo = 'er'; return tela(); }
    if (s1 !== s2) { msg = 'As duas senhas não estão iguais.'; tipo = 'er'; return tela(); }
    enviando = true; msg = ''; tela();
    let r;
    try { r = await sb.functions.invoke('trocar-senha', { body: { nome, senha: s1 } }); } catch (e) { r = { error: e }; }
    enviando = false;
    if (r.data && r.data.ok) { msg = `Pronto! Senha de ${r.data.nome} trocada. Ela já vale no próximo login.`; tipo = 'ok'; }
    else {
      let e = r.data && r.data.erro;
      if (!e && r.error && r.error.context && r.error.context.json) { try { e = (await r.error.context.json()).erro; } catch (x) { /* */ } }
      msg = e || 'Não consegui trocar a senha. Tente de novo.'; tipo = 'er';
    }
    tela();
  }

  async function iniciar() {
    if (sb || !window.supabase || !CFG.supabaseUrl) return;
    const c = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
    const { data: ss } = await c.auth.getSession(); if (!ss || !ss.session) return;
    const { data: p } = await c.rpc('meu_perfil'); if (!p || !p.length || !PODE.includes(p[0].papel)) return;
    sb = c; botao();
  }
  window.addEventListener('load', () => setTimeout(() => iniciar().catch(console.error), 1500));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !sb) iniciar().catch(console.error); });
  setInterval(() => { if (!sb) iniciar().catch(console.error); }, 60e3);
})();
