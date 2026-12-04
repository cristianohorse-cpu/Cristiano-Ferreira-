/* CRM Fermani · app dos vendedores e do gestor
   Dados no Supabase; cada vendedor só recebe o que é dele (regras no banco). */
(function () {
'use strict';
const CFG = window.CRM_CONFIG || {};
const ETAPAS = ['Em contato', 'Interessado', 'Proposta enviada', 'Pedido fechado', 'Sem interesse', 'Dados incorretos'];
const CANAIS = ['Ligação', 'WhatsApp', 'E-mail', 'Visita', 'Reunião online'];
const ORIGENS = ['Prospecção', 'Pré-vendas', 'Indicação', 'Cliente antigo'];
const FIM = ['Sem interesse', 'Dados incorretos'];
const ORIG_MAPS = 'Estrada+Duilio+Beltramini,+6975,+Valinhos,+SP,+13278-078';
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const IC = {
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  back: '<path d="m15 18-6-6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  cog: '<path d="M3 21V8l6 4V8l6 4V3h6v18z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
  truck: '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>'
};
const svg = (k, s) => `<svg aria-hidden="true" width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]+/g, ' ').trim();
const dig = s => String(s || '').replace(/\D/g, '');
const titulo = s => String(s || '').toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
const primeiro = s => titulo(String(s || '').split(' ')[0]);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hoje = () => iso(new Date());
const addDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const dm = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const dmy = s => s ? dm(s) + '/' + s.slice(0, 4) : '';
const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const semana = s => SEM[new Date(s + 'T12:00').getDay()];
const brl = v => v >= 1e6 ? 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : v >= 1e4 ? 'R$ ' + Math.round(v / 1e3).toLocaleString('pt-BR') + ' mil' : 'R$ ' + Math.round(v || 0).toLocaleString('pt-BR');
const brlFull = v => 'R$ ' + (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const S = { tab: 'pend', view: null, filtro: 'todas', ordem: 'compras', q: '', busca: null, form: {}, eu: null, papel: null,
  clientes: [], contatos: [], prosp: [], pedidos: [], corr: [], vendedores: [], itens: [], parcelas: [], variacao: [], nfs: [], nfItens: [], hist: [], carregado: false, tela: 'login', msg: '' };
const $app = document.getElementById('app'), $nav = document.getElementById('nav');
let sb = null;

/* ---------------- dados ---------------- */
async function todos(tabela, filtro) {
  let out = [], de = 0;
  for (;;) {
    let q = sb.from(tabela).select('*').range(de, de + 999);
    if (filtro) q = filtro(q);
    const { data, error } = await q;
    if (error) throw error;
    out = out.concat(data);
    if (data.length < 1000) return out;
    de += 1000;
  }
}
async function carregar() {
  const [cl, ct, pr, pe, co, it, pa, va, nf, ni] = await Promise.all([
    todos('clientes'), todos('contatos'), todos('prospeccoes'), todos('pedidos'), todos('correcoes'),
    todos('pedido_itens'), todos('parcelas'), todos('cliente_variacao'), todos('nfs'), todos('nf_itens')]);
  S.clientes = cl; S.contatos = ct; S.prosp = pr; S.pedidos = pe; S.corr = co;
  S.itens = it; S.parcelas = pa; S.variacao = va; S.nfs = nf; S.nfItens = ni;
  try { S.avisos = await todos('avisos'); } catch (e) { S.avisos = []; }
  try { S.cob = await todos('cobertura'); } catch (e) { S.cob = []; }
  try { S.trein = await todos('treinamentos'); S.treg = await todos('treinamento_registros'); const r = await sb.rpc('meu_depto'); S.depto = r.error ? null : r.data; } catch (e) { S.trein = []; S.treg = []; S.depto = null; }
  if (S.papel === 'gestor' || S.papel === 'suporte') S.vendedores = await todos('vendedores');
  if (S.papel === 'gestor' || S.papel === 'suporte') { try { S.prog = await todos('programacao'); } catch (e) { S.prog = []; } try { S.prel = await todos('pcp_relatorio'); } catch (e) { S.prel = []; } }
  if (S.papel === 'gestor') { try { S.real = await todos('programacao_real'); } catch (e) { S.real = []; } }
  if (S.papel === 'gestor' || S.papel === 'suporte') { try { S.apont = await todos('apontamentos'); S.apontEm = new Date(); } catch (e) { S.apont = []; } }
  await varalCarregar();
  try { S.vias = await todos('pedido_vias'); } catch (e) { S.vias = []; }
  FX = null; COB = null; VALIT = null; S.carregado = true;
}
const gestor = () => S.papel === 'gestor';
const meus = l => l.filter(x => (x.resp || x.vendedor) === S.eu);
const minhaCarteira = () => meus(S.clientes);
function corrDe(c) { const o = {}; S.corr.filter(x => x.cliente_codigo === c.codigo && x.vendedor === c.resp).sort((a, b) => a.quando < b.quando ? -1 : 1).forEach(x => { o[x.campo] = x.depois; }); return o; }
function cliente(codigo, resp) {
  const c = S.clientes.find(x => x.codigo === String(codigo) && x.resp === (resp || S.eu)); if (!c) return null;
  const o = corrDe(c);
  return Object.assign({}, c, { cidade: o.cidade ?? c.cidade, telefone: o.telefone ?? c.telefone, contato: o.contato ?? c.contato, cnpj: o.cnpj ?? c.cnpj, _corr: Object.keys(o) });
}
const ordemCont = (a, b) => ((b.data || '') + (b.criado || '')) > ((a.data || '') + (a.criado || '')) ? 1 : -1;
function contatosDe(tipo, ref, vend) {
  vend = vend || S.eu;
  return S.contatos.filter(c => c.tipo === tipo && c.vendedor === vend && (tipo === 'C' ? c.cliente_codigo === String(ref) : c.prospeccao_id === ref)).sort(ordemCont);
}
function ultimosPorCliente(vend) {
  const m = new Map();
  S.contatos.filter(c => c.tipo === 'C' && (!vend || c.vendedor === vend)).sort(ordemCont).forEach(c => { const k = c.vendedor + '|' + c.cliente_codigo; if (!m.has(k)) m.set(k, c); });
  return m;
}
function pendencias(vend) {
  const out = [], ult = ultimosPorCliente(vend);
  ult.forEach(u => {
    if (!u.prox || FIM.includes(u.etapa)) return;
    const c = S.clientes.find(x => x.codigo === u.cliente_codigo && x.resp === u.vendedor) || S.clientes.find(x => x.codigo === u.cliente_codigo && cobreDe(u.vendedor).includes(x.resp));
    out.push({ tipo: 'C', ref: u.cliente_codigo, vend: u.vendedor, resp: c ? c.resp : u.vendedor, nome: c ? c.nome : (u.cliente_codigo || ''), prox: u.prox, hora: u.hora, acao: u.acao || u.obs, quem: u.falou, etapa: u.etapa });
  });
  S.prosp.filter(p => !vend || p.vendedor === vend).forEach(p => {
    if (p.prox && !FIM.includes(p.etapa)) out.push({ tipo: p.origem === 'Pré-vendas' ? 'N' : 'P', ref: p.id, vend: p.vendedor, nome: p.nome, prox: p.prox, hora: p.hora, acao: p.acao || p.obs, quem: p.contato, etapa: p.etapa });
  });
  return out.sort((a, b) => (a.prox + (a.hora || '99')) < (b.prox + (b.hora || '99')) ? -1 : 1);
}
const tagTipo = t => t === 'C' ? '<span class="tag">Carteira</span>' : t === 'N' ? '<span class="tag ok">Cliente novo</span>' : '<span class="tag p">Prospecção</span>';

/* ---------------- busca ---------------- */
async function buscar(q) {
  const r = { q, meus: [], prosp: [], outros: [], comum: false, livre: false, curta: false };
  const nq = norm(q), dq = dig(q);
  if (nq.length < 3 && dq.length < 8) { r.curta = true; return r; }
  minhaCarteira().forEach(c0 => { const c = cliente(c0.codigo); if ((nq.length >= 3 && norm(c.nome).includes(nq)) || (dq.length >= 8 && dig(c.cnpj).startsWith(dq.slice(0, 8)))) r.meus.push(c); });
  meus(S.prosp).forEach(p => { if ((nq.length >= 3 && norm(p.nome).includes(nq)) || (dq.length >= 8 && dig(p.cnpj).startsWith(dq.slice(0, 8)))) r.prosp.push(p); });
  const { data, error } = await sb.rpc('consulta_empresa', { q });
  if (error) { r.erro = true; return r; }
  (data || []).forEach(x => {
    if (x.tipo === 'comum') { r.comum = true; return; }
    if (x.responsavel === S.eu) { if (x.tipo === 'cliente' && !r.meus.length) r.outros.push({ k: 'sua', txt: x.forte ? 'NA SUA CARTEIRA' : 'NOME PARECIDO NA SUA CARTEIRA', sub: 'Procure na aba Carteira.' }); return; }
    if (x.tipo === 'cliente') r.outros.push({ k: x.forte ? 'cli' : 'par', txt: x.forte ? 'JÁ É CLIENTE' : 'NOME PARECIDO', sub: (x.forte ? 'Responsável: ' : 'Cliente de ') + titulo(x.responsavel) + (x.forte ? '' : ' · confirme pelo CNPJ') });
    else { const fech = x.etapa === 'Pedido fechado'; r.outros.push({ k: 'pro', txt: x.forte ? (fech ? 'JÁ VIROU PEDIDO' : 'EM PROSPECÇÃO') : 'NOME PARECIDO EM PROSPECÇÃO', sub: 'Com ' + titulo(x.responsavel) + (x.desde ? ' desde ' + dm(x.desde) : '') + (x.etapa && !fech ? ' · ' + x.etapa : '') }); }
  });
  r.outros.sort((a, b) => (a.k === 'cli' || a.k === 'pro' ? 0 : 1) - (b.k === 'cli' || b.k === 'pro' ? 0 : 1));
  if (r.comum && r.outros.length) r.comum = false;
  r.livre = !r.meus.length && !r.prosp.length && !r.outros.length && !r.comum;
  return r;
}

/* ---------------- pedaços de tela ---------------- */
const head = inner => `<div class="head">${inner}</div>`;
const topo = sub => `<div class="brand"><img class="logo" src="logo_branco.png" alt="Fermani Embalagens">${gestor() ? '<span class="test">GESTOR</span>' : ''}</div>${sub || ''}`;
const voltar = () => `<button class="back" data-act="voltar" aria-label="Voltar">${svg('back')}</button>`;
const opts = (l, v) => l.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
function acoes(nome, ci, uf, tel) {
  const t = dig(tel), rota = 'https://www.google.com/maps/dir/?api=1&origin=' + ORIG_MAPS + '&destination=' + encodeURIComponent((nome || '') + ' ' + (ci || '') + ' ' + (uf || ''));
  return `<div class="acts"><a class="act" href="tel:${esc(t)}">${svg('phone', 20)}Ligar</a>${t.length >= 10 ? `<a class="act" href="https://wa.me/55${esc(t)}" target="_blank" rel="noopener">${svg('wa', 20)}WhatsApp</a>` : `<span class="act" style="opacity:.5">${svg('wa', 20)}Sem celular</span>`}<a class="act" href="${esc(rota)}" target="_blank" rel="noopener">${svg('pin', 20)}Rota</a></div>`;
}
function historico(hist, vazio) {
  return `<div class="card"><div class="h2">Histórico</div>${hist.length ? hist.map((x, i) => `<div class="tl"><div class="dot${i ? ' g' : ''}"></div><div class="grow"><span class="sub">${dmy(x.data)} · ${esc([x.canal, x.etapa].filter(Boolean).join(' · ') || 'Anotação')}${x.falou ? ' · ' + esc(x.falou) : ''}</span><span class="txt">${esc(x.obs || x.acao || '')}</span>${x.pedido ? `<span class="sub">Pedido ${esc(x.pedido)}${x.valor ? ' · ' + brlFull(x.valor) : ''}</span>` : ''}</div></div>`).join('') : `<span class="sub">${esc(vazio || 'Nenhum contato registrado ainda.')}</span>`}</div>`;
}
function proximo(prox, hora, acao) {
  if (!prox) return '';
  const h = hoje(), over = prox < h, d = diasEntre(prox, h);
  return `<div class="alert${over ? ' bad' : ''}"><span class="lbl">PRÓXIMO CONTATO · ${over ? 'ATRASADO ' + d + (d > 1 ? ' DIAS' : ' DIA') : prox === h ? 'HOJE' + (hora ? ' ÀS ' + esc(hora) : '') : dm(prox) + (hora ? ' ÀS ' + esc(hora) : '')}</span><span class="txt">${esc(acao || 'Sem ação anotada')}</span></div>`;
}

/* ---------------- telas ---------------- */
/* ---------- férias e cobertura de carteira ----------
   Tabela cobertura: titular (de férias), substituto (cuida da carteira), ate (data de volta; vazio = até o gestor encerrar). */
const cobAtiva = x => !x.ate || x.ate >= hoje();
const cobreDe = vend => (S.cob || []).filter(x => x.substituto === vend && cobAtiva(x)).map(x => x.titular);
const feriasDe = vend => (S.cob || []).find(x => x.titular === vend && cobAtiva(x)) || null;
const substitutosDe = tit => (S.cob || []).filter(x => x.titular === tit).map(x => x.substituto);
const podeCliente = c => c && (c.resp === S.eu || cobreDe(S.eu).includes(c.resp));
function contatosCliente(c) { const vs = [c.resp, ...substitutosDe(c.resp)]; return S.contatos.filter(x => x.tipo === 'C' && x.cliente_codigo === String(c.codigo) && vs.includes(x.vendedor)).sort(ordemCont); }
/* meta mínima de contatos por dia útil (decisão do Cristiano em 15/11/2026) */
const META_MIN = { 'RAFAELLE ALMEIDA': 15 };
function diaUtilAnterior() { const d = new Date(); do { d.setDate(d.getDate() - 1); } while (d.getDay() === 0 || d.getDay() === 6); return iso(d); }
const contatosNoDia = (vend, dia) => S.contatos.filter(x => x.vendedor === vend && x.data === dia && (x.tipo === 'C' || x.tipo === 'P')).length;

/* ---------- agenda de contatos (cobrança do Fernandinho) ----------
   Regra: todo cliente da carteira precisa de contato registrado dentro do prazo.
   Prazo: 30 dias para Faixa A ou quem comprou/abriu em 2026; 60 dias para Faixa B; 180 dias para os demais.
   Retorno marcado para o futuro conta como agendado (em dia até a data marcada). */
const PRAZO_CONTATO = c => (c.faixa === 'A' || /Ativo|Aberto/i.test(c.segmento || '')) ? 30 : c.faixa === 'B' ? 60 : 180;
const diasDe = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
let COB = null;
function cobranca(vend) {
  COB = COB || {};
  if (COB[vend]) return COB[vend];
  const h = hoje(), sem = addDias(7), fer = feriasDe(vend), cobre = cobreDe(vend);
  if (fer) return (COB[vend] = { ferias: fer, l: [], atras: [], cota: 0, hoje: [], semana: [], nunca: 0, venc: 0, emdia: 0 });
  const l = S.clientes.filter(c => c.resp === vend || cobre.includes(c.resp)).map(c0 => {
    const c = cliente(c0.codigo, c0.resp) || c0, u = contatosCliente(c)[0], prazo = PRAZO_CONTATO(c);
    if (u && u.etapa === 'Dados incorretos') return null;
    const ultData = u ? u.data : null, prazoFinal = ultData ? diasDe(ultData, u.etapa === 'Sem interesse' ? 180 : prazo) : null;
    const vence = u && u.prox && u.prox > (prazoFinal || '') ? u.prox : prazoFinal;
    const st = !ultData ? 'nunca' : vence < h ? 'vencido' : vence <= sem ? 'semana' : 'emdia';
    const dias = ultData ? diasEntre(ultData, h) : null;
    return { c, u, prazo, ultData, vence, st, dias, peso: (prazo === 30 ? 3 : prazo === 60 ? 2 : 1), coberto: c.resp !== vend };
  }).filter(Boolean);
  const pri = (a, b) => (b.peso - a.peso) || ((b.c.vendas_2026 || 0) - (a.c.vendas_2026 || 0)) || ((a.vence || '0') < (b.vence || '0') ? -1 : 1);
  const atras = l.filter(x => x.st === 'nunca' || x.st === 'vencido').sort(pri);
  // cota do dia: zera o atraso dentro do próprio prazo (≈ 20 dias úteis por mês)
  const cota = atras.length ? Math.max(3, META_MIN[vend] || 0, Math.ceil(atras.reduce((s, x) => s + 1 / (x.prazo * 20 / 30), 0))) : 0;
  return (COB[vend] = { l, atras, cota: Math.min(cota, atras.length), hoje: atras.slice(0, cota), semana: l.filter(x => x.st === 'semana').sort(pri),
    nunca: l.filter(x => x.st === 'nunca').length, venc: l.filter(x => x.st === 'vencido').length, emdia: l.filter(x => x.st === 'emdia' || x.st === 'semana').length });
}
const tagCob = x => x.st === 'nunca' ? '<span class="tag bad">Nunca contatado</span>' : x.st === 'vencido' ? `<span class="tag bad">${x.dias} dias sem contato</span>` : x.st === 'semana' ? `<span class="tag p">Vence ${dm(x.vence)}</span>` : `<span class="tag ok">Em dia até ${dm(x.vence)}</span>`;
const cardCob = (x, vend) => `<button class="card${x.st === 'nunca' || x.st === 'vencido' ? ' over' : ''}" data-act="abrir" data-tipo="C" data-ref="${esc(x.c.codigo)}"${x.c.resp !== S.eu ? ` data-resp="${esc(x.c.resp)}"` : ''}><div class="row"><span class="name">${esc(x.c.nome)}</span>${tagCob(x)}</div>${x.coberto ? `<div class="sub" style="color:var(--gold);font-weight:600">Carteira de ${esc(titulo(x.c.resp))} · férias</div>` : ''}
  <div class="sub">Faixa ${esc(x.c.faixa || '–')} · contato a cada ${x.prazo} dias · ${x.c.vendas_2026 ? '2026: ' + brl(x.c.vendas_2026) : 'sem compras em 2026'}${x.ultData ? ' · último ' + dm(x.ultData) : ''}</div>
  <div class="sub">${esc(titulo(x.c.cidade || ''))}${x.c.telefone ? ' · ' + esc(x.c.telefone) : ''}${x.c.contato ? ' · ' + esc(x.c.contato) : ''}</div></button>`;
function blocoCobranca() {
  const k = cobranca(S.eu); if (k.ferias) return `<div class="sec">📞 Agenda de contatos · em férias (carteira com ${esc(titulo(k.ferias.substituto))})</div>`; if (!k.l.length) return '';
  if (!k.atras.length) return `<div class="sec ok">📞 Agenda de contatos · tudo em dia</div>`;
  return `<div class="sec gold" style="display:flex;align-items:center;gap:6px">${FERN_SVG(20)} Contatos de hoje · ${k.hoje.length}</div>` + k.hoje.map(x => cardCob(x, S.eu)).join('') +
    `<button class="btn ghost sm" data-act="cobranca" style="align-self:flex-start">Ver a agenda completa · ${k.atras.length} fora do prazo</button>`;
}
function telaCobranca(vend) {
  vend = vend || S.eu;
  const k = cobranca(vend), f = S.fcob || 'atras', q = norm(S.qcob || '');
  const base = f === 'atras' ? k.atras : f === 'semana' ? k.semana : f === 'nunca' ? k.l.filter(x => x.st === 'nunca') : k.l.filter(x => x.st === 'emdia').sort((a, b) => a.vence < b.vence ? -1 : 1);
  const l = base.filter(x => !q || norm(x.c.nome).includes(q) || norm(x.c.cidade || '').includes(q));
  const pct = k.l.length ? Math.round(k.emdia / k.l.length * 100) : 100;
  return head(`${voltar()}<div class="hi">${vend === S.eu ? 'Sua carteira' : esc(titulo(vend))} · ${k.l.length} clientes</div><h1>Agenda de contatos</h1><div class="kpis"><div class="kpi gold"><strong>${pct}%</strong><span>em dia</span></div><div class="kpi${k.venc ? ' bad' : ''}"><strong>${k.venc}</strong><span>fora do prazo</span></div><div class="kpi${k.nunca ? ' bad' : ''}"><strong>${k.nunca}</strong><span>nunca contatados</span></div></div><div class="search"><input id="qcob" type="search" placeholder="Cliente ou cidade" value="${esc(S.qcob || '')}" aria-label="Buscar na agenda"></div>`) +
  `<div class="main">${vend !== S.eu ? cardTermometro(vend, true) : ''}${k.ferias ? `<div class="alert"><span class="lbl">EM FÉRIAS</span><span class="txt">A carteira está com ${esc(titulo(k.ferias.substituto))}${k.ferias.ate ? ' até ' + dm(k.ferias.ate) : ''}. Os contatos dela aparecem aqui quando a cobertura terminar.</span></div>` : ''}${cobreDe(vend).length ? `<div class="alert"><span class="lbl">COBRINDO FÉRIAS</span><span class="txt">Inclui a carteira de ${cobreDe(vend).map(t => esc(titulo(t))).join(', ')}. Prioridade: Faixa A, clientes ativos e quem compra mais.</span></div>` : ''}<div class="fern"><span class="av">${FERN_SVG(44)}</span><div class="bal"><span class="quem">Fernandinho · agenda de contatos</span><div class="fala">${k.atras.length ? `Para colocar a carteira em dia, a meta é <b>${k.cota} contato${k.cota === 1 ? '' : 's'} por dia útil</b>. Comece pelos de cima: Faixa A e quem compra mais.` : 'Carteira em dia. Continue registrando cada contato no app.'}</div><div class="dica">Prazo de contato: Faixa A ou cliente ativo em 2026, a cada 30 dias · Faixa B, 60 dias · demais, 180 dias. Só vale contato registrado no app.</div></div></div>
  <div class="chips" role="group" aria-label="Filtrar">${[['atras', `Fora do prazo · ${k.atras.length}`], ['semana', `Vencem em 7 dias · ${k.semana.length}`], ['nunca', `Nunca contatados · ${k.nunca}`], ['emdia', 'Em dia']].map(([c, t]) => `<button class="chip" data-act="fcob" data-v="${c}" aria-pressed="${f === c}">${t}</button>`).join('')}</div>
  ${l.slice(0, 150).map(x => cardCob(x, vend)).join('') || '<div class="empty"><b>Nada nesta lista</b></div>'}
  ${l.length > 150 ? `<p class="note">Mostrando 150 de ${l.length}. Use a busca para achar os outros.</p>` : ''}</div>`;
}
function blocoCobrancaEquipe() {
  const nomes = [...new Set(S.clientes.map(c => c.resp).filter(Boolean))].sort();
  const ont = diaUtilAnterior();
  const linhas = nomes.map(v => { const k = cobranca(v), tm = termometro(v); return { v, tm, fer: k.ferias, n: k.l.length, pct: k.l.length ? Math.round(k.emdia / k.l.length * 100) : 100, venc: k.venc, nunca: k.nunca, cota: k.cota, ont: contatosNoDia(v, ont) }; }).filter(x => x.n || x.fer).sort((a, b) => (!!a.fer - !!b.fer) || ((a.tm ? a.tm.nota : 0) - (b.tm ? b.tm.nota : 0)));
  return `<div class="card"><div class="h2" style="display:flex;align-items:center;gap:6px">${FERN_SVG(22)} Agenda de contatos da equipe</div><div class="sub">Toque no vendedor para ver a agenda dele. Meta = contatos por dia útil para pôr a carteira em dia. Ontem = contatos registrados no último dia útil (em vermelho, abaixo da meta). 🌡️ = termômetro de 0 a 100 (verde 80+, amarelo 50–79, vermelho abaixo de 50).</div><div class="scroll"><table class="tbl"><thead><tr><th>Vendedor</th><th style="text-align:right">🌡️</th><th style="text-align:right">Carteira</th><th style="text-align:right">Em dia</th><th style="text-align:right">Fora</th><th style="text-align:right">Nunca</th><th style="text-align:right">Meta</th><th style="text-align:right">Ontem</th></tr></thead><tbody>
   ${linhas.map(l => l.fer ? `<tr><td>${esc(titulo(l.v))}</td><td colspan="7" class="sub">Férias · carteira com ${esc(titulo(l.fer.substituto))}${l.fer.ate ? ' até ' + dm(l.fer.ate) : ''}</td></tr>` : `<tr data-act="cobranca" data-v="${esc(l.v)}" style="cursor:pointer"><td><u>${esc(titulo(l.v))}</u></td><td class="n" style="color:${l.tm.cor};font-weight:700">${l.tm.nota}</td><td class="n">${l.n}</td><td class="n"${l.pct < 50 ? ' style="color:var(--bad);font-weight:600"' : ''}>${l.pct}%</td><td class="n">${l.venc}</td><td class="n">${l.nunca}</td><td class="n">${l.cota}</td><td class="n"${l.cota && l.ont < l.cota ? ' style="color:var(--bad);font-weight:600"' : ''}>${l.ont}</td></tr>`).join('')}
   </tbody></table></div>${blocoFerias()}</div>`;
}
function blocoFerias() {
  const l = (S.cob || []).filter(cobAtiva), nomes = [...new Set(S.clientes.map(c => c.resp).filter(Boolean))].sort();
  const opt = sel => nomes.map(v => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(titulo(v))}</option>`).join('');
  return `<div class="h2" style="margin-top:10px">Férias e cobertura de carteira</div>
   ${l.map(x => `<div class="row sub"><span>${esc(titulo(x.titular))} → ${esc(titulo(x.substituto))}${x.ate ? ' até ' + dm(x.ate) : ' (até encerrar)'}</span><button class="btn ghost sm" data-act="cobfim" data-ref="${esc(x.id)}">Encerrar</button></div>`).join('') || '<div class="sub">Ninguém de férias.</div>'}
   <div class="grid2" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:6px"><div class="field"><label for="cob_t">De férias</label><select id="cob_t">${opt('')}</select></div><div class="field"><label for="cob_s">Quem cobre</label><select id="cob_s">${opt('')}</select></div></div>
   <div class="field"><label for="cob_ate">Volta em (opcional)</label><input id="cob_ate" type="date"></div>
   <button class="btn sm" data-act="cobnova" style="align-self:flex-start">Salvar cobertura</button>`;
}

/* ---------- termômetro do vendedor (0 a 100) ----------
   Pesos (decisão de 15/11/2026): contatos de ontem × meta 30 · carteira em dia 25 · vendas do mês no ritmo do mês anterior 20 · retornos sem atraso 15 · prospecção ativa 10. */
function termometro(vend) {
  const k = cobranca(vend); if (k.ferias) return null;
  const n = numerosDe(vend), hj = new Date(), fimMes = new Date(hj.getFullYear(), hj.getMonth() + 1, 0).getDate(), pctMes = hj.getDate() / fimMes;
  const ont = contatosNoDia(vend, diaUtilAnterior());
  const itens = [
    { k: 'cont', t: 'Contatos de ontem × meta', p: 30, v: k.cota ? Math.min(1, ont / k.cota) : 1, txt: k.cota ? `${ont} de ${k.cota}` : 'sem meta' },
    { k: 'cart', t: 'Carteira em dia', p: 25, v: k.l.length ? k.emdia / k.l.length : 1, txt: k.l.length ? Math.round(k.emdia / k.l.length * 100) + '%' : '–' },
    { k: 'vend', t: 'Vendas no ritmo do mês anterior', p: 20, v: n.totAnt > 0 ? Math.min(1, n.tot / (n.totAnt * pctMes)) : (n.tot > 0 ? 1 : 0.5), txt: n.totAnt > 0 ? Math.round(n.tot / (n.totAnt * pctMes) * 100) + '% do ritmo' : brl(n.tot) },
    { k: 'ret', t: 'Retornos sem atraso', p: 15, v: Math.max(0, 1 - n.atr / 10), txt: n.atr ? `${n.atr} atrasado${n.atr === 1 ? '' : 's'}` : 'em dia' },
    { k: 'pro', t: 'Prospecção ativa', p: 10, v: Math.min(1, n.prosp / 5), txt: `${n.prosp} de 5` }];
  const nota = Math.round(itens.reduce((s, x) => s + x.p * x.v, 0));
  const fraco = itens.slice().sort((a, b) => (a.v * a.p - a.p) - (b.v * b.p - b.p))[0];
  const cor = nota >= 80 ? 'var(--ok)' : nota >= 50 ? 'var(--gold)' : 'var(--bad)', rot = nota >= 80 ? 'Em dia' : nota >= 50 ? 'Atenção' : 'Precisa reagir';
  return { nota, itens, fraco, cor, rot };
}
function cardTermometro(vend, detalhe) {
  const t = termometro(vend); if (!t) return '';
  const linha = x => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:8px;align-items:center"><div><div class="sub" style="display:flex;justify-content:space-between;gap:6px"><span>${x.t}</span><b>${x.txt}</b></div><div class="bar" style="height:6px"><i style="width:${Math.round(x.v * 100)}%;background:${x.v >= .8 ? 'var(--ok)' : x.v >= .5 ? 'var(--gold)' : 'var(--bad)'}"></i></div></div><span class="sub" style="text-align:right">${Math.round(x.v * x.p)} de ${x.p} pts</span></div>`;
  return `<div class="card" style="border-left:4px solid ${t.cor}"><div class="row"><span class="name">🌡️ ${vend === S.eu ? 'Seu termômetro' : 'Termômetro de ' + esc(titulo(vend))}</span><b class="num" style="font-size:22px;color:${t.cor}">${t.nota}</b></div>
   <div class="bar" role="img" aria-label="Termômetro ${t.nota} de 100" style="height:12px"><i style="width:${t.nota}%;background:${t.cor}"></i></div>
   <div class="sub"><b style="color:${t.cor}">${t.rot}</b> · O que mais pesa agora: <b>${t.fraco.t.toLowerCase()}</b> (${t.fraco.txt}).</div>
   ${detalhe ? t.itens.map(linha).join('') : `<button class="btn ghost sm" data-act="termo" data-v="${esc(vend)}" style="align-self:flex-start">Ver como a nota é feita</button>`}</div>`;
}
function telaTermometro(vend) {
  vend = vend || S.eu;
  return head(`${voltar()}<div class="hi">${vend === S.eu ? 'Como estão os seus trabalhos' : esc(titulo(vend))}</div><h1>Termômetro</h1>`) +
  `<div class="main">${cardTermometro(vend, true)}<div class="fern"><span class="av">${FERN_SVG(44)}</span><div class="bal"><span class="quem">Fernandinho · como subir a nota</span><div class="fala">A nota vai de 0 a 100. <b>80 ou mais</b> é verde, <b>50 a 79</b> é atenção e <b>abaixo de 50</b> precisa reagir.</div><div class="dica">Pesos: contatos de ontem × meta 30 · carteira em dia 25 · vendas no ritmo do mês anterior 20 · retornos sem atraso 15 · pelo menos 5 prospecções ativas 10. Tudo é contado pelo que está registrado no app.</div></div></div>
   <button class="btn ghost" data-act="cobranca" data-v="${esc(vend)}">📞 Abrir a agenda de contatos</button></div>`;
}

/* ---------- Fernandinho: a persona do CRM ---------- */
const FERN_SVG = s => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#0E4C5C"/><line x1="24" y1="8" x2="24" y2="13" stroke="#C8963E" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="7" r="3" fill="#E8C27A"/><rect x="8" y="20" width="4" height="9" rx="2" fill="#C8963E"/><rect x="36" y="20" width="4" height="9" rx="2" fill="#C8963E"/><rect x="11" y="13" width="26" height="23" rx="8" fill="#F2F6F7"/><circle cx="19" cy="23" r="3.3" fill="#0A3440"/><circle cx="29" cy="23" r="3.3" fill="#0A3440"/><circle cx="20.1" cy="21.9" r="1.1" fill="#fff"/><circle cx="30.1" cy="21.9" r="1.1" fill="#fff"/><path d="M18.5 29.5q5.5 4.2 11 0" stroke="#C8963E" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
(function () { const st = document.createElement('style'); st.textContent = '.fern{display:flex;gap:12px;align-items:flex-start;background:var(--card);border-radius:14px;padding:14px;border-left:4px solid var(--gold)}.fern .av{flex:none;line-height:0}.fern .bal{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.fern .quem{font-size:12px;font-weight:700;letter-spacing:.06em;color:var(--petrol);text-transform:uppercase}.fern .fala{font-size:15px;line-height:1.45}.fern .dica{font-size:13px;color:var(--muted)}.fern .x{background:none;border:0;color:var(--muted);font-size:20px;line-height:1;padding:0 2px;cursor:pointer;flex:none}'; document.head.appendChild(st); })();
const plural = (n, s, p) => `<b>${n} ${n === 1 ? s : p}</b>`;
function fernandinho() {
  const chave = 'fern-' + hoje() + '-' + S.tab;
  try { if (localStorage.getItem(chave)) return ''; } catch (e) { }
  const hr = new Date().getHours(), saud = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite', h = hoje(), ontem = addDias(-1);
  const frases = []; let dica = '';
  const nAv = avisosAbertos().length;
  if (S.tab === 'entregas' || S.papel === 'suporte') {
    const l = itensAbertos(() => true), atr = l.filter(x => x.s.atrasado).length, bx = l.filter(x => !x.s.aberto && x.s.precisaBaixa).length;
    let pr = 0, pc = 0; try { pr = prontasExpedir().length; pc = pedidosFluxo().filter(x => x.completo).length; } catch (e) { }
    if (pr) frases.push(`A fábrica deixou ${plural(pr, 'O.F. pronta', 'O.F.s prontas')} para expedir${pc ? `, fechando ${plural(pc, 'pedido completo', 'pedidos completos')}` : ''}.`);
    if (atr) frases.push(`Temos ${plural(atr, 'entrega atrasada', 'entregas atrasadas')}${bx ? ` e ${plural(bx, 'item', 'itens')} para confirmar baixa` : ''}.`);
    else if (bx) frases.push(`Tem ${plural(bx, 'item', 'itens')} para confirmar baixa.`);
    dica = pr ? 'Sugestão: comece pelas O.F.s prontas, para a caixa não ficar parada na fábrica.' : atr ? 'Sugestão: comece pelas atrasadas.' : '';
  } else {
    const all = pendencias(S.eu), nHj = all.filter(p => p.prox === h).length, nAtr = all.filter(p => p.prox < h).length;
    const meusPed = (S.pedidos || []).filter(p => (gestor() || p.vendedor === S.eu) && p.data >= ontem).length;
    const ea = itensAbertos(p => gestor() || p.vendedor === S.eu).filter(x => x.s.atrasado).length;
    if (nHj || nAtr) frases.push(`Hoje você tem ${nHj ? plural(nHj, 'retorno', 'retornos') + ' marcado' + (nHj === 1 ? '' : 's') : 'nenhum retorno marcado'}${nAtr ? ` e ${plural(nAtr, 'retorno atrasado', 'retornos atrasados')}` : ''}.`);
    if (meusPed) frases.push(`Entr${meusPed === 1 ? 'ou' : 'aram'} ${plural(meusPed, gestor() ? 'pedido novo' : 'pedido novo seu', gestor() ? 'pedidos novos' : 'pedidos novos seus')} desde ontem.`);
    if (ea) frases.push(`${gestor() ? 'Na empresa, ' : 'Dos seus pedidos, '}${plural(ea, 'entrega está atrasada', 'entregas estão atrasadas')}.`);
    const kc = cobranca(S.eu), ont = contatosNoDia(S.eu, diaUtilAnterior());
    if (kc.cota && !gestor()) frases.push(ont >= kc.cota ? `Ontem você registrou ${plural(ont, 'contato', 'contatos')} e bateu a meta de ${kc.cota}. Muito bem!` : `Ontem você registrou ${plural(ont, 'contato', 'contatos')}; a meta é ${kc.cota} por dia.`);
    if (kc.atras.length) frases.push(`Você tem ${plural(kc.atras.length, 'cliente', 'clientes')} sem contato no prazo${cobreDe(S.eu).length ? ' (incluindo a carteira de ' + cobreDe(S.eu).map(titulo).join(', ') + ', de férias)' : ''}; separei ${plural(kc.hoje.length, 'contato', 'contatos')} para hoje logo abaixo.`);
    dica = nAtr ? 'Sugestão: comece pelos retornos atrasados; cliente esperando é venda escapando.' : nHj ? 'Sugestão: faça os retornos de hoje ainda pela manhã.' : kc.atras.length ? 'Lembrete: nenhum cliente pode ficar sem contato. Registre cada ligação no app.' : '';
  }
  if (nAv) frases.push(`Deixei ${plural(nAv, 'aviso', 'avisos')} para você logo abaixo.`);
  if (!frases.length) frases.push('Tudo em dia por aqui. Bom trabalho!');
  return `<div class="fern" role="status"><span class="av">${FERN_SVG(44)}</span><div class="bal"><span class="quem">Fernandinho · assistente do CRM</span>
    <div class="fala">${saud}, ${esc(primeiro(S.eu))}! ${frases.join(' ')}</div>${dica ? `<div class="dica">${dica}</div>` : ''}</div>
    <button class="x" data-act="fernok" aria-label="Fechar o recado do Fernandinho até amanhã" title="Fechar até amanhã">×</button></div>`;
}

function telaLogin() {
  const novo = S.tela === 'primeiro';
  return head(`<div class="brand"><img class="logo" src="logo_branco.png" alt="Fermani Embalagens"></div><h1>CRM Comercial</h1><div class="hi">${novo ? 'Primeiro acesso: crie a sua senha' : 'Entre com o seu e-mail da Fermani'}</div>`) +
  `<form class="main login" id="flogin">
    <div class="fern"><span class="av">${FERN_SVG(44)}</span><div class="bal"><span class="quem">Fernandinho · assistente do CRM</span><div class="fala">Oi! Eu sou o Fernandinho. Cuido dos pedidos, das notas e das entregas, e te aviso do que precisa de atenção.</div></div></div>
    <div class="field"><label for="l_email">E-mail</label><input id="l_email" type="email" autocomplete="username" required value="${esc(S.form.email || '')}"></div>
    <div class="field"><label for="l_senha">${novo ? 'Crie uma senha (mínimo 8 caracteres)' : 'Senha'}</label><input id="l_senha" type="password" autocomplete="${novo ? 'new-password' : 'current-password'}" minlength="${novo ? 8 : 1}" required></div>
    ${S.msg ? `<p class="err" role="alert">${esc(S.msg)}</p>` : ''}
    <button class="btn" type="submit">${novo ? 'Criar senha e entrar' : 'Entrar'}</button>
    <button class="link" type="button" data-act="${novo ? 'login' : 'primeiro'}">${novo ? 'Já tenho senha' : 'Primeiro acesso? Criar senha'}</button>
    <p class="note">Esqueceu a senha? Fale com o Cristiano.</p>
  </form>`;
}
function telaSemAcesso() {
  return head(topo('<h1>Acesso ainda não liberado</h1>')) + `<div class="main"><div class="empty"><b>Seu e-mail ainda não está cadastrado no CRM</b><span>Peça ao Cristiano para liberar o seu acesso com este e-mail. Depois, entre de novo.</span></div><button class="btn ghost" data-act="sair">${svg('out', 18)} Sair</button></div>`;
}

/* ---------- avisos do Fernandinho ---------- */
function avisosAbertos() { return (S.avisos || []).filter(a => a.status !== 'resolvido' && (!a.para || a.para === S.eu || veTudo())).sort((a, b) => (b.criado || '') > (a.criado || '') ? 1 : -1); }
function blocoAvisos() {
  const l = avisosAbertos(); if (!l.length) return '';
  const tag = t => ({ cliente: 'Cliente', pedido: 'Pedido', entrega: 'Entrega', cadastro: 'Cadastro' })[t] || 'Aviso';
  return `<div class="sec gold" style="display:flex;align-items:center;gap:6px">${FERN_SVG(20)} Avisos do Fernandinho · ${l.length}</div>` + l.slice(0, 30).map(a => `<div class="card aviso"><div class="row"><span class="name">${esc(a.titulo)}</span><span class="tag p">${tag(a.tipo)}</span></div>
    ${a.texto ? `<div class="txt">${esc(a.texto)}</div>` : ''}<div class="sub">${esc([a.para && veTudo() ? 'Para ' + titulo(a.para) : '', a.criado ? 'Desde ' + dm(String(a.criado).slice(0, 10)) : ''].filter(Boolean).join(' · '))}</div>
    <div class="confirm">${a.pedido ? `<button class="btn ghost sm" data-act="pedido" data-ref="${a.pedido}">Ver pedido</button>` : ''}<button class="btn sm" data-act="avisook" data-ref="${esc(a.id)}">Resolvido</button></div></div>`).join('');
}
async function resolverAviso(id) {
  const { error } = await sb.from('avisos').update({ status: 'resolvido', resolvido_por: S.eu, resolvido_em: new Date().toISOString() }).eq('id', id);
  if (error) { toast('Não foi possível marcar. Tente de novo.'); return; }
  const a = (S.avisos || []).find(x => x.id === id); if (a) a.status = 'resolvido'; toast('Aviso resolvido. Obrigado!');
}

/* ---------- varal de clientes (decisão de 02/12/2026) ----------
   Clientes antigos do PCBOOT sem vendedor no CRM ficam no varal. O vendedor pega ("Pegue o seu"), tem 7 dias úteis
   para registrar o contato e pedir a transferência; a Carla transfere no PCBOOT depois do e-mail e marca no app.
   Limite de 10 por vendedor. Sem contato no prazo, o cliente volta ao varal e fica bloqueado 30 dias para quem o pegou.
   Regras no banco (funções varal_*); o vendedor só vê telefone e e-mail do que pegou. */
const CARLA_EMAIL = 'vendas@fermaniembalagens.com.br';
async function varalCarregar() {
  try { const c = await sb.from('varal_config').select('*').eq('id', 1).single(); S.varalCfg = c.data || null; } catch (e) { S.varalCfg = null; }
  try { S.varalMeus = await todos('varal', q => q.neq('status', 'disponivel')); } catch (e) { S.varalMeus = []; }
}
const varalAberto = () => !!(S.varalCfg && S.varalCfg.inicio && S.varalCfg.inicio <= hoje());
const varalMeusAtivos = () => (S.varalMeus || []).filter(v => v.pego_por === S.eu && ['pego', 'pedido'].includes(v.status));
function diasUteisAte(d) { if (!d) return 0; let n = 0; const a = new Date(hoje() + 'T12:00'), b = new Date(d + 'T12:00'); while (a < b) { a.setDate(a.getDate() + 1); if (a.getDay() % 6) n++; } return n; }
function blocoVaral() {
  if (suporte()) { const p = (S.varalMeus || []).filter(v => v.status === 'pedido'); return p.length ? `<button class="alert" data-act="varal" style="text-align:left;font:inherit;color:inherit"><span class="lbl">🧺 VARAL · ${p.length} ${p.length === 1 ? 'PEDIDO' : 'PEDIDOS'} DE TRANSFERÊNCIA</span><span class="txt">Confira o e-mail do vendedor, transfira no PCBOOT e marque "Transferido".</span></button>` : ''; }
  if (!gestor() && !varalAberto()) return '';
  const m = varalMeusAtivos(), lim = (S.varalCfg && S.varalCfg.limite) || 10;
  const venc = m.filter(v => v.status === 'pego' && diasUteisAte(v.prazo) <= 2).length;
  return `<button class="card" data-act="varal" style="border-left:4px solid var(--gold)"><div class="row"><span class="name">🧺 Varal de clientes${gestor() && !varalAberto() ? ' <span class="tag p">não publicado</span>' : ''}</span><b class="num">abrir</b></div>
   <div class="sub">${gestor() ? 'Clientes antigos disponíveis para os vendedores. Acompanhe quem pegou e defina a data de início.' : `Pegue o seu: ${m.length} de ${lim} com você${venc ? ` · <b style="color:var(--bad)">${venc} vencendo</b>` : ''}.`}</div></button>`;
}
function telaVaral() {
  const lista = S.varalLista, q = norm(S.qvaral || ''), cfg = S.varalCfg || {}, lim = cfg.limite || 10;
  const m = varalMeusAtivos();
  let disp = (lista || []).filter(v => !q || norm(v.nome).includes(q) || norm(v.cidade).includes(q));
  const cidadeTag = v => `${esc(titulo(v.cidade || ''))}${v.uf ? '/' + esc(v.uf) : ''}`;
  const meuCard = v => { const du = diasUteisAte(v.prazo);
    return `<div class="card${v.status === 'pego' && du <= 1 ? ' over' : ''}"><div class="row"><span class="name">${esc(v.nome)}</span>${v.status === 'pedido' ? '<span class="tag ok">Aguardando Carla</span>' : `<span class="tag${du <= 2 ? ' bad' : ' p'}">${du <= 0 ? 'vence hoje' : du + (du === 1 ? ' dia útil' : ' dias úteis')}</span>`}</div>
     <div class="sub">${cidadeTag(v)} · cód. ${esc(v.codigo)}${v.razao ? ' · ' + esc(v.razao) : ''}</div>
     <div class="txt">${esc([v.contato, v.telefone, v.email].filter(Boolean).join(' · ') || 'Sem contato no cadastro')}</div>
     ${v.contato_em ? `<div class="sub">✔ Contato em ${dm(String(v.contato_em).slice(0, 10))} por ${esc(v.contato_canal || '')} com ${esc(v.contato_falou || '')}${v.contato_obs ? ' · ' + esc(v.contato_obs) : ''}</div>` : ''}
     ${v.status === 'pego' ? `${acoes(v.nome, v.cidade, v.uf, v.telefone)}<div class="confirm" style="margin-top:8px">${!v.contato_em ? `<button class="btn sm" data-act="varalreg" data-ref="${esc(v.codigo)}">Registrar contato</button>` : `<button class="btn gold sm" data-act="varalpedir" data-ref="${esc(v.codigo)}">Pedir transferência</button>`}<button class="btn ghost sm" data-act="varaldev" data-ref="${esc(v.codigo)}">Devolver</button></div>` : ''}
     ${S.varalReg === v.codigo ? `<div class="field" style="margin-top:8px"><label>Canal</label><select id="vr_canal">${CANAIS.map(c => `<option>${c}</option>`).join('')}</select></div><div class="field"><label for="vr_falou">Falou com</label><input id="vr_falou" placeholder="Nome e cargo"></div><div class="field"><label for="vr_obs">O que foi conversado</label><textarea id="vr_obs" placeholder="Interesse, produtos, próximo passo"></textarea></div><div class="confirm"><button class="btn sm" data-act="varalsalva" data-ref="${esc(v.codigo)}">Salvar contato</button><button class="btn ghost sm" data-act="varalcanc">Cancelar</button></div>` : ''}</div>`; };
  const pedCard = v => `<div class="card"><div class="row"><span class="name">${esc(v.nome)}</span><span class="tag p">${esc(titulo(v.pego_por || ''))}</span></div><div class="sub">cód. ${esc(v.codigo)} · ${cidadeTag(v)} · pedido em ${dm(String(v.pedido_em || '').slice(0, 10))}</div>
    <div class="txt">Contato em ${dm(String(v.contato_em || '').slice(0, 10))} por ${esc(v.contato_canal || '')} com ${esc(v.contato_falou || '')}${v.contato_obs ? ' · ' + esc(v.contato_obs) : ''}</div>
    <div class="confirm" style="margin-top:8px"><button class="btn sm" data-act="varaltransf" data-ref="${esc(v.codigo)}">Transferido no PCBOOT</button></div></div>`;
  if (suporte()) { const p = (S.varalMeus || []).filter(v => v.status === 'pedido');
    return head(topo(`<button class="back" data-act="voltar">${svg('back')} Voltar</button><h1>Varal · transferências</h1>`)) + `<div class="main"><p class="note">Só transfira no PCBOOT depois de receber o e-mail do vendedor. Ao marcar aqui, o cliente entra na carteira dele no app.</p>${p.length ? p.map(pedCard).join('') : '<div class="empty"><b>Nenhum pedido de transferência</b></div>'}</div>`; }
  const g = gestor(), todosV = S.varalMeus || [];
  const painel = g ? (() => { const por = {}; todosV.forEach(v => { if (!['pego', 'pedido', 'transferido'].includes(v.status)) return; const k = v.pego_por || '–'; por[k] = por[k] || { pego: 0, pedido: 0, transferido: 0 }; por[k][v.status]++; });
    return `<div class="card"><div class="row"><span class="name">Início do varal</span><span class="tag${varalAberto() ? ' ok' : ' p'}">${cfg.inicio ? (varalAberto() ? 'aberto desde ' : 'começa em ') + dmy(cfg.inicio) : 'sem data'}</span></div>
     <div class="field" style="margin-top:8px"><label for="vr_ini">Data de início (os vendedores só veem a partir dela)</label><input id="vr_ini" type="date" value="${esc(cfg.inicio || '')}"></div>
     <div class="confirm"><button class="btn sm" data-act="varalini">Salvar data</button>${cfg.inicio ? '<button class="btn ghost sm" data-act="varalfecha">Tirar a data (fecha o varal)</button>' : ''}</div>
     <div class="sub" style="margin-top:6px">Limite ${lim} por vendedor · prazo ${cfg.dias_uteis || 7} dias úteis · bloqueio ${cfg.carencia_dias || 30} dias.</div></div>
     <div class="sec">Quem pegou</div>${Object.keys(por).length ? Object.entries(por).map(([k, x]) => `<div class="card"><div class="row"><span class="name">${esc(titulo(k))}</span><span class="sub">${x.pego} com ele(a) · ${x.pedido} aguardando Carla · ${x.transferido} transferidos</span></div></div>`).join('') : '<p class="note">Ninguém pegou cliente ainda.</p>'}
     ${todosV.filter(v => v.status === 'pedido').length ? '<div class="sec gold">Pedidos de transferência</div>' + todosV.filter(v => v.status === 'pedido').map(pedCard).join('') : ''}`; })() : '';
  return head(topo(`<button class="back" data-act="voltar">${svg('back')} Voltar</button><div class="hi">Clientes antigos sem vendedor</div><h1>🧺 Varal de clientes</h1>
    <div class="kpis"><div class="kpi gold"><strong>${lista ? lista.length : '…'}</strong><span>no varal</span></div><div class="kpi"><strong>${m.length}/${lim}</strong><span>com você</span></div><div class="kpi"><strong>${(S.varalMeus || []).filter(v => v.pego_por === S.eu && v.status === 'transferido').length}</strong><span>já são seus</span></div></div>`)) +
  `<div class="main">${painel}
   ${!g ? `<details class="eqd"><summary>Como funciona</summary><div class="txt">1. Toque em <b>Pegue o seu</b>: o cliente sai do varal e o telefone e o e-mail aparecem para você.<br>2. Você tem <b>${cfg.dias_uteis || 7} dias úteis</b> para fazer o contato e registrar aqui.<br>3. Depois toque em <b>Pedir transferência</b>: o app abre o e-mail para a Carla e avisa ela no CRM.<br>4. A Carla transfere no PCBOOT e o cliente passa para a sua carteira.<br>Sem contato registrado no prazo, ele volta ao varal e fica bloqueado para você por ${cfg.carencia_dias || 30} dias. Máximo de ${lim} clientes do varal ao mesmo tempo.</div></details>` : ''}
   ${m.length ? `<div class="sec">Com você · ${m.length}</div>` + m.sort((a, b) => (a.prazo || '') < (b.prazo || '') ? -1 : 1).map(meuCard).join('') : ''}
   <div class="sec gold">Disponíveis · ${disp.length}</div>
   <div class="search"><input id="qvaral" type="search" placeholder="Nome ou cidade" value="${esc(S.qvaral || '')}" aria-label="Filtrar varal"></div>
   ${!lista ? '<div class="empty"><b>Carregando o varal…</b></div>' : !disp.length ? '<div class="empty"><b>Nenhum cliente disponível</b></div>' : ''}
   ${disp.slice(0, 120).map(v => `<div class="card"><div class="row"><span class="name">${esc(v.nome)}</span>${v.bloqueado_ate ? `<span class="tag bad">bloqueado até ${dm(v.bloqueado_ate)}</span>` : (g ? '' : `<button class="btn gold sm" data-act="varalpega" data-ref="${esc(v.codigo)}"${m.length >= lim ? ' disabled' : ''}>Pegue o seu</button>`)}</div><div class="sub">${cidadeTag(v)}${g && v.vend_antigo ? ' · antes com ' + esc(titulo(v.vend_antigo)) : ''}</div></div>`).join('')}
   ${disp.length > 120 ? '<p class="note">Mostrando 120. Use a busca para achar os outros.</p>' : ''}</div>`;
}
async function abrirVaral() { S.varalLista = null; S.varalReg = null; ir({ t: 'varal' }); await varalCarregar(); const r = await sb.rpc('varal_lista'); S.varalLista = r.error ? [] : r.data; S._keep = true; render(); }
async function acaoVaral(a, b) {
  const cod = b.dataset.ref, rpc = async (fn, args) => { const r = await sb.rpc(fn, args); const msg = r.error ? r.error.message : r.data; if (msg !== 'ok') { toast(msg || 'Não foi possível.'); return false; } return true; };
  if (a === 'varalpega') { if (await rpc('varal_pegar', { p_codigo: cod })) { toast('É seu! Você tem 7 dias úteis para o contato.'); await abrirVaral(); } }
  else if (a === 'varalreg') { S.varalReg = cod; S._keep = true; render(); }
  else if (a === 'varalcanc') { S.varalReg = null; S._keep = true; render(); }
  else if (a === 'varalsalva') { const falou = val('vr_falou'), obs = val('vr_obs'); if (!falou || !obs) { toast('Preencha com quem falou e o que foi conversado.'); return; }
    if (await rpc('varal_registrar', { p_codigo: cod, p_canal: val('vr_canal'), p_falou: falou, p_obs: obs })) { toast('Contato registrado. Agora peça a transferência.'); await abrirVaral(); } }
  else if (a === 'varalpedir') { const v = (S.varalMeus || []).find(x => x.codigo === cod);
    if (await rpc('varal_pedir', { p_codigo: cod })) {
      const assunto = `Transferência de cliente do varal: ${v ? v.nome : ''} (cód. ${cod})`;
      const corpo = `Olá, Carla.\n\nPeço a transferência do cliente ${v ? v.nome : ''} (código ${cod}${v && v.cidade ? ', ' + titulo(v.cidade) : ''}) para a minha carteira no PCBOOT.\n\nContato feito em ${v && v.contato_em ? dmy(String(v.contato_em).slice(0, 10)) : ''} por ${v ? v.contato_canal || '' : ''} com ${v ? v.contato_falou || '' : ''}.\nResumo: ${v ? v.contato_obs || '' : ''}\n\nObrigado(a),\n${titulo(S.eu)}`;
      location.href = `mailto:${CARLA_EMAIL}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
      toast('Pedido enviado. Mande o e-mail que abriu para a Carla.'); await abrirVaral(); } }
  else if (a === 'varaldev') { if (!confirm('Devolver este cliente ao varal? Ele fica bloqueado para você por 30 dias.')) return; if (await rpc('varal_devolver', { p_codigo: cod })) { toast('Cliente devolvido ao varal.'); await abrirVaral(); } }
  else if (a === 'varaltransf') { if (await rpc('varal_transferir', { p_codigo: cod })) { toast('Transferido. O vendedor já vê o cliente na carteira.'); await varalCarregar(); try { S.clientes = await todos('clientes'); } catch (e) {} S._keep = true; render(); } }
  else if (a === 'varalini' || a === 'varalfecha') { const ini = a === 'varalini' ? val('vr_ini') : null; if (a === 'varalini' && !ini) { toast('Escolha a data.'); return; }
    const { error } = await sb.from('varal_config').update({ inicio: ini }).eq('id', 1); if (error) { toast('Não foi possível salvar: ' + error.message); return; }
    S.varalCfg = Object.assign(S.varalCfg || {}, { inicio: ini }); toast(ini ? 'Varal começa em ' + dmy(ini) + '.' : 'Varal fechado.'); S._keep = true; render(); }
}
/* ---------- como funciona ---------- */
/* ---------- cursos e treinamentos (decisão de 15/11/2026) ----------
   Cada treinamento tem público por departamento (tabela treinamentos). Quem está no público vê "Temos novidades",
   pode tocar em "Ver depois" uma única vez (vale 24 horas) e depois o app só abre com a assinatura.
   A assinatura fica em treinamento_registros (registro interno de treinamento, evidência para o ESG). A Clara define o público de cada um. */
const TR_TOLER_H = 24;
(function () { const st = document.createElement('style'); st.textContent = '.trs{background:var(--card);border-radius:16px;padding:20px 18px;display:flex;flex-direction:column;gap:12px;border-top:5px solid var(--petrol);min-height:52vh}.trs.esc{background:#0E4C5C;color:#fff;border-top-color:#C8963E}.trs .eye{font-size:12px;font-weight:700;letter-spacing:.08em;color:#C8963E;text-transform:uppercase}.trs h2{margin:0;font-size:22px;line-height:1.25}.trs .tri{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:10px;background:var(--bg)}.trs.esc .tri{background:rgba(255,255,255,.08)}.trs .tri b{font-size:15px}.trs .tri span{font-size:15px;line-height:1.45}.trs .trn{font-size:14px;line-height:1.45;border-left:3px solid #C8963E;padding:6px 10px;color:var(--muted)}.trs.esc .trn{color:#DCE9EC}.trprog{display:flex;gap:4px;align-items:center}.trprog i{flex:1;height:5px;border-radius:3px;background:var(--line);font-style:normal;font-size:10px;line-height:5px;text-align:center}.trprog i.ok{background:var(--petrol)}.trprog i.at{background:#C8963E}.trnav{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.trcv{width:100%;height:170px;background:#fff;border:1.5px dashed var(--line);border-radius:12px;touch-action:none;display:block}'; document.head.appendChild(st); })();
const trTx = s => esc(s).replace(/&lt;(\/?)b&gt;/g, '<$1b>');
const trQuando = d => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
const trAtivos = () => (S.trein || []).filter(t => t.ativo !== false).sort((a, b) => (a.publicado || '') < (b.publicado || '') ? -1 : 1);
const trReg = (t, nome, tipo) => (S.treg || []).find(r => r.treinamento_id === t.id && r.nome === nome && r.tipo === tipo);
const trPublico = (t, depto) => !!depto && (t.departamentos || []).some(x => String(x).toLowerCase() === String(depto).toLowerCase());
const trExpediente = (d = new Date()) => { const w = d.getDay(), m = d.getHours() * 60 + d.getMinutes(); return w >= 1 && w <= 5 && m >= 380 && m <= 930; };
function trPendente() {
  if (S.tela !== 'app' || !S.carregado) return null;
  for (const t of trAtivos()) {
    if (!trPublico(t, S.depto) || trReg(t, S.eu, 'assinado')) continue;
    if (t.tipo === 'pcp' && !trExpediente()) continue;
    const ad = trReg(t, S.eu, 'adiado'), ate = ad ? new Date(new Date(ad.criado).getTime() + TR_TOLER_H * 3600e3) : null;
    return { t, ad, ate, bloqueia: !ad || ate <= new Date() };
  }
  return null;
}
function telaTreinGate(p) {
  const t = p.t, n = (t.slides || []).length, ate = new Date(Date.now() + TR_TOLER_H * 3600e3);
  return head(topo(`<div class="hi">${esc(primeiro(S.eu))}, antes de continuar</div><h1>🎓 Temos novidades!</h1>`)) +
  `<div class="main"><div class="fern"><span class="av">${FERN_SVG(44)}</span><div class="bal"><span class="quem">${t.tipo === 'pcp' ? 'Paula · PCP · aviso' : 'Fernandinho · treinamento'}</span><div class="fala">${t.tipo === 'pcp' ? 'A programação mudou. Veja o resumo' : 'O app ganhou novidades. Veja a apresentação'} <b>${esc(t.titulo)}</b> (${n} telas, cerca de ${t.carga_min || 30} min) e assine no fim.</div><div class="dica">${p.ad ? 'O prazo do “Ver depois” terminou. O app volta a abrir assim que você assinar.' : 'Está no meio de um atendimento? Toque em “Ver depois”: vale uma única vez, por 24 horas.'}</div></div></div>
   <button class="btn" data-act="trver" data-ref="${t.id}">Ver a apresentação agora</button>
   ${p.ad ? '' : `<button class="btn ghost" data-act="tradiar" data-ref="${t.id}">Ver depois (uma vez só, até ${trQuando(ate)})</button>`}
   <div class="sub">Este treinamento fica registrado em Cursos e treinamentos da Fermani.</div></div>`;
}
function blocoTrein() {
  const p = trPendente(); if (!p || p.bloqueia) return '';
  return `<button class="alert" data-act="trver" data-ref="${p.t.id}" style="text-align:left;font:inherit;color:inherit;border-left:4px solid var(--gold)"><span class="lbl">🎓 TEMOS NOVIDADES · VEJA A APRESENTAÇÃO</span><span class="txt">${esc(p.t.titulo)}. Assine até <b>${trQuando(p.ate)}</b>; depois disso o app só abre com a assinatura.</span></button>`;
}
function telaTrein(v) {
  const t = (S.trein || []).find(x => x.id === v.id);
  if (!t) return head(`${voltar()}<h1>Treinamento</h1>`) + '<div class="main"><div class="empty"><b>Treinamento não encontrado</b></div></div>';
  const sl = t.slides || [], n = sl.length, i = Math.max(0, Math.min(v.i || 0, v.prev ? n - 1 : n));
  const prog = `<div class="trprog" role="img" aria-label="Tela ${Math.min(i + 1, n)} de ${n}">${sl.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'at' : ''}"></i>`).join('')}${v.prev ? '' : `<i class="${i === n ? 'at' : ''}"></i>`}</div>`;
  const topoT = head(`${voltar()}<div class="hi">${v.prev ? 'Prévia · ' : ''}${i < n ? `Tela ${i + 1} de ${n}` : 'Assinatura'}</div><h1>${esc(t.titulo)}</h1>${prog}`);
  if (i < n) {
    const s = sl[i];
    return topoT + `<div class="main"><div class="trs${s.escuro ? ' esc' : ''}">${s.eye ? `<div class="eye">${trTx(s.eye)}</div>` : ''}<h2>${trTx(s.tit || '')}</h2>${(s.itens || []).map(x => Array.isArray(x) ? `<div class="tri"><b>${trTx(x[0])}</b><span>${trTx(x[1])}</span></div>` : `<div class="tri"><span>${trTx(x)}</span></div>`).join('')}${s.nota ? `<div class="trn">${trTx(s.nota)}</div>` : ''}</div>
     <div class="trnav"><button class="btn ghost" data-act="trir" data-v="${i - 1}"${i === 0 ? ' disabled' : ''}>‹ Anterior</button><button class="btn" data-act="trir" data-v="${i + 1}">${i === n - 1 ? (v.prev ? 'Fechar a prévia' : 'Ir para a assinatura ›') : 'Próximo ›'}</button></div></div>`;
  }
  return topoT + `<div class="main"><div class="card"><div class="name">✍️ Assinatura do treinamento</div>
   <div class="txt">Declaro que vi a apresentação <b>${esc(t.titulo)}</b>${t.versao ? ' (versão ' + esc(t.versao) + ')' : ''} e entendi as novidades do app.</div>
   <label class="txt" style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="tr_ok" style="width:22px;height:22px"${S.trOk ? ' checked' : ''}> Li e entendi as novidades</label>
   <div class="field"><label for="tr_nome">Seu nome completo</label><input id="tr_nome" autocomplete="name" value="${esc(S.trNome || '')}" placeholder="Nome e sobrenome"></div>
   <div class="field"><label for="tr_cv">Assine com o dedo</label><canvas id="tr_cv" class="trcv" aria-label="Área para assinar"></canvas></div>
   <button class="btn ghost sm" type="button" data-act="trlimpa" style="align-self:flex-start">Limpar assinatura</button></div>
   <button class="btn" id="tr_btn" data-act="trassina" data-ref="${t.id}" disabled>Assinar e concluir</button>
   <button class="btn ghost" data-act="trir" data-v="${n - 1}">‹ Voltar à apresentação</button>
   <div class="sub">Fica registrado: seu nome, data e hora, quanto tempo você ficou na apresentação e a assinatura. É o registro interno de treinamento da Fermani.</div></div>`;
}
function trChecar() {
  const b = document.getElementById('tr_btn'); if (!b) return;
  b.disabled = !(S.trOk && (S.trNome || '').trim().split(/\s+/).length >= 2 && (S.trTraco || 0) >= 12);
}
function trLigar() {
  const cv = document.getElementById('tr_cv'); if (!cv) return;
  const ok = document.getElementById('tr_ok'), nm = document.getElementById('tr_nome');
  ok.addEventListener('change', () => { S.trOk = ok.checked; trChecar(); });
  nm.addEventListener('input', () => { S.trNome = nm.value; trChecar(); });
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0A3440';
  if (S.trImg) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, r.width, r.height); im.src = S.trImg; }
  let on = false, last = null;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointerdown', e => { on = true; last = pt(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (!on) return; const p = pt(e); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; S.trTraco = (S.trTraco || 0) + 1; });
  const fim = () => { if (!on) return; on = false; S.trImg = cv.toDataURL('image/png'); trChecar(); };
  cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim); cv.addEventListener('pointerleave', fim);
  trChecar();
}
async function trGravar(t, tipo, extra) {
  const { data, error } = await sb.from('treinamento_registros').insert(Object.assign({ treinamento_id: t.id, nome: S.eu, departamento: S.depto, tipo, aparelho: (navigator.userAgent || '').slice(0, 200) }, extra || {})).select();
  if (error) throw error;
  S.treg = (S.treg || []).concat(data && data.length ? data : [Object.assign({ treinamento_id: t.id, nome: S.eu, tipo, criado: new Date().toISOString() }, extra || {})]);
}
async function acaoTrein(a, b) {
  const t = (S.trein || []).find(x => x.id === (b.dataset.ref || (S.view && S.view.id)));
  if (a === 'trver') { S.trT0 = Date.now(); S.trImg = null; S.trTraco = 0; S.trOk = false; S.trNome = ''; ir({ t: 'trein', id: b.dataset.ref, i: 0, prev: b.dataset.v === 'prev' }); return; }
  if (!t) return;
  if (a === 'trir') { const n = +b.dataset.v, tot = (t.slides || []).length; if (n < 0) return; if (S.view.prev && n >= tot) { voltarTela(); return; } S.view = Object.assign({}, S.view, { i: n }); window.scrollTo(0, 0); render(); }
  else if (a === 'trlimpa') { S.trImg = null; S.trTraco = 0; S._keep = true; render(); }
  else if (a === 'tradiar') {
    try { await trGravar(t, 'adiado'); } catch (e) { toast('Não foi possível adiar: ' + e.message); return; }
    ir(null); toast('Combinado. Você tem até ' + trQuando(Date.now() + TR_TOLER_H * 3600e3) + ' para ver e assinar.');
  }
  else if (a === 'trassina') {
    const nome = (S.trNome || '').trim();
    if (!S.trOk || nome.split(/\s+/).length < 2 || (S.trTraco || 0) < 12 || !S.trImg) { toast('Marque “Li e entendi”, escreva o nome completo e assine.'); return; }
    b.disabled = true;
    try { await trGravar(t, 'assinado', { nome_digitado: nome.slice(0, 120), assinatura: S.trImg, tempo_seg: Math.round((Date.now() - (S.trT0 || Date.now())) / 1000) }); }
    catch (e) { b.disabled = false; toast('Não foi possível gravar a assinatura: ' + e.message); return; }
    S.trImg = null; S.trTraco = 0; ir(null); toast('Treinamento assinado. Obrigado, ' + primeiro(S.eu) + '!');
  }
  else if (a === 'trcsv') {
    const l = trLinhas(t), q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const csv = '﻿' + [['Treinamento', 'Versão', 'Departamento', 'Colaborador', 'Situação', 'Assinado em', 'Nome digitado', 'Tempo na apresentação (min)', 'Carga horária (min)']].concat(l.map(x => [t.titulo, t.versao, x.p.departamento, titulo(x.p.nome), x.st, x.as ? new Date(x.as.criado).toLocaleString('pt-BR') : '', x.as ? x.as.nome_digitado : '', x.as && x.as.tempo_seg != null ? (x.as.tempo_seg / 60).toFixed(1).replace('.', ',') : '', t.carga_min])).map(r => r.map(q).join(';')).join('\r\n');
    const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), el = document.createElement('a');
    el.href = u; el.download = 'Treinamento_' + (t.codigo || 'fermani') + '_' + hoje() + '.csv'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
}
function trLinhas(t) {
  return (S.vendedores || []).filter(p => p.ativo !== false && trPublico(t, p.departamento)).map(p => {
    const as = trReg(t, p.nome, 'assinado'), ad = trReg(t, p.nome, 'adiado'), ate = ad ? new Date(new Date(ad.criado).getTime() + TR_TOLER_H * 3600e3) : null, fer = feriasDe(p.nome);
    const st = as ? 'Assinou' : ad && ate > new Date() ? 'Adiou' : ad ? 'Bloqueado até assinar' : fer ? 'Férias · assina na volta' : 'Ainda não abriu o app';
    return { p, as, ad, ate, st, ord: as ? 3 : ad && ate > new Date() ? 1 : ad ? 0 : fer ? 2 : 0 };
  }).sort((a, b) => a.ord - b.ord || (a.p.nome < b.p.nome ? -1 : 1));
}
function blocoTreinEquipe() {
  const ts = trAtivos();
  return `<div class="card"><div class="h2">🎓 Cursos e treinamentos</div><div class="sub">Quem está no público vê “Temos novidades” ao abrir o app. Pode adiar uma vez, por 24 horas; depois o app só abre com a assinatura. A lista baixada serve de evidência de treinamento para o ESG.</div>` +
  (ts.length ? ts.map(t => {
    const l = trLinhas(t), ok = l.filter(x => x.as).length, pct = l.length ? Math.round(ok / l.length * 100) : 0;
    return `<div style="border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:6px"><div class="row"><span class="name">${esc(t.titulo)}</span><b class="num">${ok} de ${l.length}</b></div>
     <div class="sub">${esc((t.departamentos || []).join(', '))} · ${t.carga_min || 0} min · publicado em ${dm(t.publicado || '')}${t.esg ? ' · conta para o ESG' : ''}</div>
     <div class="bar" role="img" aria-label="${pct}% assinaram" style="height:8px"><i style="width:${pct}%;background:var(--ok)"></i></div>
     <div class="scroll"><table class="tbl"><thead><tr><th>Pessoa</th><th>Situação</th><th style="text-align:right">Tempo</th></tr></thead><tbody>
     ${l.map(x => `<tr><td>${esc(titulo(x.p.nome))}</td><td${x.as ? ' style="color:var(--ok);font-weight:600"' : x.st === 'Bloqueado até assinar' || x.st === 'Ainda não abriu o app' ? ' style="color:var(--bad)"' : ''}>${x.as ? 'Assinou em ' + trQuando(x.as.criado) : x.st === 'Adiou' ? 'Adiou · até ' + trQuando(x.ate) : x.st}${x.as && x.as.assinatura ? `<br><img src="${esc(x.as.assinatura)}" alt="Assinatura de ${esc(titulo(x.p.nome))}" style="height:34px;background:#fff;border-radius:4px;margin-top:2px">` : ''}</td><td class="n">${x.as && x.as.tempo_seg != null ? Math.max(1, Math.round(x.as.tempo_seg / 60)) + ' min' : ''}</td></tr>`).join('') || '<tr><td colspan="3" class="sub">Ninguém no público ainda. Confira o departamento das pessoas.</td></tr>'}
     </tbody></table></div>
     <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-act="trver" data-v="prev" data-ref="${t.id}">Ver a apresentação</button><button class="btn ghost sm" data-act="trcsv" data-ref="${t.id}">Baixar a lista (planilha)</button></div></div>`;
  }).join('') : '<div class="sub">Nenhum treinamento cadastrado ainda.</div>') + '</div>';
}
function telaAjuda() {
  const bl = (t, l) => `<div class="card"><div class="name" style="margin-bottom:6px">${t}</div>${l.map(x => `<div class="txt">• ${x}</div>`).join('')}</div>`;
  return head(`${voltar()}<div class="hi">Guia rápido do piloto</div><h1>Como funciona o app</h1>`) + `<div class="main">
  ${bl('📱 Instalar no celular', ['Android (Chrome): menu ⋮ → “Adicionar à tela inicial”.', 'iPhone (Safari): Compartilhar → “Adicionar à Tela de Início”.'])}
  ${bl('🗂️ As abas', ['<b>Pendências</b>: retornos de hoje, atrasados, próximos 7 dias, entregas atrasadas e avisos.', '<b>Carteira</b>: seus clientes. “Corrigir” envia ajuste de cadastro ao Cristiano.', '<b>Buscar</b>: antes de prospectar, veja se a empresa já é cliente ou se alguém já prospecta. Prefira o CNPJ.', '<b>Pedidos</b>: pedidos e O.F.s com saldo, entrega e notas. Em <b>📅 A faturar por data</b> você escolhe o período (ou as datas “de” e “até”) e vê as O.F.s que ainda faltam faturar, dia a dia.', '<b>Números</b>: vendas do mês.'])}
  ${bl('📦 Situação das O.F.s', ['<b>Em aberto</b>: nada faturado.', '<b>Parcial</b>: parte faturada.', '<b>Atendido · confirmar baixa</b>: dentro da tolerância de ±10%; a Carla confirma.', '<b>Concluído / Baixado</b>: entregue.', '<b>Atrasado</b>: passou da data com saldo.'])}
  ${bl('📞 Agenda de contatos', ['<b>Nenhum cliente pode ficar sem contato.</b> Todo cliente da carteira precisa de um contato registrado no app dentro do prazo.', 'Prazo: <b>30 dias</b> para Faixa A ou cliente que comprou/abriu em 2026 · <b>60 dias</b> para Faixa B · <b>180 dias</b> para os demais.', 'Retorno marcado para o futuro conta como contato em dia. “Sem interesse” volta para a agenda em 180 dias.', 'Em <b>Pendências</b>, o Fernandinho separa os <b>contatos de hoje</b>: a cota do dia para pôr a carteira em dia, começando pela Faixa A e por quem compra mais.', 'A agenda completa também abre em <b>Números</b> → Agenda de contatos. O Cristiano acompanha a equipe na aba Equipe.'])}
  ${bl('🌡️ Termômetro', ['Nota de 0 a 100 de como estão os seus trabalhos: <b>80+</b> verde, <b>50–79</b> atenção, <b>abaixo de 50</b> precisa reagir.', 'Pesos: contatos de ontem × meta 30 · carteira em dia 25 · vendas no ritmo do mês anterior 20 · retornos sem atraso 15 · prospecção ativa (5 ou mais) 10.', 'Aparece em Pendências e em Números. O Cristiano vê o de todos na aba Equipe.'])}
  ${bl('🎓 Treinamentos', ['Quando o app ganha novidades, aparece “Temos novidades” com uma apresentação curta. Veja até o fim e assine com o dedo.', '“Ver depois” vale uma vez só, por 24 horas. Depois disso, o app só abre com a assinatura.', 'Cada treinamento é para um ou mais departamentos. A assinatura fica registrada em Cursos e treinamentos da Fermani (conta para o ESG).'])}
  ${bl('🤖 Fernandinho', ['É o assistente do CRM: dá o recado do dia no topo da tela inicial (toque no × para fechar até amanhã).', 'Nos dias úteis, de hora em hora, lê as notas fiscais e liga cada uma à O.F. (cliente + FT + data).', 'Kits: vale a O.F. mãe (C/ Acessório); as filhas seguem a mãe.', 'Avisos aparecem no topo. Confira, corrija e só depois toque em <b>Resolvido</b>.'])}
  ${bl('📌 Observações do piloto', ['<b>A partir de 16/11/2026, contatos e prospecções são lançados só no app.</b> A planilha não é mais usada para contatos.', 'Registre cada ligação, visita ou WhatsApp com o cliente: é isso que conta na agenda de contatos.', 'Não lance em dois lugares.', 'Senha é pessoal; não passe para colegas.', 'Em computador de uso comum, toque em <b>Sair</b> no fim do dia.', 'Não mande print de carteira para fora da Fermani.', 'Viu algo errado? Mande um print ao Cristiano.'])}
  </div>`;
}
function telaPend() {
  const all = pendencias(S.eu), h = hoje(), lim = addDias(7), f = S.filtro;
  const ok = p => f === 'todas' || (f === 'C' && p.tipo === 'C') || (f === 'P' && p.tipo !== 'C');
  const atr = all.filter(p => p.prox < h && ok(p)), hj = all.filter(p => p.prox === h && ok(p)), prox = all.filter(p => p.prox > h && p.prox <= lim && ok(p));
  const nAtr = all.filter(p => p.prox < h).length, nHj = all.filter(p => p.prox === h).length;
  const nP = meus(S.prosp).filter(p => ![...FIM, 'Pedido fechado'].includes(p.etapa)).length;
  const hr = new Date().getHours(), saud = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
  const card = p => {
    const over = p.prox < h, d = diasEntre(p.prox, h);
    return `<button class="card${over ? ' over' : ''}" data-act="abrir" data-tipo="${p.tipo === 'C' ? 'C' : 'P'}" data-ref="${esc(p.ref)}"${p.resp && p.resp !== S.eu ? ` data-resp="${esc(p.resp)}"` : ''}><div class="item">
      <div class="when"><b>${esc(p.hora || (p.prox === h ? 'hoje' : dm(p.prox)))}</b><small>${over ? 'há ' + d + (d > 1 ? ' dias' : ' dia') : p.prox === h ? (p.hora ? 'hoje' : '') : semana(p.prox) + (p.hora ? ' ' + dm(p.prox) : '')}</small></div>
      <div class="grow"><div class="row"><span class="name">${esc(p.nome)}</span>${tagTipo(p.tipo)}</div>
      <div class="txt">${esc(p.acao || 'Sem próxima ação anotada')}</div>
      <div class="sub">${esc([p.quem, p.etapa].filter(Boolean).join(' · '))}</div></div></div></button>`;
  };
  const bloco = (t, l, cls) => l.length ? `<div class="sec ${cls || ''}">${t} · ${l.length}</div>` + l.map(card).join('') : '';
  const vazio = !atr.length && !hj.length && !prox.length;
  return head(topo(`<div class="hi">${saud}, ${esc(primeiro(S.eu))}</div><h1>Pendências de hoje</h1>
    <div class="kpis"><div class="kpi"><strong>${nHj}</strong><span>para hoje</span></div><div class="kpi${nAtr ? ' bad' : ''}"><strong>${nAtr}</strong><span>atrasadas</span></div><div class="kpi gold"><strong>${nP}</strong><span>em prospecção</span></div></div>`)) +
  `<div class="main">${blocoTrein()}${fernandinho()}${!gestor() ? cardTermometro(S.eu) : ''}${blocoVaral()}<div class="chips" role="group" aria-label="Filtrar">${[['todas', 'Todas'], ['C', 'Carteira'], ['P', 'Prospecção e novos']].map(([k, t]) => `<button class="chip" data-act="filtro" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>
  ${blocoAvisos()}
  ${blocoCobranca()}
  ${(() => { const ea = itensAbertos(p => p.vendedor === S.eu).filter(x => x.s.atrasado); return ea.length ? `<div class="sec bad">Entregas atrasadas · ${ea.length}</div>` + ea.slice(0, 10).map(x => `<button class="card over" data-act="pedido" data-ref="${x.it.pedido}"><div class="row"><span class="name">${esc(nomeCli(x.p))}</span><span class="tag bad">Entrega ${dm(x.s.proxData)}</span></div><div class="txt">${esc(x.it.produto || '')} · saldo ${fmtQ(Math.max(x.s.saldo, 0))}</div><div class="sub">Pedido ${x.it.pedido} · O.F. ${esc(x.it.of)}</div></button>`).join('') : ''; })()}
  ${bloco('Atrasadas', atr, 'bad')}${bloco('Hoje', hj)}${bloco('Próximos 7 dias', prox)}
  ${vazio ? '<div class="empty"><b>Nada pendente por aqui</b><span>Ao registrar um contato com data de retorno, ele aparece nesta tela no dia marcado.</span></div>' : ''}
  <button class="btn ghost sm" data-act="ajuda" style="align-self:center">❓ Como funciona o app</button><button class="btn ghost sm" data-act="sair" style="align-self:center">${svg('out', 16)} Sair</button></div>`;
}

function telaCarteira() {
  const q = norm(S.q), dq = dig(S.q);
  let l = minhaCarteira().map(c => cliente(c.codigo));
  if (q) l = l.filter(c => norm(c.nome).includes(q) || norm(c.cidade).includes(q) || (dq.length >= 3 && dig(c.cnpj).includes(dq)) || String(c.codigo) === S.q.trim());
  const ult = ultimosPorCliente(S.eu), dU = c => { const u = ult.get(S.eu + '|' + c.codigo); return u ? u.data : null; };
  if (S.ordem === 'compras') l.sort((a, b) => (b.vendas_2026 || 0) - (a.vendas_2026 || 0) || (a.nome < b.nome ? -1 : 1));
  if (S.ordem === 'sem') l.sort((a, b) => ((dU(a) || '0') > (dU(b) || '0') ? 1 : (dU(a) || '0') < (dU(b) || '0') ? -1 : 0) || (b.vendas_2026 || 0) - (a.vendas_2026 || 0));
  if (S.ordem === 'perto') l.sort((a, b) => (a.km ?? 9999) - (b.km ?? 9999));
  if (S.ordem === 'nome') l.sort((a, b) => a.nome < b.nome ? -1 : 1);
  const segTag = s => { s = s || ''; return /Ativo|Aberto/i.test(s) ? `<span class="tag ok">${esc(s)}</span>` : /Reativ/i.test(s) ? `<span class="tag bad">${esc(s)}</span>` : `<span class="tag">${esc(s)}</span>`; };
  return head(topo(`<h1>Minha carteira</h1><div class="search"><input id="qcart" type="search" placeholder="Nome, cidade, código ou CNPJ" value="${esc(S.q)}" aria-label="Filtrar carteira"></div>`)) +
  `<div class="main"><div class="chips" role="group" aria-label="Ordenar">${[['compras', 'Mais compram'], ['sem', 'Sem contato'], ['perto', 'Mais perto'], ['nome', 'A–Z']].map(([k, t]) => `<button class="chip" data-act="ordem" data-v="${k}" aria-pressed="${S.ordem === k}">${t}</button>`).join('')}</div>
  <div class="sub">${l.length} de ${minhaCarteira().length} clientes</div>
  ${l.slice(0, 150).map(c => { const d = dU(c); return `<button class="card" data-act="abrir" data-tipo="C" data-ref="${esc(c.codigo)}"><div class="row"><span class="name">${esc(c.nome)}</span>${segTag(c.segmento)}</div>
   <div class="sub">${esc(titulo(c.cidade))}/${esc(c.uf)}${c.km != null ? ' · ≈ ' + Math.round(c.km) + ' km' : ''} · Faixa ${esc(c.faixa || '–')} · cód. ${esc(c.codigo)}</div>
   <div class="row txt"><span>${c.vendas_2026 ? '2026: ' + brl(c.vendas_2026) : 'Sem compras em 2026'}</span><span class="sub">${d ? 'Contato ' + dm(d) : 'Nunca contatado'}</span></div></button>`; }).join('')}
  ${l.length > 150 ? '<p class="note">Mostrando 150. Use a busca acima para achar os outros.</p>' : ''}
  ${!l.length ? '<div class="empty"><b>Nenhum cliente encontrado</b><span>Confira a grafia ou use a aba Buscar para ver se a empresa está com outro vendedor.</span></div>' : ''}</div>`;
}

function telaBusca() {
  const r = S.busca; let res = '';
  if (S.buscando) res = '<div class="empty"><b>Procurando…</b></div>';
  else if (r && r.curta) res = '<div class="empty"><b>Digite pelo menos 3 letras</b><span>Ou o CNPJ completo.</span></div>';
  else if (r && r.erro) res = '<div class="alert bad"><span class="lbl">SEM CONEXÃO</span><span class="txt">Não foi possível consultar agora. Confira a internet e tente de novo.</span></div>';
  else if (r) {
    const rq = esc(r.q.toUpperCase());
    res += r.meus.map(c => `<button class="card" data-act="abrir" data-tipo="C" data-ref="${esc(c.codigo)}" style="border-left:4px solid var(--petrol)"><div class="row"><span class="name">${esc(c.nome)}</span><span class="tag">NA SUA CARTEIRA</span></div><div class="sub">${esc(titulo(c.cidade))}/${esc(c.uf)} · código ${esc(c.codigo)}</div></button>`).join('');
    res += r.prosp.map(p => `<button class="card" data-act="abrir" data-tipo="P" data-ref="${esc(p.id)}" style="border-left:4px solid var(--gold)"><div class="row"><span class="name">${esc(p.nome)}</span><span class="tag p">SUA PROSPECÇÃO</span></div><div class="sub">${esc(p.etapa || '')}${p.criado ? ' · desde ' + dm(p.criado) : ''}</div></button>`).join('');
    res += r.outros.map(o => `<div class="card" style="border-left:4px solid ${o.k === 'pro' ? 'var(--gold)' : o.k === 'sua' ? 'var(--petrol)' : 'var(--bad)'}"><div class="row"><span class="name">${rq}</span><span class="tag ${o.k === 'pro' ? 'p' : o.k === 'sua' ? '' : 'bad'}">${esc(o.txt)}</span></div><div class="txt">${esc(o.sub)}</div>${o.k === 'pro' || o.k === 'cli' ? '<div class="sub">Combine com o responsável antes de ligar.</div>' : ''}</div>`).join('');
    if (r.comum) res += '<div class="alert"><span class="lbl">NOME MUITO COMUM</span><span class="txt">Esse nome aparece em várias carteiras. Digite a razão social completa ou o CNPJ.</span></div>';
    if (r.livre) res += `<div class="card" style="border-left:4px solid var(--ok)"><div class="row"><span class="name">${rq}</span><span class="tag ok">LIVRE</span></div><div class="txt">Não encontramos cliente nem prospecção com esse nome ou CNPJ.</div><button class="btn gold sm" data-act="novaprosp" style="align-self:flex-start">Começar prospecção</button></div>`;
  } else res = '<div class="empty"><b>Antes de prospectar, consulte aqui</b><span>Você vê se a empresa já é cliente ou se alguém já está prospectando. Os dados dos clientes de outros vendedores não aparecem.</span></div>';
  return head(topo(`<h1>Buscar empresa</h1><form class="search" id="fbusca"><input id="qbusca" type="search" placeholder="Nome, razão social ou CNPJ" value="${esc(r ? r.q : '')}" aria-label="Buscar empresa" autocomplete="off"><button class="btn gold" type="submit">Buscar</button></form>`)) +
  `<div class="main">${res}<button class="btn ghost" data-act="novaprosp">${svg('plus', 18)} Cadastrar nova prospecção</button></div>`;
}

function numerosDe(vend) {
  const h = new Date(), mes = h.getFullYear() + '-' + pad(h.getMonth() + 1);
  const ant = new Date(h.getFullYear(), h.getMonth() - 1, 1), mesAnt = ant.getFullYear() + '-' + pad(ant.getMonth() + 1);
  const P = S.pedidos.filter(p => !vend || p.vendedor === vend);
  const pm = P.filter(p => p.data.slice(0, 7) === mes);
  const pend = pendencias(vend), hj = hoje(), sem = addDias(-6);
  return { pm, tot: pm.reduce((s, p) => s + Number(p.valor || 0), 0), totAnt: P.filter(p => p.data.slice(0, 7) === mesAnt).reduce((s, p) => s + Number(p.valor || 0), 0),
    atr: pend.filter(p => p.prox < hj).length, hoje: pend.filter(p => p.prox === hj).length,
    cont7: S.contatos.filter(c => (!vend || c.vendedor === vend) && c.data >= sem && c.data <= hj).length,
    prosp: S.prosp.filter(p => (!vend || p.vendedor === vend) && ![...FIM, 'Pedido fechado'].includes(p.etapa)).length };
}
function cabecalhoMes(tot, n, totAnt, titulo1) {
  const h = new Date(), fim = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate(), pct = Math.round(h.getDate() / fim * 100);
  const ultPed = S.pedidos.reduce((m, p) => p.data > m ? p.data : m, '');
  return `<div class="hi">Pedidos emitidos até ${dm(ultPed)}</div><h1>${titulo1}</h1>
   <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-family:var(--f-display);font-size:26px;font-weight:700" class="num">${brl(tot)}</span><span class="hi">${n} pedidos em ${MESES[h.getMonth()]}</span></div>
   <div class="bar" role="img" aria-label="Mês ${pct}% decorrido"><i style="width:${pct}%"></i></div>
   <div class="hi">Mês ${pct}% decorrido · mês anterior: ${brl(totAnt)}</div>`;
}
function telaNumeros() {
  const n = numerosDe(S.eu), cart = minhaCarteira(), ult = ultimosPorCliente(S.eu);
  const ativos = cart.filter(c => (c.vendas_2026 || 0) > 0).length, nunca = cart.filter(c => !ult.has(S.eu + '|' + c.codigo)).length;
  return head(topo(cabecalhoMes(n.tot, n.pm.length, n.totAnt, 'Meus números'))) +
  `<div class="main"><div class="card"><div class="stats"><div class="stat"><span>Clientes na carteira</span><b>${cart.length}</b></div><div class="stat"><span>Compraram em 2026</span><b>${ativos}</b></div><div class="stat"><span>Nunca contatados</span><b>${nunca}</b></div></div>
   <div class="stats"><div class="stat"><span>Contatos em 7 dias</span><b>${n.cont7}</b></div><div class="stat"><span>Prospecções ativas</span><b>${n.prosp}</b></div><div class="stat"><span>Atrasadas</span><b>${n.atr}</b></div></div></div>
   ${cardTermometro(S.eu, true)}
   <button class="btn ghost" data-act="cobranca">📞 Agenda de contatos · ${cobranca(S.eu).atras.length} fora do prazo</button>
   <div class="sec">Pedidos do mês</div>
   ${n.pm.length ? n.pm.slice().sort((a, b) => b.numero - a.numero).map(p => `<div class="card"><div class="row"><span class="name">${esc(p.cliente)}</span><b class="num">${brl(p.valor)}</b></div><div class="sub">Pedido ${esc(p.numero)} · ${dm(p.data)}</div></div>`).join('') : '<div class="empty"><b>Nenhum pedido no mês ainda</b><span>Os pedidos entram a cada atualização do CRM.</span></div>'}</div>`;
}
/* ---------- Dashboard Comercial (decisão de 19/11/2026) ----------
   Mesma conta para a tela e para o resumo automático (window.__dashResumo).
   Vendas fechadas = valor dos pedidos (sem IPI) emitidos no período.
   Faturamento realizado = valor dos produtos nas notas fiscais lançadas no CRM (sem IPI, mesma base dos pedidos), pela data de emissão.
   Previsão do mês = faturamento do mês + saldo em aberto dos itens com entrega prevista até o fim do mês (só o que falta faturar: sem contar duas vezes).
   Meta comercial: R$ 1,5 milhão por mês, da empresa, comparada com as vendas fechadas. Só o gestor vê. */
const META_MES = 1500000;
const iso10 = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function dashPeriodo(k, de, ate) {
  const h = new Date(), y = h.getFullYear(), m = h.getMonth();
  if (k === 'mesant') return { k, de: iso10(new Date(y, m - 1, 1)), ate: iso10(new Date(y, m, 0)), rot: MESES[(m + 11) % 12] + ' (mês anterior)', mes: true };
  if (k === '7d') return { k, de: addDias(-6), ate: hoje(), rot: 'Últimos 7 dias' };
  if (k === 'ano') return { k, de: y + '-01-01', ate: hoje(), rot: 'Ano de ' + y };
  if (k === 'livre' && de && ate) return { k, de, ate, rot: dm(de) + '/' + de.slice(0, 4) + ' a ' + dm(ate) + '/' + ate.slice(0, 4) };
  return { k: 'mes', de: iso10(new Date(y, m, 1)), ate: iso10(new Date(y, m + 1, 0)), rot: MESES[m] + ' de ' + y, mes: true, atual: true };
}
let VALIT = null;
function valorItens() {
  if (VALIT) return VALIT;
  const v = new Map(), est = new Set(), por = {};
  S.itens.forEach(i => (por[i.pedido] = por[i.pedido] || []).push(i));
  Object.entries(por).forEach(([n, its]) => {
    const p = pedidoDe(n) || {}, tot = Number(p.valor) || 0;
    const com = its.filter(i => Number(i.kg) > 0 && Number(i.pm) > 0), sem = its.filter(i => !(Number(i.kg) > 0 && Number(i.pm) > 0));
    com.forEach(i => v.set(i, Number(i.kg) * Number(i.pm)));
    const resto = Math.max(0, tot - com.reduce((s, i) => s + v.get(i), 0)), q = sem.reduce((s, i) => s + (Number(i.qtd) || 0), 0);
    sem.forEach(i => { v.set(i, q ? resto * (Number(i.qtd) || 0) / q : resto / sem.length); if (its.length > 1) est.add(i); });
  });
  return (VALIT = { v, est });
}
function vendNF(n, x) {
  if (x && x.pedido) { const p = pedidoDe(x.pedido); if (p) return p.vendedor; }
  const r = dig(n.cnpj).slice(0, 8), c = r.length === 8 && S.clientes.find(c => dig(c.cnpj).slice(0, 8) === r);
  return c ? c.resp : 'SEM VENDEDOR';
}
function dashCalc(per, vend) {
  const { v: VAL, est } = valorItens(), h = hoje(), ok = x => !vend || x === vend;
  const linha = () => ({ vendas: 0, nped: 0, fat: 0, fatNF: 0, saldo: 0, atras: 0 });
  const porV = {}, L = n => (porV[n] = porV[n] || linha());
  const T = linha();
  S.pedidos.filter(p => p.data >= per.de && p.data <= per.ate && ok(p.vendedor)).forEach(p => { const x = L(p.vendedor); x.vendas += +p.valor || 0; x.nped++; T.vendas += +p.valor || 0; T.nped++; });
  const nfsP = S.nfs.filter(n => n.data >= per.de && n.data <= per.ate);
  let semPed = 0, semVend = 0, nNF = 0;
  nfsP.forEach(n => {
    const its = S.nfItens.filter(x => x.chave === n.chave); let conta = false;
    if (!its.length) { const vd = vendNF(n); if (ok(vd)) { L(vd).fat += +n.valor || 0; T.fat += +n.valor || 0; conta = true; } }
    its.forEach(x => { const vd = vendNF(n, x); if (!ok(vd)) return; const val = +x.valor || 0; L(vd).fat += val; T.fat += val; conta = true; if (!x.pedido) semPed += val; if (vd === 'SEM VENDEDOR') semVend += val; });
    if (conta) { nNF++; const vd = vendNF(n, its[0]); L(vd).fatNF += +n.valor || 0; T.fatNF += +n.valor || 0; }
  });
  // previsão: só para o mês atual
  const fimMes = per.atual ? per.ate : null, semData = [], prev = [];
  let nEst = 0;
  if (fimMes) S.itens.forEach(i => {
    const p = pedidoDe(i.pedido) || {}; if (!ok(p.vendedor)) return;
    const s = situacao(i); if (!s.aberto || s.saldo <= 0 || !s.qtd) return;
    const val = (VAL.get(i) || 0) * s.saldo / s.qtd;
    if (!s.proxData) { semData.push({ i, p, val }); return; }
    if (s.proxData > fimMes) return;
    const x = L(p.vendedor); x.saldo += val; T.saldo += val;
    if (s.proxData < h) { x.atras += val; T.atras += val; }
    if (est.has(i)) nEst++;
    prev.push({ i, p, val, d: s.proxData, atr: s.proxData < h });
  });
  const opp = S.prosp.filter(p => ok(p.vendedor) && ![...FIM, 'Pedido fechado'].includes(p.etapa));
  const meta = per.mes && !vend ? META_MES : null;
  // conferência dos dados
  const avisos = [], ultPed = S.pedidos.reduce((m, p) => p.data > m ? p.data : m, ''), ultNF = S.nfs.reduce((m, n) => n.data > m ? n.data : m, '');
  const ultLanc = S.nfs.reduce((m, n) => (n.em || '') > m ? n.em : m, ''), dUtil = diaUtilAnterior();
  if (ultPed < dUtil) avisos.push({ ind: 'Vendas fechadas e previsão', txt: `O último pedido no CRM é de ${dm(ultPed)}. Pedidos emitidos depois disso ainda não entraram: atualize o relatório de pedidos do PCBOOT.` });
  if (!ultLanc || ultLanc.slice(0, 10) < dUtil) avisos.push({ ind: 'Faturamento realizado', txt: `A última nota fiscal lançada no CRM é de ${dm(ultNF)} (lançamento em ${ultLanc ? dm(ultLanc.slice(0, 10)) : '–'}). Notas emitidas depois disso estão só no PCBOOT e não entram no faturamento.` });
  if (semVend > 0) avisos.push({ ind: 'Faturamento por vendedor', txt: `${brl(semVend)} em notas sem pedido e com CNPJ fora da carteira: aparecem em "Sem vendedor". Ligue a nota ao pedido na tela da NF.` });
  if (semData.length) avisos.push({ ind: 'Previsão do mês', txt: `${semData.length} ${semData.length === 1 ? 'item em aberto está' : 'itens em aberto estão'} sem data de entrega (${brl(semData.reduce((s, x) => s + x.val, 0))}) e não ${semData.length === 1 ? 'entra' : 'entram'} na previsão.` });
  if (nEst) avisos.push({ ind: 'Previsão do mês', txt: `${nEst} ${nEst === 1 ? 'item' : 'itens'} da previsão sem peso e preço no pedido: valor estimado pela parte do pedido.` });
  const soma = Object.values(porV).reduce((s, x) => s + x.vendas, 0);
  if (Math.abs(soma - T.vendas) > 1) avisos.push({ ind: 'Vendas fechadas', txt: 'A soma por vendedor não bate com o total. Avise o Fernandinho.' });
  return { per, vend, T, porV, prev, semData, opp, meta, avisos, ultPed, ultNF, ultLanc, nNF, semPed, calc: new Date() };
}
function dashTela() {
  const per = dashPeriodo(S.dper || 'mes', S.dde, S.date), vend = S.dvend || '', d = dashCalc(per, vend), T = d.T;
  const vends = [...new Set(S.pedidos.map(p => p.vendedor).filter(Boolean))].sort();
  const kpi = (rot, val, sub, cor) => `<div class="kpi"${cor ? ` style="border-top:3px solid ${cor}"` : ''}><span>${rot}</span><strong class="num">${val}</strong><small>${sub}</small></div>`;
  const pctMeta = d.meta ? T.vendas / d.meta : 0;
  const prevTot = T.fat + T.saldo;
  const linhas = Object.entries(d.porV).filter(([n, x]) => x.vendas || x.fat || x.saldo).sort((a, b) => b[1].vendas - a[1].vendas);
  return `<div class="card dash"><div class="row"><span class="h2" style="margin:0">📊 Dashboard Comercial</span><span class="sub">${esc(per.rot)}</span></div>
   <div class="dfil"><div class="field"><label for="dper">Período</label><select id="dper">${[['mes', 'Mês atual'], ['mesant', 'Mês anterior'], ['7d', 'Últimos 7 dias'], ['ano', 'Ano'], ['livre', 'Escolher datas']].map(([k, t]) => `<option value="${k}"${per.k === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
   <div class="field"><label for="dvend">Vendedor</label><select id="dvend"><option value="">Todos</option>${vends.map(v => `<option value="${esc(v)}"${v === vend ? ' selected' : ''}>${esc(titulo(v))}</option>`).join('')}</select></div></div>
   ${per.k === 'livre' || S.dper === 'livre' ? `<div class="dfil"><div class="field"><label for="dde">De</label><input id="dde" type="date" value="${esc(S.dde || per.de)}"></div><div class="field"><label for="date">Até</label><input id="date" type="date" value="${esc(S.date || per.ate)}"></div></div>` : ''}
   <div class="dkpis">
    ${kpi('Vendas fechadas', brl(T.vendas), `${T.nped} pedidos`, 'var(--petrol)')}
    ${kpi('Faturamento realizado', brl(T.fat), `${d.nNF} notas · ${brl(T.fatNF)} com impostos`, 'var(--ok)')}
    ${per.atual ? kpi('Previsão do mês', brl(prevTot), `faturado + ${brl(T.saldo)} a faturar até ${dm(per.ate)}${T.atras ? ` (${brl(T.atras)} atrasado)` : ''}`, 'var(--gold)') : kpi('Previsão do mês', '–', 'só no mês atual', '')}
    ${d.meta ? kpi('Meta comercial', (pctMeta * 100).toFixed(1).replace('.', ',') + '%', `${brl(T.vendas)} de ${brl(d.meta)} · faltam ${brl(Math.max(0, d.meta - T.vendas))}`, pctMeta >= 1 ? 'var(--ok)' : 'var(--bad)') : kpi('Meta comercial', '–', vend ? 'meta é da empresa: tire o filtro de vendedor' : 'só para mês fechado', '')}
   </div>
   ${d.meta ? `<div class="bar" role="img" aria-label="Meta ${Math.round(pctMeta * 100)}% atingida" style="height:10px;background:var(--chip)"><i style="width:${Math.min(100, pctMeta * 100)}%;background:${pctMeta >= 1 ? 'var(--ok)' : 'var(--gold)'}"></i></div>` : ''}
   ${d.avisos.length ? `<div class="alert"><span class="lbl">⚠️ CONFERIR ANTES DE USAR OS NÚMEROS · ${d.avisos.length}</span>${d.avisos.map(a => `<span class="txt"><b>${esc(a.ind)}:</b> ${esc(a.txt)}</span>`).join('')}</div>` : `<div class="sub" style="color:var(--ok)">✅ Dados conferidos: pedidos e notas em dia.</div>`}
   <div class="h2" style="margin-top:4px">Por vendedor</div>
   <div class="scroll"><table class="tbl"><thead><tr><th>Vendedor</th><th style="text-align:right">Vendas</th><th style="text-align:right">Faturado</th>${per.atual ? '<th style="text-align:right">A faturar no mês</th>' : ''}${d.meta ? '<th style="text-align:right">% da meta</th>' : ''}</tr></thead><tbody>
   ${linhas.map(([n, x]) => `<tr><td>${esc(titulo(n))}</td><td class="n">${brl(x.vendas)}</td><td class="n">${brl(x.fat)}</td>${per.atual ? `<td class="n">${brl(x.saldo)}</td>` : ''}${d.meta ? `<td class="n">${(x.vendas / d.meta * 100).toFixed(1).replace('.', ',')}%</td>` : ''}</tr>`).join('') || `<tr><td colspan="5" class="sub">Nada no período.</td></tr>`}
   <tr style="font-weight:700"><td>Total</td><td class="n">${brl(T.vendas)}</td><td class="n">${brl(T.fat)}</td>${per.atual ? `<td class="n">${brl(T.saldo)}</td>` : ''}${d.meta ? `<td class="n">${(T.vendas / d.meta * 100).toFixed(1).replace('.', ',')}%</td>` : ''}</tr>
   </tbody></table></div>
   ${d.semData.length ? `<details><summary class="sub"><b>Sem data de entrega · ${d.semData.length}</b> (fora da previsão)</summary>${d.semData.slice(0, 30).map(x => `<button class="kv link" data-act="pedido" data-ref="${x.i.pedido}" style="width:100%"><span>Pedido ${x.i.pedido} · O.F. ${esc(x.i.of)} · ${esc(titulo(x.p.vendedor || ''))}</span><span>${brl(x.val)}</span></button>`).join('')}</details>` : ''}
   <div class="h2" style="margin-top:4px">Oportunidades em aberto <span class="sub">(fora da previsão)</span></div>
   <div class="sub">${d.opp.length} prospecções ativas${d.opp.length ? ': ' + Object.entries(d.opp.reduce((m, p) => (m[p.etapa || 'Sem etapa'] = (m[p.etapa || 'Sem etapa'] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${esc(e)} ${n}`).join(' · ') : ''}</div>
   <div class="sub">Calculado às ${pad(d.calc.getHours())}:${pad(d.calc.getMinutes())} · pedidos até ${dm(d.ultPed)} · notas até ${dm(d.ultNF)}. Valores sem IPI, mesma base dos pedidos. Faturamento pelas notas lançadas no CRM.</div></div>`;
}
(function () { const st = document.createElement('style'); st.textContent = '.dash{gap:10px}.dfil{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dkpis{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dkpis .kpi{background:var(--bg);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}.dkpis .kpi span{font-size:12px;color:var(--muted);font-weight:600}.dkpis .kpi strong{font-size:22px;line-height:1.15}.dkpis .kpi small{font-size:12px;color:var(--muted);line-height:1.3}@media(min-width:720px){.dkpis{grid-template-columns:repeat(4,1fr)}}details.eqd{background:var(--card);border-radius:14px;padding:12px 14px}details.eqd>summary{cursor:pointer;font-weight:700;color:var(--petrol)}details.eqd[open]>summary{margin-bottom:10px}'; document.head.appendChild(st); })();
/* resumo automático: mesma conta da tela. Usado pela tarefa agendada (window.__dashResumo). */
window.__crmPronto = () => !!(S.carregado && gestor());
window.__dashResumo = function () {
  const per = dashPeriodo('mes'), d = dashCalc(per, ''), T = d.T, f = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  const linhas = Object.entries(d.porV).filter(([n, x]) => x.vendas || x.fat || x.saldo).sort((a, b) => b[1].vendas - a[1].vendas);
  return { periodo: per.rot, calculado: d.calc.toLocaleString('pt-BR'), ultPedido: d.ultPed, ultNota: d.ultNF, ultLancamento: d.ultLanc,
    vendas: T.vendas, pedidos: T.nped, faturado: T.fat, faturadoComImpostos: T.fatNF, notas: d.nNF, aFaturarNoMes: T.saldo, atrasado: T.atras, previsao: T.fat + T.saldo,
    meta: d.meta, pctMeta: d.meta ? T.vendas / d.meta : null, faltaMeta: d.meta ? Math.max(0, d.meta - T.vendas) : null,
    semData: d.semData.length, semDataValor: d.semData.reduce((s, x) => s + x.val, 0), oportunidades: d.opp.length,
    porVendedor: linhas.map(([n, x]) => ({ vendedor: titulo(n), vendas: x.vendas, pedidos: x.nped, faturado: x.fat, aFaturar: x.saldo, pctMeta: d.meta ? x.vendas / d.meta : null })),
    avisos: d.avisos,
    texto: [`Resumo comercial · ${per.rot} · calculado em ${d.calc.toLocaleString('pt-BR')}`, '',
      `Vendas fechadas: ${f(T.vendas)} (${T.nped} pedidos)`, `Faturamento realizado: ${f(T.fat)} (${d.nNF} notas; ${f(T.fatNF)} com impostos)`,
      `Previsão do mês: ${f(T.fat + T.saldo)} = faturado + ${f(T.saldo)} a faturar até ${dm(per.ate)}${T.atras ? ` (${f(T.atras)} já atrasado)` : ''}`,
      d.meta ? `Meta: ${f(d.meta)} · ${Math.round(T.vendas / d.meta * 100)}% atingido · faltam ${f(Math.max(0, d.meta - T.vendas))}` : '',
      `Oportunidades em aberto (fora da previsão): ${d.opp.length} prospecções`, '', 'Por vendedor (vendas · faturado · a faturar no mês):',
      ...linhas.map(([n, x]) => `- ${titulo(n)}: ${f(x.vendas)} · ${f(x.fat)} · ${f(x.saldo)}`), '',
      d.avisos.length ? 'Conferir: ' + d.avisos.map(a => `${a.ind}: ${a.txt}`).join(' | ') : 'Dados conferidos: pedidos e notas em dia.',
      `Base: pedidos até ${dm(d.ultPed)}, notas até ${dm(d.ultNF)}. Valores sem IPI.`].filter(x => x !== null).join('\n') };
};
function telaEquipe() {
  const g = numerosDe(null);
  const conflitos = S.prosp.filter(p => !FIM.includes(p.etapa) && p.cnpj && S.clientes.some(c => c.resp !== p.vendedor && dig(c.cnpj).slice(0, 8) === dig(p.cnpj).slice(0, 8) && dig(p.cnpj).length >= 8));
  const ab = k => S.eqAberto && S.eqAberto[k] ? ' open' : '';
  return head(topo(`<div class="hi">Acompanhamento da equipe</div><h1>Equipe</h1>`)) +
  `<div class="main">${blocoVaral()}${dashTela()}
   ${conflitos.length ? `<div class="alert"><span class="lbl">PROSPECÇÃO EM CLIENTE DE OUTRO VENDEDOR · ${conflitos.length}</span>${conflitos.slice(0, 8).map(p => `<span class="txt">${esc(p.nome)} · ${esc(titulo(p.vendedor))}</span>`).join('')}</div>` : ''}
   <details class="eqd" data-k="cont"${ab('cont')}><summary>📞 Contatos, termômetro e férias · ${g.atr} retornos atrasados</summary><div style="display:flex;flex-direction:column;gap:10px"><div class="card"><div class="stats"><div class="stat"><span>Retornos atrasados</span><b style="color:var(--bad)">${g.atr}</b></div><div class="stat"><span>Contatos em 7 dias</span><b>${g.cont7}</b></div><div class="stat"><span>Prospecções ativas</span><b>${g.prosp}</b></div></div></div>${blocoCobrancaEquipe()}</div></details>
   <details class="eqd" data-k="trein"${ab('trein')}><summary>🎓 Cursos e treinamentos</summary>${blocoTreinEquipe()}</details>
   <details class="eqd" data-k="ped"${ab('ped')}><summary>📦 Pedidos e faturamento</summary><div style="display:flex;flex-direction:column;gap:8px">
    <button class="btn ghost" data-act="irtab" data-v="entregas">${svg('truck', 18)} Entregas com saldo</button>
    <button class="btn ghost" data-act="irtab" data-v="nfs">${svg('doc', 18)} Notas fiscais</button></div></details>
   <details class="eqd" data-k="adm"${ab('adm')}><summary>⚙️ Administração</summary><div style="display:flex;flex-direction:column;gap:8px">
    <button class="btn ghost" data-act="acessos">Acessos da equipe</button>
    <button class="btn ghost" data-act="importar">Importar dados (clientes e pedidos)</button>
    <button class="btn ghost" data-act="correcoes">Correções enviadas pelos vendedores · ${S.corr.length}</button></div></details></div>`;
}
function telaAcessos() {
  const l = S.vendedores.slice().sort((a, b) => a.nome < b.nome ? -1 : 1);
  return head(`${voltar()}<div class="hi">Quem pode entrar no app</div><h1>Acessos da equipe</h1>`) +
  `<form class="main" id="facessos"><p class="sub">Coloque o e-mail de cada pessoa. No primeiro acesso, ela entra com esse e-mail em "Primeiro acesso? Criar senha". Sem e-mail, a pessoa não entra.</p>
   ${l.map((v, i) => `<div class="card"><div class="row"><span class="name">${esc(titulo(v.nome))}</span><span class="tag${v.papel !== 'vendedor' ? ' p' : ''}">${v.papel === 'gestor' ? 'Gestor' : v.papel === 'suporte' ? 'Suporte' : v.papel === 'fabrica' ? 'Fábrica' : v.papel === 'tecnico' ? 'Técnico' : 'Vendedor'}</span></div>
     <div class="field"><label for="ac_${i}">E-mail</label><input id="ac_${i}" type="email" data-nome="${esc(v.nome)}" value="${esc(v.email || '')}" placeholder="nome@fermani.com.br"></div>
     <label class="sub" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="at_${i}" ${v.ativo ? 'checked' : ''}> Acesso liberado</label></div>`).join('')}
   <button class="btn" type="submit">Salvar acessos</button></form>`;
}
function telaImportar() {
  return head(`${voltar()}<div class="hi">Clientes, pedidos e contatos das planilhas</div><h1>Importar dados</h1>`) +
  `<form class="main" id="fimport"><div class="card"><span class="txt">Escolha o arquivo <b>dados_fermani.json</b> que o Claude preparou. Os clientes e pedidos são atualizados. O que os vendedores registraram no app não é apagado.</span>
    <div class="field"><label for="arq">Arquivo</label><input id="arq" type="file" accept=".json,application/json" required></div>
    <label class="sub" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="remover"> Remover clientes que saíram da lista nova</label></div>
   <div id="progresso" class="sub" role="status"></div>
   <button class="btn" type="submit">Importar</button></form>`;
}
function telaCorrecoes() {
  const l = S.corr.slice().sort((a, b) => a.quando < b.quando ? 1 : -1);
  const nomeC = (c, v) => (S.clientes.find(x => x.codigo === c && x.resp === v) || {}).nome || c;
  const rot = { cidade: 'Cidade', telefone: 'Telefone', contato: 'Contato', cnpj: 'CNPJ' };
  return head(`${voltar()}<div class="hi">Para corrigir no sistema da empresa</div><h1>Correções</h1>`) +
  `<div class="main">${l.length ? l.map(x => `<div class="card"><div class="row"><span class="name">${esc(nomeC(x.cliente_codigo, x.vendedor))}</span><span class="sub">${dm((x.quando || '').slice(0, 10))}</span></div><div class="txt">${esc(rot[x.campo] || x.campo)}: <s>${esc(x.antes || '–')}</s> → <b>${esc(x.depois || '–')}</b></div><div class="sub">Cód. ${esc(x.cliente_codigo)} · ${esc(titulo(x.vendedor))}</div></div>`).join('') : '<div class="empty"><b>Nenhuma correção enviada</b></div>'}</div>`;
}

function telaFicha(tipo, ref) {
  if (tipo === 'C') {
    const c = cliente(ref, (S.view && S.view.resp) || S.eu); if (!c) return telaPend();
    const hist = contatosCliente(c), u = hist[0], dono = podeCliente(c);
    return head(`${voltar()}<div style="display:flex;flex-direction:column;gap:4px"><div class="hi">Código ${esc(c.codigo)} · Faixa ${esc(c.faixa || '–')} · ${esc(c.segmento || '')}</div><h1>${esc(c.nome)}</h1><div class="hi">${esc(titulo(c.cidade))}/${esc(c.uf)}${c.km != null ? ' · ≈ ' + Math.round(c.km) + ' km da Fermani' : ''}</div></div>${acoes(c.nome, c.cidade, c.uf, c.telefone)}`) +
    `<div class="main"><div class="card"><div class="stats"><div class="stat"><span>Vendas 2026</span><b>${c.vendas_2026 ? brl(c.vendas_2026) : '–'}</b></div><div class="stat"><span>Última compra</span><b>${c.ultima_compra ? dmy(c.ultima_compra) : '–'}</b></div><div class="stat"><span>Contatos</span><b>${hist.length}</b></div></div></div>
     ${u ? proximo(u.prox, u.hora, u.acao || u.obs) : ''}
     <div class="card"><div class="h2">Contato e cadastro</div>
      <div class="kv"><span>Contato</span><span>${esc(c.contato || '–')}</span></div>
      <div class="kv"><span>Telefone</span><span class="num">${esc(c.telefone || '–')}</span></div>
      <div class="kv"><span>CNPJ</span><span class="num">${esc(c.cnpj || '–')}</span></div>
      <div class="kv"><span>Cidade</span><span>${esc(titulo(c.cidade))}/${esc(c.uf)}</span></div>
      ${c._corr.length ? '<div class="sub">Você corrigiu: ' + c._corr.map(k => ({ cidade: 'cidade', telefone: 'telefone', contato: 'contato', cnpj: 'CNPJ' }[k])).join(', ') + '. A gestão recebe a correção.</div>' : ''}
      ${c.resp === S.eu ? `<button class="btn ghost sm" data-act="corrigir" data-ref="${esc(c.codigo)}" style="align-self:flex-start">Corrigir dados</button>` : ''}</div>
     ${blocoClientePedidos(c)}
     ${historico(hist)}
     ${dono ? `${c.resp !== S.eu ? `<p class="note">Carteira de ${esc(titulo(c.resp))} · você está cobrindo as férias</p>` : ''}<button class="btn" data-act="registrar" data-tipo="C" data-ref="${esc(c.codigo)}" data-resp="${esc(c.resp)}">Registrar contato</button>` : `<p class="note">Carteira de ${esc(titulo(c.resp))}</p>`}</div>`;
  }
  const p = S.prosp.find(x => x.id === ref); if (!p) return telaPend();
  const hist = contatosDe('P', p.id, p.vendedor);
  return head(`${voltar()}<div style="display:flex;flex-direction:column;gap:4px"><div class="hi">${p.origem === 'Pré-vendas' ? 'Cliente novo' : 'Prospecção'}${p.criado ? ' · cadastrada em ' + dmy(p.criado) : ''}</div><h1>${esc(p.nome)}</h1><div class="hi">${p.cidade ? esc(titulo(p.cidade)) + (p.uf ? '/' + esc(p.uf) : '') : ''}</div></div>${acoes(p.nome, p.cidade, p.uf, p.tel)}`) +
  `<div class="main"><div class="card"><div class="stats"><div class="stat"><span>Etapa</span><b style="font-size:14px">${esc(p.etapa || '–')}</b></div><div class="stat"><span>Último contato</span><b>${p.ult ? dm(p.ult) : '–'}</b></div><div class="stat"><span>Contatos</span><b>${hist.length}</b></div></div></div>
   ${proximo(p.prox, p.hora, p.acao)}
   <div class="card"><div class="h2">Dados da empresa</div>
    <div class="kv"><span>Contato</span><span>${esc(p.contato || '–')}</span></div><div class="kv"><span>Telefone</span><span class="num">${esc(p.tel || '–')}</span></div>
    <div class="kv"><span>E-mail</span><span>${esc(p.email || '–')}</span></div><div class="kv"><span>CNPJ</span><span class="num">${esc(p.cnpj || '–')}</span></div><div class="kv"><span>Origem</span><span>${esc(p.origem || '–')}</span></div></div>
   ${historico(hist, p.obs || 'Nenhum contato registrado ainda.')}
   <button class="btn" data-act="registrar" data-tipo="P" data-ref="${esc(p.id)}">Registrar contato</button></div>`;
}
function telaContato(tipo, ref) {
  const cc = tipo === 'C' ? cliente(ref, (S.view && S.view.resp) || S.eu) : null;
  const nome = tipo === 'C' ? (cc || {}).nome : (S.prosp.find(x => x.id === ref) || {}).nome;
  const u = tipo === 'C' ? (cc ? contatosCliente(cc)[0] : null) : S.prosp.find(x => x.id === ref), f = S.form;
  return head(`${voltar()}<div class="hi">Registrar contato</div><h1>${esc(nome)}</h1>`) +
  `<form class="main" id="fcont">
   <div class="field"><label>Como foi o contato</label><div class="chips" role="group">${CANAIS.map(c => `<button type="button" class="chip" data-act="canal" data-v="${esc(c)}" aria-pressed="${f.canal === c}">${esc(c)}</button>`).join('')}</div></div>
   <div class="field"><label for="falou">Falou com</label><input id="falou" value="${esc(f.falou ?? (u && (u.falou || u.contato)) ?? '')}" placeholder="Nome e cargo"></div>
   <div class="field"><label for="etapa">Resultado / etapa</label><select id="etapa">${opts(ETAPAS, f.etapa || (u && u.etapa) || 'Em contato')}</select></div>
   <div class="field"><label for="obs">O que conversaram</label><textarea id="obs" placeholder="Ex.: aprovou a amostra, pediu proposta de 5.000 caixas">${esc(f.obs || '')}</textarea></div>
   <div class="field"><label>Próximo contato</label><div class="two"><input id="prox" type="date" value="${esc(f.prox ?? addDias(3))}" aria-label="Data do próximo contato"><input id="hora" type="time" value="${esc(f.hora || '')}" aria-label="Hora"></div>
    <div class="chips">${[['Amanhã', 1], ['3 dias', 3], ['1 semana', 7], ['15 dias', 15], ['1 mês', 30]].map(([t, n]) => `<button type="button" class="chip" data-act="atalho" data-v="${n}" style="height:32px;font-size:12px">${t}</button>`).join('')}<button type="button" class="chip" data-act="semdata" style="height:32px;font-size:12px">Sem retorno</button></div></div>
   <div class="field"><label for="acao">Próxima ação</label><input id="acao" value="${esc(f.acao || '')}" placeholder="Ex.: cobrar retorno da proposta"></div>
   ${tipo === 'C' ? `<div class="two"><div class="field"><label for="ped">Nº do pedido</label><input id="ped" inputmode="numeric" value="${esc(f.ped || '')}"></div><div class="field"><label for="valor">Valor sem IPI</label><input id="valor" inputmode="decimal" value="${esc(f.valor || '')}" placeholder="R$"></div></div>` : ''}
   <p class="note">${f.prox === '' ? 'Sem data: não volta para as Pendências.' : 'Aparece nas Pendências no dia marcado.'}</p>
   <button class="btn" type="submit">Salvar contato</button></form>`;
}
function telaCorrigir(ref) {
  const c = cliente(ref);
  return head(`${voltar()}<div class="hi">Corrigir dados · a gestão recebe a correção</div><h1>${esc(c.nome)}</h1>`) +
  `<form class="main" id="fcorr">
   <div class="field"><label for="c_contato">Contato</label><input id="c_contato" value="${esc(c.contato)}"></div>
   <div class="field"><label for="c_telefone">Telefone</label><input id="c_telefone" inputmode="tel" value="${esc(c.telefone)}"></div>
   <div class="field"><label for="c_cidade">Cidade</label><input id="c_cidade" value="${esc(c.cidade)}"></div>
   <div class="field"><label for="c_cnpj">CNPJ</label><input id="c_cnpj" inputmode="numeric" value="${esc(c.cnpj)}"></div>
   <button class="btn" type="submit">Enviar correção</button></form>`;
}
function telaNovaProsp() {
  const f = S.form, chk = S.chk;
  const conflito = chk && (chk.outros.filter(o => o.k !== 'sua').length || chk.meus.length || chk.prosp.length);
  return head(`${voltar()}<div class="hi">Empresa que ainda não compra da Fermani</div><h1>Nova prospecção</h1>`) +
  `<form class="main" id="fprosp">
   <div class="field"><label for="p_nome">Empresa (razão social ou nome)</label><input id="p_nome" required value="${esc(f.nome || '')}"></div>
   <div class="field"><label for="p_cnpj">CNPJ</label><input id="p_cnpj" inputmode="numeric" value="${esc(f.cnpj || '')}"></div>
   ${conflito ? `<div class="alert bad"><span class="lbl">ATENÇÃO</span>${[...chk.meus.map(() => 'Já está na sua carteira'), ...chk.prosp.map(() => 'Você já cadastrou essa prospecção'), ...chk.outros.filter(o => o.k !== 'sua').map(o => o.txt + ' · ' + o.sub)].map(t => `<span class="txt">${esc(t)}</span>`).join('')}</div>` : chk && chk.livre ? '<div class="alert ok"><span class="lbl">LIVRE</span><span class="txt">Ninguém está com essa empresa.</span></div>' : ''}
   <div class="field"><label for="p_contato">Contato (nome e cargo)</label><input id="p_contato" value="${esc(f.contato || '')}"></div>
   <div class="two"><div class="field"><label for="p_tel">Telefone</label><input id="p_tel" inputmode="tel" value="${esc(f.tel || '')}"></div><div class="field"><label for="p_uf">UF</label><input id="p_uf" maxlength="2" value="${esc(f.uf || 'SP')}"></div></div>
   <div class="field"><label for="p_cidade">Cidade</label><input id="p_cidade" value="${esc(f.cidade || '')}"></div>
   <div class="field"><label for="p_email">E-mail</label><input id="p_email" type="email" value="${esc(f.email || '')}"></div>
   <div class="two"><div class="field"><label for="p_origem">Origem</label><select id="p_origem">${opts(ORIGENS, f.origem || 'Prospecção')}</select></div><div class="field"><label for="p_etapa">Etapa</label><select id="p_etapa">${opts(ETAPAS, f.etapa || 'Em contato')}</select></div></div>
   <div class="field"><label>Próximo contato</label><div class="two"><input id="p_prox" type="date" value="${esc(f.prox || addDias(3))}" aria-label="Data"><input id="p_hora" type="time" value="${esc(f.hora || '')}" aria-label="Hora"></div></div>
   <div class="field"><label for="p_acao">Próxima ação</label><input id="p_acao" value="${esc(f.acao ?? 'Apresentar a Fermani e pedir o consumo mensal')}"></div>
   <div class="field"><label for="p_obs">Observação</label><textarea id="p_obs">${esc(f.obs || '')}</textarea></div>
   <button class="btn gold" type="submit">Salvar prospecção</button></form>`;
}

/* ================= PEDIDOS · ENTREGA FRACIONADA · SALDOS · NOTAS FISCAIS ================= */
const suporte = () => S.papel === 'suporte';
const veTudo = () => gestor() || suporte();
function variacaoDe(codigo) {
  const v = S.variacao.find(x => x.codigo === String(codigo));
  return v ? { aceita: v.aceita, pct: Number(v.pct) } : { aceita: true, pct: 10, padrao: true };
}
const pedidoDe = n => S.pedidos.find(p => p.numero === Number(n));
const itensDe = n => S.itens.filter(i => i.pedido === Number(n)).sort((a, b) => a.of < b.of ? -1 : 1);
const parcelasDe = of => S.parcelas.filter(p => p.of === of).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
const nfItensDe = of => S.nfItens.filter(x => x.of === of);
const fmtQ = q => (Number(q) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
/* situação de um item: faturado, saldo, tolerância, parcelas e atraso */
function situacao(it) {
  const ped = pedidoDe(it.pedido) || {}, v = variacaoDe(ped.cliente_codigo);
  const qtd = Number(it.qtd) || 0, fat = nfItensDe(it.of).reduce((s, x) => s + (Number(x.qtd) || 0), 0);
  const pct = v.aceita ? v.pct : 0, min = qtd * (1 - pct / 100), max = qtd * (1 + pct / 100), saldo = qtd - fat, h = hoje();
  let resto = fat;
  const parc = (it.fracionado ? parcelasDe(it.of) : []).map(p => {
    const q = Number(p.qtd) || 0, coberto = Math.min(q, Math.max(resto, 0)); resto -= q;
    const st = coberto >= q ? 'Entregue' : coberto > 0 ? 'Parcial' : p.data < h ? 'Atrasada' : 'A entregar';
    return Object.assign({}, p, { coberto, st });
  });
  const proxParc = parc.find(p => p.st !== 'Entregue');
  const proxData = it.fracionado && parc.length ? (proxParc ? proxParc.data : null) : (fat >= min && fat > 0 ? null : it.entrega);
  let st, cls;
  if (it.baixado) { st = 'Baixado'; cls = ''; }
  else if (fat > max && fat > 0) { st = 'Acima da tolerância'; cls = 'p'; }
  else if (fat >= qtd && qtd > 0) { st = 'Concluído'; cls = 'ok'; }
  else if (fat >= min && fat > 0) { st = 'Atendido · confirmar baixa'; cls = 'p'; }
  else if (fat > 0) { st = 'Parcial'; cls = 'p'; }
  else { st = 'Em aberto'; cls = ''; }
  const aberto = !it.baixado && !(fat >= qtd && qtd > 0) && !(fat >= min && fat > 0);
  const atrasado = aberto && proxData && proxData < h;
  if (atrasado) cls = 'bad';
  const somaParc = parc.reduce((s, p) => s + (Number(p.qtd) || 0), 0);
  return { qtd, fat, saldo, pct, aceita: v.aceita, padrao: v.padrao, min, max, parc, proxData, st, cls, aberto, atrasado, somaParc,
    precisaBaixa: !it.baixado && fat > 0 && fat < qtd && !(fat > max) };
}
function itensAbertos(filtroPed) {
  return S.itens.filter(i => (!filtroPed || filtroPed(pedidoDe(i.pedido) || {}))).map(i => ({ it: i, s: situacao(i), p: pedidoDe(i.pedido) || {} }))
    .filter(x => x.s.aberto || x.s.precisaBaixa);
}
const nomeCli = p => { const c = S.clientes.find(x => x.codigo === p.cliente_codigo && x.resp === p.vendedor) || S.clientes.find(x => x.codigo === p.cliente_codigo); return c ? c.nome : p.cliente; };
function chipSit(s) { return `<span class="tag ${s.cls}">${s.atrasado ? 'Atrasado · ' : ''}${esc(s.st)}</span>`; }
function barra(fat, qtd) { const pct = qtd ? Math.min(100, Math.round(fat / qtd * 100)) : 0; return `<div class="bar" style="background:var(--chip)" role="img" aria-label="${pct}% faturado"><i style="width:${pct}%"></i></div>`; }

/* ---------- lista de pedidos ---------- */
function telaPedidos() {
  const meusPeds = veTudo() ? S.pedidos : S.pedidos.filter(p => p.vendedor === S.eu);
  const fv = S.fvend || '', q = norm(S.qped || '');
  let l = meusPeds.filter(p => (!fv || p.vendedor === fv) && (!q || norm(p.cliente).includes(q) || String(p.numero).includes(q) || norm(nomeCli(p)).includes(q)));
  const fs = S.fped || 'todos';
  const sit = p => { const its = itensDe(p.numero).map(situacao); return { its, aberto: its.some(s => s.aberto), atr: its.some(s => s.atrasado), baixa: its.some(s => s.precisaBaixa) }; };
  let ls = l.map(p => Object.assign({ p }, sit(p)));
  if (fs === 'abertos') ls = ls.filter(x => x.aberto || x.baixa);
  if (fs === 'atrasados') ls = ls.filter(x => x.atr);
  ls.sort((a, b) => b.p.numero - a.p.numero);
  const n = numerosDe(veTudo() ? (fv || null) : S.eu);
  const vends = [...new Set(S.pedidos.map(p => p.vendedor))].sort();
  return head(topo(cabecalhoMes(n.tot, n.pm.length, n.totAnt, veTudo() ? 'Pedidos' : 'Meus pedidos')) +
    `<div class="search"><input id="qped" type="search" placeholder="Cliente ou nº do pedido" value="${esc(S.qped || '')}" aria-label="Filtrar pedidos"></div>`) +
  `<div class="main">${veTudo() ? `<div class="field"><label for="fvend">Vendedor</label><select id="fvend"><option value="">Todos</option>${vends.map(v => `<option value="${esc(v)}"${v === fv ? ' selected' : ''}>${esc(titulo(v))}</option>`).join('')}</select></div>` : ''}
   ${(() => { const v = (S.vias || []).filter(x => veTudo() ? (!fv || x.vendedor === fv) : x.vendedor === S.eu).sort((a, b) => b.pedido - a.pedido).slice(0, 15); return v.length ? `<div class="sec gold">📄 Via do pedido para o cliente · ${v.length}</div>` + v.map(x => `<a class="card" href="via.html?p=${x.pedido}" style="display:block;text-decoration:none;color:inherit;border-left:4px solid var(--gold)"><div class="row"><span class="name">${esc(x.cliente || '')}</span><b class="num">abrir PDF</b></div><div class="sub">Pedido ${x.pedido}${x.dados && x.dados.oc ? ' · O.C. ' + esc(x.dados.oc) : ''}${x.dados && x.dados.condicao ? ' · ' + esc(x.dados.condicao) : ''}${veTudo() ? ' · ' + esc(primeiro(x.vendedor)) : ''}</div></a>`).join('') : ''; })()}
   <div class="chips" role="group" aria-label="Filtrar">${[['todos', 'Todos'], ['abertos', 'Com saldo'], ['atrasados', 'Atrasados'], ['afat', '📅 A faturar por data']].map(([k, t]) => `<button class="chip" data-act="fped" data-v="${k}" aria-pressed="${fs === k}">${t}</button>`).join('')}</div>
   ${fs === 'afat' ? blocoAFaturar(fv, q) + '</div>' : `<div class="sub">${ls.length} pedidos</div>
   ${ls.slice(0, 200).map(x => { const tot = x.its.reduce((s, i) => s + i.qtd, 0), fat = x.its.reduce((s, i) => s + Math.min(i.fat, i.qtd), 0);
     return `<button class="card${x.atr ? ' over' : ''}" data-act="pedido" data-ref="${x.p.numero}"><div class="row"><span class="name">${esc(nomeCli(x.p))}</span><b class="num">${brl(x.p.valor)}</b></div>
     <div class="sub">Pedido ${x.p.numero} · ${dm(x.p.data)}${veTudo() ? ' · ' + esc(primeiro(x.p.vendedor)) : ''} · ${x.its.length ? x.its.length + (x.its.length === 1 ? ' item' : ' itens') : 'sem itens'}</div>
     ${x.its.length ? barra(fat, tot) + `<div class="row sub"><span>${x.atr ? '<b style="color:var(--bad)">Entrega atrasada</b>' : x.baixa ? 'Confirmar baixa' : x.aberto ? 'Com saldo a entregar' : 'Atendido'}</span><span>${fmtQ(fat)} de ${fmtQ(tot)}</span></div>` : `<div class="sub">${x.p.data >= '2026-10-01' ? 'Pedido sem itens no relatório' : 'Itens disponíveis a partir de outubro/2026'}</div>`}</button>`; }).join('')}
   ${!ls.length ? '<div class="empty"><b>Nenhum pedido aqui</b></div>' : ''}</div>`}`;
}

/* ---------- pendências de faturamento por data (O.F.s com saldo a entregar) ---------- */
const fimMes = () => { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
const iniMes = () => hoje().slice(0, 8) + '01';
const PERIODOS = [['atr', 'Atrasadas'], ['sem', 'Próx. 7 dias'], ['15', 'Próx. 15 dias'], ['mes', 'Este mês'], ['tudo', 'Tudo']];
function periodo(k) {
  const h = hoje();
  return ({ atr: ['', addDias(-1)], sem: [h, addDias(7)], '15': [h, addDias(15)], mes: [iniMes(), fimMes()], tudo: ['', ''] })[k] || ['', ''];
}
function blocoAFaturar(fv, q) {
  const de = S.afDe || '', ate = S.afAte || '', h = hoje();
  const dono = p => veTudo() ? (!fv || p.vendedor === fv) : p.vendedor === S.eu;
  let l = itensAbertos(dono).filter(x => x.s.aberto)
    .filter(x => !q || norm(nomeCli(x.p)).includes(q) || norm(x.p.cliente || '').includes(q) || String(x.it.pedido).includes(q) || String(x.it.of).includes(q))
    .map(x => { const saldo = Math.max(x.s.saldo, 0), kg = x.s.qtd ? (Number(x.it.kg) || 0) * saldo / x.s.qtd : 0;
      return Object.assign(x, { d: x.s.proxData || x.it.entrega || '9999', saldo, kgp: kg, vp: kg * (Number(x.p.pm) || 0) }); })
    .filter(x => (!de || x.d >= de) && (!ate || x.d <= ate))
    .sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.it.pedido - b.it.pedido);
  const tv = l.reduce((s, x) => s + x.vp, 0), tk = l.reduce((s, x) => s + x.kgp, 0), na = l.filter(x => x.s.atrasado).length;
  const grupos = []; l.forEach(x => { const g = grupos[grupos.length - 1]; if (g && g.d === x.d) g.l.push(x); else grupos.push({ d: x.d, l: [x] }); });
  const perAtivo = (PERIODOS.find(([k]) => { const [a, b] = periodo(k); return a === de && b === ate; }) || [])[0];
  return `<div class="card" style="gap:10px"><div class="h2">Pendências de faturamento</div>
    <div class="sub">O.F.s com saldo a entregar, pela data de entrega prevista.</div>
    <div class="chips" role="group" aria-label="Período">${PERIODOS.map(([k, t]) => `<button class="chip" data-act="afper" data-v="${k}" aria-pressed="${perAtivo === k}" style="height:32px;font-size:12px">${t}</button>`).join('')}</div>
    <div class="row" style="gap:8px"><div class="field" style="flex:1;min-width:0"><label for="afde">Entrega de</label><input id="afde" type="date" value="${esc(de)}"></div>
    <div class="field" style="flex:1;min-width:0"><label for="afate">até</label><input id="afate" type="date" value="${esc(ate)}"></div></div></div>
   <div class="kpis"><div class="kpi" style="background:var(--chip)"><strong style="color:var(--petrol)">${l.length}</strong><span style="color:var(--muted)">O.F.s a faturar</span></div>
    <div class="kpi" style="background:var(--chip)"><strong style="color:var(--petrol);font-size:17px;white-space:nowrap">${brl(tv)}</strong><span style="color:var(--muted)">valor aprox.</span></div>
    <div class="kpi" style="background:${na ? 'var(--bad-soft)' : 'var(--chip)'}"><strong style="color:${na ? 'var(--bad)' : 'var(--petrol)'}">${na}</strong><span style="color:var(--muted)">atrasadas</span></div></div>
   <div class="sub">${fmtQ(Math.round(tk))} kg a faturar${de || ate ? ` · entrega ${de ? 'de ' + dmy(de) : ''}${ate ? ' até ' + dmy(ate) : ''}` : ' · todas as datas'}</div>
   ${grupos.map(g => `<div class="sec${g.d !== '9999' && g.d < h ? ' bad' : ''}">${g.d === '9999' ? 'Sem data' : dmy(g.d) + ' · ' + semana(g.d)}${g.d !== '9999' && g.d < h ? ' · atrasada há ' + diasEntre(g.d, h) + 'd' : ''} · ${g.l.length}</div>` +
     g.l.map(x => `<button class="card${x.s.atrasado ? ' over' : ''}" data-act="pedido" data-ref="${x.it.pedido}"><div class="row"><span class="name">${esc(nomeCli(x.p))}</span>${chipSit(x.s)}</div>
     <div class="txt">${esc(x.it.produto || '')} · falta ${fmtQ(x.saldo)} de ${fmtQ(x.s.qtd)}</div>
     <div class="row sub"><span>Pedido ${x.it.pedido} · O.F. ${esc(x.it.of)}${veTudo() ? ' · ' + esc(primeiro(x.p.vendedor)) : ''}${x.it.fracionado ? ' · fracionada' : ''}</span><span>${x.vp ? '≈ ' + brl(x.vp) : ''}</span></div></button>`).join('')).join('')}
   ${!l.length ? '<div class="empty"><b>Nada a faturar neste período</b><span>Troque as datas ou toque em “Tudo”.</span></div>' : ''}
   <p class="note">Valor aproximado: peso que falta × preço médio por kg do pedido. A data é a da próxima entrega (ou a parcela, se a entrega for fracionada).</p>`;
}

/* ---------- um pedido ---------- */
function telaPedido(n) {
  const p = pedidoDe(n); if (!p) return telaPedidos();
  const its = itensDe(n), podeEditar = veTudo() || p.vendedor === S.eu;
  const v = variacaoDe(p.cliente_codigo);
  return head(`${voltar()}<div style="display:flex;flex-direction:column;gap:4px"><div class="hi">Pedido ${p.numero} · emitido em ${dmy(p.data)}${veTudo() ? ' · ' + esc(titulo(p.vendedor)) : ''}</div><h1>${esc(nomeCli(p))}</h1><div class="hi">${esc(p.cliente)}</div></div>`) +
  `<div class="main"><div class="card"><div class="stats"><div class="stat"><span>Valor s/ IPI</span><b>${brl(p.valor)}</b></div><div class="stat"><span>Peso</span><b>${p.kg ? fmtQ(p.kg) + ' kg' : '–'}</b></div><div class="stat"><span>R$/kg</span><b>${p.pm ? fmtQ(p.pm) : '–'}</b></div></div>
    <div class="kv"><span>Condição</span><span>${esc(p.cond || '–')}</span></div>
    <div class="kv"><span>Variação aceita</span><span>${v.aceita ? '±' + fmtQ(v.pct) + '%' + (v.padrao ? ' (padrão)' : '') : '<b style="color:var(--bad)">Não aceita</b>'}</span></div>
    ${(S.vias || []).some(x => x.pedido === p.numero) ? `<a class="btn" href="via.html?p=${p.numero}" style="display:flex;justify-content:center;text-decoration:none;margin:10px 0 4px">📄 Via do pedido para o cliente (PDF)</a>` : ''}
    ${p.cliente_codigo ? `<button class="link" data-act="fichacli" data-ref="${esc(p.cliente_codigo)}" data-v="${esc(p.vendedor)}">Ver cliente</button>` : ''}</div>
   ${its.length ? its.map(it => cardItem(it, podeEditar)).join('') : '<div class="empty"><b>Sem itens</b><span>Pedidos anteriores a outubro/2026 vieram do relatório sem itens.</span></div>'}</div>`;
}
function cardItem(it, podeEditar) {
  const s = situacao(it), nfs = nfItensDe(it.of);
  const bloq = !podeEditar ? 'disabled' : '';
  let barraBaixa = '';
  if (veTudo() && s.precisaBaixa) {
    const txt = s.fat >= s.min ? `Faturado ${fmtQ(s.fat)} de ${fmtQ(s.qtd)}: dentro da tolerância de ${fmtQ(s.pct)}%.` : s.aceita ? `Faltam ${fmtQ(s.saldo)}, fora da tolerância de ${fmtQ(s.pct)}%.` : `Cliente não aceita variação: faltam ${fmtQ(s.saldo)}.`;
    barraBaixa = `<div class="alert${s.fat >= s.min ? ' ok' : ''}"><span class="lbl">PEDIDO ATENDIDO? DESEJA BAIXAR?</span><span class="txt">${txt}</span>
      ${S.confBaixa === it.of ? `<div class="field"><label for="bx_${esc(it.of)}">Motivo (opcional)</label><input id="bx_${esc(it.of)}" placeholder="Ex.: cliente aceitou a quantidade entregue"></div><div class="confirm"><button class="btn sm" data-act="baixar" data-ref="${esc(it.of)}">Confirmar baixa</button><button class="btn ghost sm" data-act="cancbaixa">Cancelar</button></div>`
        : `<div class="confirm"><button class="btn sm" data-act="pedebaixa" data-ref="${esc(it.of)}">Sim, baixar o saldo</button></div>`}</div>`;
  }
  return `<div class="card${s.atrasado ? ' over' : ''}"><div class="row"><span class="name">${esc(it.produto || 'Item')}</span>${chipSit(s)}</div>
    <div class="sub">O.F. ${esc(it.of)} · entrega ${it.entrega ? dmy(it.entrega) : '–'}${it.kg ? ' · ' + fmtQ(it.kg) + ' kg' : ''}${it.pm ? ' · R$ ' + fmtQ(it.pm) + '/kg' : ''}</div>
    ${veTudo() && s.aberto && (S.prog || []).length ? linhaFx(fxDe(it.of)) : ''}
    ${barra(Math.min(s.fat, s.qtd), s.qtd)}
    <div class="stats"><div class="stat"><span>Pedido</span><b>${fmtQ(s.qtd)}</b></div><div class="stat"><span>Faturado</span><b>${fmtQ(s.fat)}</b></div><div class="stat"><span>Saldo</span><b${s.saldo > 0 && s.aberto ? '' : ' style="color:var(--muted)"'}>${fmtQ(Math.max(s.saldo, 0))}</b></div></div>
    ${it.baixado ? `<div class="sub">Baixado por ${esc(primeiro(it.baixa_por))}${it.baixa_em ? ' em ' + dm(it.baixa_em.slice(0, 10)) : ''}${it.baixa_motivo ? ': ' + esc(it.baixa_motivo) : ''}${veTudo() ? ` · <button class="link" data-act="desfazbaixa" data-ref="${esc(it.of)}">Desfazer</button>` : ''}</div>` : ''}
    <div class="row" style="align-items:center"><span class="txt"><b>Entrega fracionada?</b></span><span class="chips"><button class="chip" data-act="frac" data-ref="${esc(it.of)}" data-v="1" aria-pressed="${it.fracionado}" ${bloq} style="height:32px">Sim</button><button class="chip" data-act="frac" data-ref="${esc(it.of)}" data-v="0" aria-pressed="${!it.fracionado}" ${bloq} style="height:32px">Não</button></span></div>
    ${it.fracionado ? `<div style="display:flex;flex-direction:column;gap:6px">${s.parc.length ? s.parc.map(pc => `<div class="kv"><span>${dmy(pc.data)} · ${fmtQ(pc.qtd)}</span><span class="tag ${pc.st === 'Entregue' ? 'ok' : pc.st === 'Atrasada' ? 'bad' : pc.st === 'Parcial' ? 'p' : ''}">${pc.st}</span></div>`).join('') : '<span class="sub">Nenhuma data informada ainda.</span>'}
      ${s.parc.length && Math.abs(s.somaParc - s.qtd) > 0.001 ? `<span class="err">As parcelas somam ${fmtQ(s.somaParc)}; o item tem ${fmtQ(s.qtd)}.</span>` : ''}
      ${podeEditar ? `<button class="btn ghost sm" data-act="parcelas" data-ref="${esc(it.of)}" style="align-self:flex-start">${s.parc.length ? 'Alterar datas e quantidades' : 'Informar datas e quantidades'}</button>` : ''}</div>` : ''}
    ${nfs.length ? `<div class="sub"><b>Notas fiscais:</b> ${nfs.map(x => { const nf = S.nfs.find(n => n.chave === x.chave) || {}; return `<button class="link" data-act="nf" data-ref="${esc(x.chave)}">NF ${esc(nf.numero || '?')}</button> (${dm(nf.data)} · ${fmtQ(x.qtd)})`; }).join(', ')}</div>` : ''}
    ${barraBaixa}</div>`;
}
function telaParcelas(of) {
  const it = S.itens.find(i => i.of === of); if (!it) return telaPedidos();
  const linhas = S.form.linhas || (parcelasDe(of).length ? parcelasDe(of).map(p => ({ data: p.data, qtd: p.qtd })) : [{ data: it.entrega || addDias(7), qtd: it.qtd }]);
  S.form.linhas = linhas;
  const soma = linhas.reduce((s, l) => s + (Number(l.qtd) || 0), 0), dif = (Number(it.qtd) || 0) - soma;
  return head(`${voltar()}<div class="hi">Entrega fracionada · O.F. ${esc(of)}</div><h1>${esc(it.produto || 'Item')}</h1><div class="hi">Pedido ${it.pedido} · ${fmtQ(it.qtd)} no total</div>`) +
  `<form class="main" id="fparc"><p class="sub">Informe cada entrega: data e quantidade. A soma precisa fechar com o total do item.</p>
   ${linhas.map((l, i) => `<div class="card"><div class="row"><span class="h2">${i + 1}ª entrega</span>${linhas.length > 1 ? `<button type="button" class="link" data-act="remparc" data-v="${i}">Remover</button>` : ''}</div>
     <div class="two"><div class="field"><label for="pd_${i}">Data</label><input id="pd_${i}" type="date" value="${esc(l.data || '')}" required></div><div class="field"><label for="pq_${i}">Quantidade</label><input id="pq_${i}" inputmode="decimal" value="${esc(l.qtd ?? '')}" required></div></div></div>`).join('')}
   <button type="button" class="btn ghost" data-act="addparc">${svg('plus', 18)} Adicionar entrega</button>
   <p class="${Math.abs(dif) > 0.001 ? 'err' : 'note'}" id="somaparc">${Math.abs(dif) > 0.001 ? `Soma ${fmtQ(soma)} · ${dif > 0 ? 'faltam ' + fmtQ(dif) : 'passou ' + fmtQ(-dif)}` : 'Soma confere com o pedido.'}</p>
   <button class="btn" type="submit">Salvar entregas</button></form>`;
}
function lerParcelas() { const n = (S.form.linhas || []).length, l = []; for (let i = 0; i < n; i++) l.push({ data: val('pd_' + i), qtd: parseFloat(val('pq_' + i).replace(/\./g, '').replace(',', '.')) || 0 }); S.form.linhas = l; return l; }

/* ---------- entregas (suporte e gestor) ---------- */
function telaEntregas() {
  const fv = S.fvend || '', h = hoje(), sem = addDias(7);
  const l = itensAbertos(p => !fv || p.vendedor === fv).map(x => Object.assign(x, { d: x.s.proxData || x.it.entrega || '9999' })).sort((a, b) => a.d < b.d ? -1 : 1);
  const atr = l.filter(x => x.s.atrasado), baixa = l.filter(x => !x.s.aberto && x.s.precisaBaixa), prox7 = l.filter(x => x.s.aberto && !x.s.atrasado && x.d <= sem), depois = l.filter(x => x.s.aberto && !x.s.atrasado && x.d > sem);
  const vends = [...new Set(S.pedidos.map(p => p.vendedor))].sort();
  const linha = x => `<button class="card${x.s.atrasado ? ' over' : ''}" data-act="pedido" data-ref="${x.it.pedido}"><div class="item"><div class="when"><b>${x.d === '9999' ? '–' : dm(x.d)}</b><small>${x.d !== '9999' && x.s.atrasado ? 'há ' + diasEntre(x.d, h) + 'd' : x.d !== '9999' ? semana(x.d) : ''}</small></div>
    <div class="grow"><div class="row"><span class="name">${esc(nomeCli(x.p))}</span>${chipSit(x.s)}</div><div class="txt">${esc(x.it.produto || '')} · saldo ${fmtQ(Math.max(x.s.saldo, 0))} de ${fmtQ(x.s.qtd)}</div>
    <div class="sub">Pedido ${x.it.pedido} · O.F. ${esc(x.it.of)} · ${esc(primeiro(x.p.vendedor))}${x.it.fracionado ? ' · fracionada' : ''}</div></div></div></button>`;
  const bloco = (t, a, cls) => a.length ? `<div class="sec ${cls || ''}">${t} · ${a.length}</div>` + a.map(linha).join('') : '';
  return head(topo(`<div class="hi">Itens com saldo a entregar</div><h1>Entregas</h1><div class="kpis"><div class="kpi${atr.length ? ' bad' : ''}"><strong>${atr.length}</strong><span>atrasadas</span></div><div class="kpi"><strong>${prox7.length}</strong><span>próximos 7 dias</span></div><div class="kpi gold"><strong>${baixa.length}</strong><span>confirmar baixa</span></div></div>`)) +
  `<div class="main">${blocoTrein()}${fernandinho()}${(() => { const pr = prontasExpedir().length, pc = pedidosFluxo().filter(x => x.completo).length; return pr ? `<button class="alert ok" data-act="fluxo" style="text-align:left;font:inherit;color:inherit"><span class="lbl">✅ ${pr} ${pr === 1 ? 'O.F. PRONTA' : 'O.F.s PRONTAS'} PARA EXPEDIR${pc ? ' · ' + pc + (pc === 1 ? ' PEDIDO COMPLETO' : ' PEDIDOS COMPLETOS') : ''}</span><span class="txt">A fábrica fechou a última máquina. Toque para ver e dar baixa.</span></button>` : ''; })()}<button class="card" data-act="fluxo" style="border-left:4px solid var(--petrol)"><div class="row"><span class="name">🏭 Fluxo das O.F.s na fábrica</span><b class="num">abrir</b></div><div class="sub">Cada O.F. máquina por máquina, pedidos completos e o que está rodando agora.</div></button><a class="card" href="expedicao.html" style="display:block;text-decoration:none;color:inherit;border-left:4px solid var(--gold)"><div class="row"><span class="name">📦 Expedição · caixas prontas e sobras</span><b class="num">abrir</b></div><div class="sub">Entradas da expedição, saldo pronto × faturado e etiqueta A4 das sobras.</div></a>${blocoVaral()}<div class="field"><label for="fvend">Vendedor</label><select id="fvend"><option value="">Todos</option>${vends.map(v => `<option value="${esc(v)}"${v === fv ? ' selected' : ''}>${esc(titulo(v))}</option>`).join('')}</select></div>
   ${blocoAvisos()}
   ${bloco('Atrasadas', atr, 'bad')}${bloco('Confirmar baixa', baixa)}${bloco('Próximos 7 dias', prox7)}${bloco('Depois', depois)}
   ${!l.length ? '<div class="empty"><b>Nenhum item com saldo</b><span>Os itens entram com a importação do relatório de pedidos.</span></div>' : ''}
   <button class="btn ghost sm" data-act="ajuda" style="align-self:center">❓ Como funciona o app</button><button class="btn ghost sm" data-act="sair" style="align-self:center">${svg('out', 16)} Sair</button></div>`;
}

/* ---------- programação do PCP (só gestor, teste) ---------- */
const hMin = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h + 'h' + pad(r); };
const dSem = s => semana(s) + ' ' + dm(s);
function progAtual() { const l = S.prog || []; if (!l.length) return []; const v = l.reduce((m, x) => x.versao > m ? x.versao : m, ''); return l.filter(x => x.versao === v); }
function progDias(l) { return [...new Set(l.flatMap(o => Object.keys(o.min_dia || {})))].sort(); }
function progDia(dias) { if (S.pdia && dias.includes(S.pdia)) return S.pdia; const h = hoje(); return dias.find(d => d >= h) || dias[dias.length - 1]; }
const capDia = d => new Date(d + 'T12:00').getDay() === 5 ? 480 : 540;
const avisosOp = o => String(o.avisos || '').split(' · ').filter(a => a && a !== '–');
function tagsOp(o) { return avisosOp(o).map(t => `<span class="tag${t === 'Atrasada' ? ' bad' : t.startsWith('Prioridade') ? ' ok' : t === 'Conferir MP' ? ' p' : ''}">${esc(t)}</span>`).join(''); }
function itemDaOF(of) { return S.itens.find(i => String(i.of) === String(of)); }
const realOp = o => (S.real || []).find(r => r.maquina === o.maquina && r.ofn === o.ofn);
function cartaoOp(o, comMaq) {
  const it = itemDaOF(o.ofn), fimD = o.data_fim !== o.data_ini ? ' (' + dSem(o.data_fim) + ')' : '';
  const det = ['F.T. ' + (o.ft || '–')];
  if (o.larg > 1) det.push('Chapa ' + o.larg + ' x ' + o.comp, 'Onda ' + o.onda, fmtQ(o.q_chapas) + ' chapas'); else det.push('Onda ' + o.onda);
  if (o.faca) det.push('Faca ' + o.faca); det.push('Arranjo ' + o.arranjo); if (o.cliche) det.push('Clichê ' + o.cliche); if (o.cores) det.push(o.cores); det.push(o.minutos + ' min');
  return `<div class="card${avisosOp(o).includes('Atrasada') ? ' over' : ''}"><div class="item"><div class="when"><b>${esc(o.ini)}</b><small>${comMaq ? esc(dm(o.data_ini)) : 'até ' + esc(o.fim)}</small></div>
   <div class="grow"><div class="row"><span class="name">${esc(o.cliente)}</span><b class="num">O.F. ${esc(o.ofn)}</b></div>
   <div class="txt">${esc(o.referencia)} · ${fmtQ(o.qtde)} un.</div>
   ${comMaq ? `<div class="sub"><b>${esc(o.maquina)}</b> · ${esc(o.ini)} até ${esc(o.fim)}${esc(fimD)}</div>` : fimD ? `<div class="sub">Termina em ${esc(dSem(o.data_fim))}</div>` : ''}
   <div class="sub">Entrega ${o.entrega ? dSem(o.entrega) : 'sem data'}${it ? ` · Pedido ${esc(it.pedido)}` : ''}${o.he_min ? ` · <b>${hMin(o.he_min)} de hora extra</b>` : ''}</div>
   <div class="sub">${esc(det.join(' · '))}</div>${realOp(o) ? `<div class="sub"><b>Teste:</b> ${esc(realOp(o).ini)}${realOp(o).fim ? ' até ' + esc(realOp(o).fim) + ' · ' + realOp(o).real_min + ' min de ' + realOp(o).prev + ' previstos' : ' · em aberto'}</div>` : ''}${tagsOp(o) ? `<div class="chips-t">${tagsOp(o)}</div>` : ''}</div></div></div>`;
}
function telaProg() {
  const l = progAtual();
  if (!l.length) return head(topo('<div class="hi">Teste · gestor e suporte</div><h1>Programação</h1>')) + '<div class="main"><div class="empty"><b>Programação ainda não carregada</b><span>Rode o arquivo SQL no Supabase e recarregue a página.</span></div></div>';
  const dias = progDias(l), dia = progDia(dias), qq = norm(S.qprog || '');
  const porOF = {}; l.forEach(o => (porOF[o.ofn] = porOF[o.ofn] || []).push(o));
  const atr = Object.values(porOF).filter(v => v[0].entrega && v.some(o => o.data_fim > o.entrega)).length;
  const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3); const heMaq = {};
  l.filter(o => o.he_min).forEach(o => { const f = o.data_fim === o.data_ini ? toMin(o.fim) : 0, j = heMaq[o.maquina] = heMaq[o.maquina] || { dia: o.data_ini, fim: 1000 }; if (f > j.fim) j.fim = f; });
  const he = Object.values(heMaq).reduce((s, j) => s + j.fim - 1000, 0), maqs = [...new Set(l.slice().sort((a, b) => a.id - b.id).map(o => o.maquina))];
  const topoH = topo(`<div class="hi">${l[0].versao >= '2026-11-16' ? 'Versão de ' + dm(l[0].versao) + ' · tempos reais da fábrica' : 'Teste · versão de ' + dm(l[0].versao) + ' · tempos com 15% a mais'}</div><h1>Programação</h1><div class="kpis"><div class="kpi"><strong>${Object.keys(porOF).length}</strong><span>O.F.s</span></div><div class="kpi${atr ? ' bad' : ''}"><strong>${atr}</strong><span>O.F.s atrasadas</span></div><div class="kpi gold"><strong>${he ? hMin(he) : '0'}</strong><span>hora extra</span></div></div><div class="search"><input id="qprog" type="search" placeholder="O.F., F.T., pedido ou cliente" value="${esc(S.qprog || '')}" aria-label="Buscar na programação"></div>`);
  if (qq) {
    const achou = l.filter(o => { const it = itemDaOF(o.ofn); return String(o.ofn).includes(qq) || String(o.ft).includes(qq) || norm(o.cliente).includes(qq) || norm(o.referencia).includes(qq) || (it && String(it.pedido).includes(qq)); })
      .sort((a, b) => (a.ofn - b.ofn) || (a.data_ini + a.ini > b.data_ini + b.ini ? 1 : -1));
    return head(topoH) + `<div class="main"><div class="sub">${achou.length} ${achou.length === 1 ? 'operação' : 'operações'}</div>${achou.slice(0, 80).map(o => cartaoOp(o, true)).join('')}${!achou.length ? '<div class="empty"><b>Nada encontrado</b><span>Confira o número da O.F., da F.T. ou do pedido.</span></div>' : ''}</div>`;
  }
  const cards = maqs.map(m => { const ops = l.filter(o => o.maquina === m && (o.min_dia || {})[dia]); const min = ops.reduce((s, o) => s + o.min_dia[dia], 0); return { m, ops, min }; }).filter(x => x.ops.length).sort((a, b) => b.min - a.min);
  const cap = capDia(dia);
  return head(topoH) + `<div class="main"><div class="chips">${dias.map(d => `<button class="chip" data-act="pdia" data-v="${d}" aria-pressed="${d === dia}">${dSem(d)}</button>`).join('')}</div>
   ${dia < hoje() ? '<div class="alert"><span class="lbl">DIA QUE JÁ PASSOU</span><span class="txt">Estas linhas ficam só para conferir se foram produzidas.</span></div>' : ''}
   ${Object.values(heMaq).some(j => j.dia === dia) ? `<div class="alert"><span class="lbl">HORA EXTRA · ${dSem(dia)}</span>${Object.entries(heMaq).filter(([, j]) => j.dia === dia).map(([m, j]) => `<span class="txt">${esc(m)}: 16:40 às ${pad(Math.floor(j.fim / 60))}:${pad(j.fim % 60)} (${hMin(j.fim - 1000)})</span>`).join('')}</div>` : ''}
   ${relPaula() ? `<button class="card" data-act="prel"><div class="row"><span class="name">📋 Relatório da Paula</span><b class="num">abrir</b></div><div class="sub">${esc(relPaula().dados.titulo)} · regras, prioridades, o que mudou no PCBOOT e pendências.</div></button>` : ''}
   <button class="card" data-act="fluxo"><div class="row"><span class="name">🏭 Fluxo real das O.F.s</span><b class="num">abrir</b></div><div class="sub">Máquina por máquina, prontas para expedir e pedidos completos.</div></button>
   ${S.papel === 'gestor' ? `<a class="card" href="resultado.html" style="display:block;text-decoration:none;color:inherit"><div class="row"><span class="name">Resultado por nota e por item</span><b class="num">abrir</b></div><div class="sub">Margem prevista na proposta do PCBOOT × realizada na nota fiscal, por NF, F.T. e cliente.</div></a>` : ''}
   ${S.papel === 'gestor' ? `<a class="card" href="tecnico.html" style="display:block;text-decoration:none;color:inherit"><div class="row"><span class="name">Fábrica agora e consulta técnica</span><b class="num">abrir</b></div><div class="sub">Apontamentos do app da fábrica em tempo real, busca por O.F., F.T. e máquina.</div></a>` : ''}
   ${(S.real || []).length ? `<button class="card" data-act="preal"><div class="row"><span class="name">Realizado no teste</span><b class="num">${(S.real || []).length} registros</b></div><div class="sub">Tempos do celular do Rogério, com máquina, O.F. e previsto × real.</div></button>` : ''}
   <div class="sec">Carga por máquina · ${dSem(dia)}</div>
   ${cards.map(c => { const pct = Math.round(c.min / cap * 100), st = c.ops.find(o => avisosOp(o).some(t => t.startsWith('Prioridade'))); return `<button class="card" data-act="pmaq" data-ref="${esc(c.m)}"><div class="row"><span class="name">${esc(c.m)}</span><b class="num">${hMin(c.min)}</b></div><div class="barra" role="img" aria-label="${pct}% das horas do dia"><i class="${pct > 100 ? 'bad' : pct >= 80 ? 'warn' : ''}" style="width:${Math.min(pct, 100)}%"></i></div><div class="sub">${c.ops.length} ${c.ops.length === 1 ? 'operação' : 'operações'} · ${pct}% do turno${st ? ' · tem Stanley prioritária' : ''}</div></button>`; }).join('')}
   <button class="btn ghost sm" data-act="sair" style="align-self:center">${svg('out', 16)} Sair</button></div>`;
}
function relPaula() { const l = S.prel || []; return l.reduce((m, x) => (!m || x.versao > m.versao ? x : m), null); }
function telaPcpRel() {
  const r = relPaula(); if (!r) return head(`${voltar()}<h1>Relatório da Paula</h1>`) + '<div class="main"><div class="empty"><b>Relatório ainda não carregado</b></div></div>';
  const d = r.dados, mq = d.mudancas || {}, nm = Object.values(mq).reduce((s, a) => s + a.length, 0), qq = norm(S.qrel || '');
  const pas = x => `${dSem(x.de)} seq. ${x.seq_de} → ${x.de !== x.para ? '<b>' + dSem(x.para) + '</b>' : dSem(x.para)} seq. <b>${x.seq_para}</b>`;
  const lista = Object.entries(mq).map(([m, a]) => { const f = a.filter(x => !qq || String(x.of).includes(qq) || norm(x.cli).includes(qq) || norm(m).includes(qq)); return f.length ? `<div class="sec">${esc(m)} · ${f.length}</div>` + f.map(x => `<div class="card"><div class="row"><span class="name">${esc(x.cli || '–')}</span><b class="num">O.F. ${esc(x.of)}</b></div><div class="sub">${pas(x)}${x.q ? ' · ' + fmtQ(x.q) + ' un.' : ''}</div></div>`).join('') : ''; }).join('');
  return head(`${voltar()}<div class="hi">${esc(d.feito || '')}</div><h1>${esc(d.titulo)}</h1><div class="kpis"><div class="kpi"><strong>${nm}</strong><span>mudanças no PCBOOT</span></div><div class="kpi${(d.pendencias || []).length ? ' gold' : ''}"><strong>${(d.pendencias || []).length}</strong><span>pendências</span></div><div class="kpi"><strong>${(d.adiadas || []).length}</strong><span>adiadas</span></div></div>`) +
  `<div class="main">
   <div class="sec">Regras usadas</div><div class="card">${(d.regras || []).map(t => `<div class="sub">• ${esc(t)}</div>`).join('')}</div>
   <div class="sec">Prioridades</div>${(d.prioridades || []).map(p => `<div class="card"><div class="row"><span class="name">${esc(p.t)}</span></div><div class="sub">${esc(p.d)}</div></div>`).join('')}
   <div class="sec">Pendências</div>${(d.pendencias || []).map(p => `<div class="card"><div class="row"><span class="name">${esc(p.t)}</span>${p.quem ? `<span class="tag p">${esc(p.quem)}</span>` : ''}</div><div class="sub">${esc(p.d)}</div></div>`).join('')}
   ${(d.adiadas || []).length ? `<div class="sec">Passaram para depois</div>` + d.adiadas.map(a => `<div class="card"><div class="row"><span class="name">${esc(a.cli || '–')}</span><b class="num">O.F. ${esc(a.of)}</b></div><div class="sub">Para ${esc(dSem(a.p))}</div></div>`).join('') : ''}
   ${(d.renumeradas || []).length ? `<div class="sec">Sequência renumerada 1, 2, 3…</div><div class="card">${d.renumeradas.map(x => `<div class="sub">• ${esc(x.m)} · ${esc(dSem(x.d))} · 1 a ${x.n}</div>`).join('')}</div>` : ''}
   <div class="sec">O que mudou no PCBOOT · por máquina</div>
   <div class="search"><input id="qrel" type="search" placeholder="Buscar O.F., cliente ou máquina" value="${esc(S.qrel || '')}" aria-label="Buscar nas mudanças"></div>
   ${lista || '<div class="empty"><b>Nada encontrado</b></div>'}</div>`;
}
function telaProgReal() {
  const todos = S.real || [], dias = [...new Set(todos.map(r => r.data))].sort().reverse(), dia = dias[0] || '';
  const hoje = todos.filter(r => r.data === dia), fim = hoje.filter(r => r.fim);
  const prev = fim.reduce((s, r) => s + (r.prev || 0), 0), real = fim.reduce((s, r) => s + (r.real_min || 0), 0), par = hoje.reduce((s, r) => s + (r.parado || 0), 0), lote = todos.reduce((m, r) => (r.lote > m ? r.lote : m), '');
  const cartao = r => `<div class="card"><div class="row"><span class="name">O.F. ${esc(r.ofn)} · ${esc(r.cliente)}</span><b class="num">${r.fim ? r.real_min + ' / ' + r.prev + ' min' : 'Em aberto'}</b></div><div class="sub">Ajuste ${esc(r.ini)} · produção ${esc(r.prod)}${r.fim ? ' · fim ' + esc(r.fim) : ''}${r.qtde != null ? ' · ' + fmtQ(r.qtde) + ' un.' : ''}${r.parado ? ' · ' + r.parado + ' min parado' : ''}</div>${r.motivos ? `<div class="sub">${esc(r.motivos)}</div>` : ''}</div>`;
  const blocos = dias.map(d => { const l = todos.filter(r => r.data === d).sort((a, b) => (a.maquina + a.ini > b.maquina + b.ini ? 1 : -1)); return [...new Set(l.map(r => r.maquina))].map(m => `<div class="sec">${esc(dm(d))} · ${esc(m)}</div>` + l.filter(r => r.maquina === m).map(cartao).join('')).join(''); }).join('');
  return head(`${voltar()}<div class="hi">Teste · dados recebidos em ${esc(dm(lote.slice(0, 10)))} às ${esc(lote.slice(11))}</div><h1>Realizado no teste</h1><div class="kpis"><div class="kpi"><strong>${fim.length}/${hoje.length}</strong><span>finalizadas em ${esc(dm(dia))}</span></div><div class="kpi"><strong>${prev}×${real}</strong><span>previsto × real (min)</span></div><div class="kpi gold"><strong>${par}</strong><span>min parados</span></div></div>`) +
  `<div class="main"><div class="alert"><span class="txt">Só o que foi registrado no celular de teste, atualizado quando os registros são enviados. Ajudam no estudo de tempos, não medem a operação inteira.</span></div>${blocos}</div>`;
}
function telaProgMaq(m) {
  const ops = progAtual().filter(o => o.maquina === m).sort((a, b) => a.ordem - b.ordem);
  const tot = ops.reduce((s, o) => s + o.minutos, 0); let dia = null;
  return head(`${voltar()}<div class="hi">${ops.length} operações · ${hMin(tot)} no total</div><h1>${esc(m)}</h1>`) +
  `<div class="main">${ops.map(o => { const t = o.data_ini !== dia ? `<div class="sec">${dSem(o.data_ini)}${o.data_ini < hoje() ? ' · conferir' : ''}</div>` : ''; dia = o.data_ini; return t + cartaoOp(o, false); }).join('')}</div>`;
}

/* ---------- fluxo real das O.F.s na fábrica (gestor e suporte) ---------- */
const GEMEA_FX = { 'RISCADOR 2200': 'RISCADOR 1 2600', 'JATO 1200': 'CV(JATO 1)2100' };
let FX = null;
const dhm = s => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? '' : pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' às ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
async function atualizaApont() {
  try { S.apont = await todos('apontamentos'); S.apontEm = new Date(); FX = null; S._keep = true; render(); } catch (e) { console.error(e); }
}
/* rota de cada O.F.: máquinas da programação (versão mais nova em que a O.F. aparece), na ordem programada;
   situação de cada máquina vem dos apontamentos do app da fábrica (fim registrado = feita) */
function fluxo() {
  if (FX) return FX;
  const A = {}; (S.apont || []).forEach(a => { A[a.chave] = a; });
  const ult = {}, verG = (S.prog || []).reduce((m, o) => o.versao > m ? o.versao : m, '');
  (S.prog || []).forEach(o => { const k = String(o.ofn); if (!ult[k] || o.versao > ult[k]) ult[k] = o.versao; });
  const R = {}, ordemMaq = [];
  (S.prog || []).slice().sort((a, b) => (a.id || 0) - (b.id || 0)).forEach(o => {
    const k = String(o.ofn), m = GEMEA_FX[o.maquina] || o.maquina;
    if (o.versao === verG && !ordemMaq.includes(m)) ordemMaq.push(m);
    if (o.versao !== ult[k]) return;
    const r = R[k] = R[k] || { of: k, ops: [], o, ver: o.versao };
    if (!r.ops.some(x => x.m === m)) r.ops.push({ m, d: (o.data_ini || '') + ' ' + (o.ini || ''), o });
  });
  Object.values(R).forEach(r => {
    r.ops.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
    r.ops.forEach(x => { const a = A[x.m + '|' + x.o.ofn]; x.a = a; x.st = !a ? 'fila' : (a.fim || a.ja_feita) ? 'feita' : 'rodando'; });
    const last = r.ops[r.ops.length - 1];
    r.pronta = last.st === 'feita'; r.ultima = last.m;
    r.feitas = r.ops.filter(x => x.st === 'feita').length;
    r.atual = r.ops.find(x => x.st === 'rodando') || r.ops.find(x => x.st !== 'feita') || null;
    r.produzido = last.a && last.a.qtd != null ? Number(last.a.qtd) : null;
    r.prontaEm = r.pronta && last.a ? last.a.fim : null;
    r.it = itemDaOF(r.of); r.s = r.it ? situacao(r.it) : null;
    r.vivo = r.it ? r.s.aberto : r.ver === verG;
  });
  FX = { R, ordemMaq };
  return FX;
}
const fxDe = of => fluxo().R[String(of)] || null;
function prontasExpedir() { return Object.values(fluxo().R).filter(r => r.pronta && r.it && r.s.aberto); }
/* pedido completo: todo item ainda em aberto do pedido já passou pela última máquina */
function pedidosFluxo() {
  const nums = [...new Set(Object.values(fluxo().R).filter(r => r.it && r.s.aberto).map(r => r.it.pedido))];
  return nums.map(n => {
    const its = itensDe(n).filter(i => situacao(i).aberto), rs = its.map(i => ({ it: i, r: fxDe(i.of) }));
    return { n, p: pedidoDe(n) || {}, rs, completo: rs.length > 0 && rs.every(x => x.r && x.r.pronta), prontas: rs.filter(x => x.r && x.r.pronta).length };
  }).filter(x => x.rs.length);
}
function rotaChips(r) {
  return `<div class="chips-t">${r.ops.map(x => `<span class="tag${x.st === 'feita' ? ' ok' : x.st === 'rodando' ? ' p' : ''}">${x.st === 'feita' ? '✓ ' : x.st === 'rodando' ? '▶ ' : ''}${esc(x.m)}</span>`).join('')}</div>`;
}
function linhaFx(r) {
  if (!r) return '<div class="sub">Sem programação no PCP para esta O.F.</div>';
  if (r.pronta) return `<div class="sub"><b style="color:var(--ok)">✅ Pronta para expedir</b> · fechou na ${esc(r.ultima)}${r.prontaEm ? ' em ' + dhm(r.prontaEm) : ''}${r.produzido != null ? ' · ' + fmtQ(r.produzido) + ' un. produzidas' : ''}</div>`;
  if (!r.feitas && (!r.atual || r.atual.st !== 'rodando')) return `<div class="sub">Aguardando produção · 1ª máquina: ${esc(r.ops[0].m)}</div>`;
  return `<div class="sub">🏭 Em produção · ${r.feitas} de ${r.ops.length} máquinas · ${r.atual.st === 'rodando' ? 'rodando agora na ' : 'próxima: '}${esc(r.atual.m)}</div>`;
}
function cardFx(r, comBaixa) {
  const it = r.it, s = r.s, p = it ? pedidoDe(it.pedido) || {} : {};
  const nome = it ? nomeCli(p) : r.o.cliente, prod = it ? it.produto : r.o.referencia;
  let bx = '';
  if (comBaixa && it && s.aberto) bx = S.confBaixa === it.of
    ? `<div class="field"><label for="bx_${esc(it.of)}">Justificativa da baixa (obrigatória)</label><input id="bx_${esc(it.of)}" placeholder="Ex.: produção encerrada, sobra vai para o estoque"></div><div class="confirm"><button class="btn sm" data-act="baixar" data-obrig="1" data-ref="${esc(it.of)}">Confirmar baixa</button><button class="btn ghost sm" data-act="cancbaixa">Cancelar</button></div>`
    : `<div class="confirm">${it ? `<button class="btn ghost sm" data-act="pedido" data-ref="${it.pedido}">Ver pedido</button>` : ''}<button class="btn sm" data-act="pedebaixa" data-ref="${esc(it.of)}">Dar baixa na O.F.</button></div>`;
  return `<div class="card${r.pronta ? '' : s && s.atrasado ? ' over' : ''}"${r.pronta ? ' style="border-left:4px solid var(--ok)"' : ''}><div class="row"><span class="name">${esc(nome || '')}</span><b class="num">O.F. ${esc(r.of)}</b></div>
   <div class="txt">${esc(prod || '')}${it ? ' · Pedido ' + esc(it.pedido) : ''}${it && it.entrega ? ' · entrega ' + dm(it.entrega) : ''}</div>
   ${rotaChips(r)}${linhaFx(r)}
   ${it ? `<div class="stats"><div class="stat"><span>Pedida</span><b>${fmtQ(s.qtd)}</b></div><div class="stat"><span>Produzida</span><b>${r.produzido != null ? fmtQ(r.produzido) : '–'}</b></div><div class="stat"><span>Faturada</span><b>${fmtQ(s.fat)}</b></div></div>` : ''}${bx}</div>`;
}
function telaFluxo() {
  const F = fluxo(), qq = norm(S.qfx || ''), vis = S.fxv || 'prontas';
  const casa = r => !qq || String(r.of).includes(qq) || (r.it && String(r.it.pedido).includes(qq)) || norm(r.it ? nomeCli(pedidoDe(r.it.pedido) || {}) : r.o.cliente).includes(qq) || norm(r.it ? r.it.produto : r.o.referencia).includes(qq);
  const prontas = prontasExpedir(), peds = pedidosFluxo(), comp = peds.filter(x => x.completo);
  const vivos = Object.values(F.R).filter(r => r.vivo), rod = vivos.reduce((s, r) => s + r.ops.filter(x => x.st === 'rodando').length, 0);
  const atual = S.apontEm ? 'atualizado às ' + pad(S.apontEm.getHours()) + ':' + pad(S.apontEm.getMinutes()) : 'carregando…';
  const topoH = `${voltar()}<div class="hi">Apontamentos do app da fábrica · ${atual}</div><h1>Fluxo das O.F.s</h1><div class="kpis"><div class="kpi gold"><strong>${prontas.length}</strong><span>prontas p/ expedir</span></div><div class="kpi"><strong>${comp.length}</strong><span>pedidos completos</span></div><div class="kpi"><strong>${rod}</strong><span>rodando agora</span></div></div><div class="search"><input id="qfx" type="search" placeholder="O.F., pedido, cliente ou produto" value="${esc(S.qfx || '')}" aria-label="Buscar no fluxo"></div>`;
  const chips = `<div class="chips">${[['prontas', 'Prontas p/ expedir'], ['pedidos', 'Por pedido'], ['maquinas', 'Por máquina']].map(([k, t]) => `<button class="chip" data-act="fxv" data-v="${k}" aria-pressed="${vis === k}">${t}</button>`).join('')}<button class="chip" data-act="fxatual">↻ Atualizar</button></div>`;
  let corpo = '';
  if (!(S.prog || []).length) corpo = '<div class="empty"><b>Programação do PCP não carregada</b><span>O fluxo usa a programação e os apontamentos da fábrica.</span></div>';
  else if (vis === 'prontas') {
    const l = prontas.filter(casa).sort((a, b) => (b.prontaEm || '') > (a.prontaEm || '') ? 1 : -1);
    const cps = comp.filter(x => x.rs.some(y => y.r && casa(y.r)));
    corpo = (cps.length ? `<div class="sec">Pedidos completos · ${cps.length}</div>` + cps.map(x => `<button class="card" data-act="pedido" data-ref="${x.n}" style="border-left:4px solid var(--ok)"><div class="row"><span class="name">${esc(nomeCli(x.p))}</span><span class="tag ok">PEDIDO COMPLETO</span></div><div class="sub">Pedido ${x.n} · ${x.rs.length} ${x.rs.length === 1 ? 'O.F.' : 'O.F.s'} prontas: ${x.rs.map(y => esc(y.it.of)).join(', ')} · ${esc(primeiro(x.p.vendedor || ''))}</div></button>`).join('') : '')
      + `<div class="sec">O.F.s prontas · ${l.length}</div>` + (l.length ? l.map(r => cardFx(r, true)).join('') : '<div class="empty"><b>Nenhuma O.F. pronta agora</b><span>Assim que a fábrica fechar a última máquina de uma O.F., ela aparece aqui.</span></div>');
  } else if (vis === 'pedidos') {
    const l = peds.filter(x => x.rs.some(y => y.r && casa(y.r)) || (qq && String(x.n).includes(qq))).sort((a, b) => (b.completo - a.completo) || (b.prontas / b.rs.length - a.prontas / a.rs.length) || a.n - b.n);
    corpo = l.slice(0, 120).map(x => `<div class="card"${x.completo ? ' style="border-left:4px solid var(--ok)"' : ''}><div class="row"><span class="name">${esc(nomeCli(x.p))}</span>${x.completo ? '<span class="tag ok">PEDIDO COMPLETO</span>' : `<span class="tag">${x.prontas} de ${x.rs.length} prontas</span>`}</div>
      <div class="sub">Pedido ${x.n} · ${esc(primeiro(x.p.vendedor || ''))}</div>
      ${x.rs.map(y => `<div style="border-top:1px solid var(--line);padding-top:6px;margin-top:4px"><div class="txt"><b>O.F. ${esc(y.it.of)}</b> · ${esc(y.it.produto || '')} · ${fmtQ(y.it.qtd)} un.</div>${y.r ? rotaChips(y.r) : ''}${linhaFx(y.r)}</div>`).join('')}
      <div class="confirm"><button class="btn ghost sm" data-act="pedido" data-ref="${x.n}">Ver pedido</button></div></div>`).join('') || '<div class="empty"><b>Nada encontrado</b></div>';
  } else {
    const h = hoje();
    corpo = F.ordemMaq.map(m => {
      const ops = vivos.filter(casa).map(r => ({ r, x: r.ops.find(y => y.m === m) })).filter(z => z.x);
      const rodando = ops.filter(z => z.x.st === 'rodando');
      const chegou = ops.filter(z => z.x.st === 'fila' && z.r.ops.slice(0, z.r.ops.indexOf(z.x)).every(y => y.st === 'feita')).sort((a, b) => a.x.d < b.x.d ? -1 : 1);
      const feitasHoje = ops.filter(z => z.x.st === 'feita' && z.x.a && z.x.a.fim && iso(new Date(z.x.a.fim)) === h);
      if (!rodando.length && !chegou.length && !feitasHoje.length) return '';
      const lin = (z, t) => `<div class="sub">${t} <b>O.F. ${esc(z.r.of)}</b> · ${esc(z.r.it ? nomeCli(pedidoDe(z.r.it.pedido) || {}) : z.r.o.cliente)} · ${esc(z.r.it ? z.r.it.produto : z.r.o.referencia)}${z.x.a && z.x.st === 'rodando' ? ' · desde ' + dhm(z.x.a.ini) : ''}${z.x.st === 'feita' && z.x.a.qtd != null ? ' · ' + fmtQ(z.x.a.qtd) + ' un.' : ''}${z.r.ops[z.r.ops.length - 1] === z.x ? ' · <b>última máquina</b>' : ''}</div>`;
      return `<div class="card"><div class="row"><span class="name">${esc(m)}</span><b class="num">${rodando.length ? '▶ rodando' : 'parada'}</b></div>
        ${rodando.map(z => lin(z, '▶ Agora:')).join('')}
        ${chegou.length ? `<div class="sub" style="margin-top:4px"><b>Na fila (já chegou da máquina anterior): ${chegou.length}</b></div>` + chegou.slice(0, 6).map(z => lin(z, '•')).join('') + (chegou.length > 6 ? `<div class="sub">e mais ${chegou.length - 6}</div>` : '') : ''}
        ${feitasHoje.length ? `<div class="sub" style="margin-top:4px"><b>Feitas hoje: ${feitasHoje.length}</b></div>` + feitasHoje.map(z => lin(z, '✓')).join('') : ''}</div>`;
    }).join('') || '<div class="empty"><b>Nenhuma máquina com movimento</b></div>';
  }
  return head(topoH) + `<div class="main">${chips}${corpo}</div>`;
}

/* ---------- notas fiscais ---------- */
function telaNFs() {
  const q = norm(S.qnf || ''), dq = dig(S.qnf || '');
  let l = S.nfs.slice();
  if (q) l = l.filter(n => norm(n.cliente).includes(q) || String(n.numero).includes(q) || (dq.length >= 8 && dig(n.cnpj).startsWith(dq.slice(0, 8))));
  l.sort((a, b) => (b.data + b.numero) > (a.data + a.numero) ? 1 : -1);
  const pend = S.nfItens.filter(x => !x.of).length;
  return head(topo(`<div class="hi">Faturamento</div><h1>Notas fiscais</h1><div class="search"><input id="qnf" type="search" placeholder="Cliente, nº da NF ou CNPJ" value="${esc(S.qnf || '')}" aria-label="Filtrar notas"></div>`)) +
  `<div class="main">${veTudo() ? `<div class="card"><div class="h2">Lançar notas</div><span class="sub">Importe os arquivos XML das NF-e (pode escolher vários de uma vez) ou lance uma nota à mão.</span>
     <div class="field"><label for="xmls">Arquivos XML</label><input id="xmls" type="file" accept=".xml,text/xml" multiple></div>
     <div class="confirm"><button class="btn sm" data-act="importxml">Importar XML</button><button class="btn ghost sm" data-act="nfmanual">Lançar NF à mão</button></div><div id="progxml" class="sub" role="status"></div></div>` : ''}
   ${pend ? `<div class="alert"><span class="lbl">ITENS SEM O.F. · ${pend}</span><span class="txt">Abra a nota e ligue cada item ao pedido certo.</span></div>` : ''}
   <div class="sub">${l.length} notas</div>
   ${l.slice(0, 200).map(n => { const its = S.nfItens.filter(x => x.chave === n.chave), sem = its.filter(x => !x.of).length;
     return `<button class="card" data-act="nf" data-ref="${esc(n.chave)}"><div class="row"><span class="name">NF ${esc(n.numero)} · ${esc(n.cliente || '')}</span><b class="num">${n.valor ? brl(n.valor) : ''}</b></div><div class="sub">${dmy(n.data)} · ${its.length} ${its.length === 1 ? 'item' : 'itens'}${sem ? ' · <b style="color:var(--bad)">' + sem + ' sem O.F.</b>' : ''} · ${n.origem === 'manual' ? 'lançada à mão' : 'XML'}</div></button>`; }).join('')}
   ${!l.length ? '<div class="empty"><b>Nenhuma nota ainda</b><span>' + (veTudo() ? 'Importe os XML das notas emitidas.' : 'As notas aparecem quando o suporte lança o faturamento.') + '</span></div>' : ''}</div>`;
}
function telaNF(chave) {
  const n = S.nfs.find(x => x.chave === chave); if (!n) return telaNFs();
  const its = S.nfItens.filter(x => x.chave === chave).sort((a, b) => (a.item || 0) - (b.item || 0));
  const raiz = dig(n.cnpj).slice(0, 8);
  const candidatos = S.itens.filter(i => { const p = pedidoDe(i.pedido) || {}; const c = S.clientes.find(x => x.codigo === p.cliente_codigo); return raiz.length === 8 && c && dig(c.cnpj).slice(0, 8) === raiz; });
  const lista = (candidatos.length ? candidatos : S.itens).filter(i => situacao(i).aberto || situacao(i).precisaBaixa);
  return head(`${voltar()}<div class="hi">${dmy(n.data)} · ${n.origem === 'manual' ? 'lançada à mão' : 'importada do XML'}</div><h1>NF ${esc(n.numero)}${n.serie ? '-' + esc(n.serie) : ''}</h1><div class="hi">${esc(n.cliente || '')}${n.cnpj ? ' · ' + esc(n.cnpj) : ''}</div>`) +
  `<div class="main"><div class="card"><div class="kv"><span>Valor da nota</span><span>${n.valor ? brlFull(n.valor) : '–'}</span></div>${n.chave.length === 44 ? `<div class="kv"><span>Chave</span><span class="num" style="font-size:12px">${esc(n.chave)}</span></div>` : ''}</div>
   ${its.map(x => `<div class="card${x.of ? '' : ' over'}"><div class="row"><span class="name">${esc(x.produto || 'Item ' + x.item)}</span><b class="num">${fmtQ(x.qtd)} ${esc(x.unidade || '')}</b></div>
     ${x.of ? `<div class="sub">Pedido ${esc(x.pedido || '')} · O.F. ${esc(x.of)}${x.valor ? ' · ' + brlFull(x.valor) : ''}</div>${x.pedido ? `<button class="link" data-act="pedido" data-ref="${esc(x.pedido)}">Ver pedido</button>` : ''}`
       : veTudo() ? `<div class="field"><label for="lig_${esc(x.id)}">Ligar ao item do pedido</label><select id="lig_${esc(x.id)}"><option value="">Escolha a O.F.</option>${lista.map(i => `<option value="${esc(i.of)}">Ped. ${i.pedido} · O.F. ${esc(i.of)} · ${esc((i.produto || '').slice(0, 28))} · saldo ${fmtQ(Math.max(situacao(i).saldo, 0))}</option>`).join('')}</select></div><button class="btn sm" data-act="ligar" data-ref="${esc(x.id)}" style="align-self:flex-start">Ligar</button>` : '<div class="sub">Item ainda não ligado a um pedido.</div>'}</div>`).join('')}
   ${veTudo() ? (S.confNF === chave ? `<div class="alert bad"><span class="lbl">EXCLUIR ESTA NOTA?</span><span class="txt">Os saldos dos itens voltam a ficar em aberto.</span><div class="confirm"><button class="btn sm" data-act="excnf" data-ref="${esc(chave)}">Excluir</button><button class="btn ghost sm" data-act="cancexc">Cancelar</button></div></div>` : `<button class="btn ghost sm" data-act="pedeexc" data-ref="${esc(chave)}" style="align-self:center">Excluir nota</button>`) : ''}</div>`;
}
function telaNFManual() {
  const f = S.form, p = f.pedido ? pedidoDe(f.pedido) : null, its = p ? itensDe(p.numero) : [];
  return head(`${voltar()}<div class="hi">Quando não houver o XML</div><h1>Lançar NF à mão</h1>`) +
  `<form class="main" id="fnfman"><div class="two"><div class="field"><label for="nm_num">Nº da NF</label><input id="nm_num" inputmode="numeric" required value="${esc(f.num || '')}"></div><div class="field"><label for="nm_data">Data</label><input id="nm_data" type="date" required value="${esc(f.data || hoje())}"></div></div>
   <div class="field"><label for="nm_ped">Nº do pedido</label><input id="nm_ped" inputmode="numeric" value="${esc(f.pedido || '')}" placeholder="Ex.: 19161"></div>
   ${f.pedido && !p ? '<p class="err">Pedido não encontrado.</p>' : ''}
   ${p ? `<div class="sub">${esc(nomeCli(p))} · ${esc(titulo(p.vendedor))}</div>` + its.map((i, k) => { const s = situacao(i); return `<div class="card"><span class="name">${esc(i.produto)}</span><span class="sub">O.F. ${esc(i.of)} · saldo ${fmtQ(Math.max(s.saldo, 0))} de ${fmtQ(s.qtd)}</span><div class="field"><label for="nm_q_${k}">Quantidade faturada</label><input id="nm_q_${k}" inputmode="decimal" data-of="${esc(i.of)}" placeholder="0"></div></div>`; }).join('') : ''}
   <button class="btn" type="submit"${p && its.length ? '' : ' disabled'}>Salvar nota</button></form>`;
}

/* leitura de XML de NF-e (layout 4.00) */
function lerXML(txt) {
  const doc = new DOMParser().parseFromString(txt, 'application/xml');
  const t = (el, tag) => { const x = el && el.getElementsByTagName(tag)[0]; return x ? x.textContent.trim() : ''; };
  const inf = doc.getElementsByTagName('infNFe')[0]; if (!inf) throw new Error('não é uma NF-e');
  const chave = (t(doc, 'chNFe') || (inf.getAttribute('Id') || '').replace(/^NFe/, '')).replace(/\D/g, '');
  const ide = inf.getElementsByTagName('ide')[0], dest = inf.getElementsByTagName('dest')[0];
  if (t(ide, 'tpNF') === '0') throw new Error('nota de entrada');
  const infCpl = t(inf, 'infCpl');
  const itens = [...inf.getElementsByTagName('det')].map(d => {
    const pr = d.getElementsByTagName('prod')[0], ad = t(d, 'infAdProd'), xped = t(pr, 'xPed');
    return { item: Number(d.getAttribute('nItem')) || null, produto: t(pr, 'xProd'), qtd: parseFloat(t(pr, 'qCom')) || 0, unidade: t(pr, 'uCom'), valor: parseFloat(t(pr, 'vProd')) || null, xped, ad, cprod: t(pr, 'cProd') };
  });
  return { chave, numero: t(ide, 'nNF'), serie: t(ide, 'serie'), data: (t(ide, 'dhEmi') || t(ide, 'dEmi')).slice(0, 10), cnpj: t(dest, 'CNPJ') || t(dest, 'CPF'), cliente: t(dest, 'xNome'), valor: parseFloat(t(inf, 'vNF')) || null, infCpl, itens };
}
/* descobre o pedido e a O.F. de cada item da nota */
function ligarItem(x, nf) {
  const ofs = new Set(S.itens.map(i => i.of)), peds = new Set(S.pedidos.map(p => p.numero));
  const textos = [x.ad, x.xped, nf.infCpl].join(' ');
  let of = null, pedido = null;
  const mOF = textos.match(/O\.?\s*F\.?\s*(?:N[ºo°.]*)?\s*[:\-]?\s*(\d{4,7})/i); if (mOF && ofs.has(mOF[1])) of = mOF[1];
  if (!of && ofs.has(dig(x.xped))) of = dig(x.xped);
  const mP = textos.match(/PED(?:IDO)?\.?\s*(?:N[ºo°.]*)?\s*[:\-]?\s*(\d{4,7})/i);
  if (mP && peds.has(Number(mP[1]))) pedido = Number(mP[1]);
  if (!pedido && peds.has(Number(dig(x.xped)))) pedido = Number(dig(x.xped));
  if (of) pedido = (S.itens.find(i => i.of === of) || {}).pedido || pedido;
  if (!of) {
    const raiz = dig(nf.cnpj).slice(0, 8);
    let cand = S.itens.filter(i => (pedido ? i.pedido === pedido : (() => { const p = pedidoDe(i.pedido) || {}; const c = S.clientes.find(y => y.codigo === p.cliente_codigo); return c && raiz.length === 8 && dig(c.cnpj).slice(0, 8) === raiz; })()) && situacao(i).aberto);
    const nx = norm(x.produto), porNome = cand.filter(i => norm(i.produto) && (norm(i.produto) === nx || nx.includes(norm(i.produto)) || norm(i.produto).includes(nx)));
    if (porNome.length === 1) { of = porNome[0].of; pedido = porNome[0].pedido; }          // mesmo produto do mesmo cliente
    else if (pedido && cand.length === 1) { of = cand[0].of; }                           // pedido informado na nota e só um item aberto
  }
  return { of, pedido };
}
async function importarXML(files) {
  const st = t => { const el = document.getElementById('progxml'); if (el) el.textContent = t; };
  let ok = 0, rep = 0, erro = [], semOF = 0;
  for (const f of files) {
    try {
      const nf = lerXML(await f.text());
      if (S.nfs.some(n => n.chave === nf.chave)) { rep++; continue; }
      st(`Lendo NF ${nf.numero}…`);
      const cab = { chave: nf.chave, numero: nf.numero, serie: nf.serie, data: nf.data, cnpj: nf.cnpj, cliente: nf.cliente, valor: nf.valor, origem: 'xml', por: S.eu };
      const r1 = await sb.from('nfs').insert(cab).select().single(); if (r1.error) throw r1.error;
      const linhas = nf.itens.map(x => { const l = ligarItem(x, nf); if (!l.of) semOF++; return { chave: nf.chave, item: x.item, pedido: l.pedido, of: l.of, produto: x.produto, qtd: x.qtd, unidade: x.unidade, valor: x.valor }; });
      const r2 = await sb.from('nf_itens').insert(linhas).select(); if (r2.error) throw r2.error;
      S.nfs.push(r1.data); S.nfItens = S.nfItens.concat(r2.data); ok++;
    } catch (e) { console.error(e); erro.push(f.name); }
  }
  S._keep = true; render();
  toast(`${ok} nota(s) importada(s)${rep ? ', ' + rep + ' já existia(m)' : ''}${erro.length ? ', ' + erro.length + ' com erro' : ''}${semOF ? '. ' + semOF + ' item(ns) sem O.F.: ligue na nota.' : '.'}`);
}

/* ---------- ficha do cliente: variação e notas ---------- */
function blocoClientePedidos(c) {
  const v = variacaoDe(c.codigo), raiz = dig(c.cnpj).slice(0, 8);
  const peds = S.pedidos.filter(p => p.cliente_codigo === String(c.codigo)).sort((a, b) => b.numero - a.numero);
  const nfs = raiz.length === 8 ? S.nfs.filter(n => dig(n.cnpj).slice(0, 8) === raiz).sort((a, b) => b.data > a.data ? 1 : -1) : [];
  return `<div class="card"><div class="h2">Variação de quantidade</div>
    <div class="row" style="align-items:center"><span class="txt">Aceita variação?</span><span class="chips"><button class="chip" data-act="var" data-ref="${esc(c.codigo)}" data-v="1" aria-pressed="${v.aceita}" style="height:32px">Sim</button><button class="chip" data-act="var" data-ref="${esc(c.codigo)}" data-v="0" aria-pressed="${!v.aceita}" style="height:32px">Não</button></span></div>
    ${v.aceita ? `<div class="row" style="align-items:center"><label class="txt" for="vpct">Tolerância (%)</label><input id="vpct" data-ref="${esc(c.codigo)}" inputmode="decimal" value="${fmtQ(v.pct)}" style="width:80px;height:38px;border-radius:10px;border:1px solid var(--line);background:var(--input);padding:0 10px"></div>` : '<span class="sub">O pedido só fecha com a quantidade exata.</span>'}
    ${v.padrao ? '<span class="sub">Ainda não confirmado com o cliente (padrão ±10%).</span>' : ''}</div>
   <div class="card"><div class="h2">Pedidos · ${peds.length}</div>${peds.length ? peds.slice(0, 8).map(p => { const its = itensDe(p.numero).map(situacao); const ab = its.some(s => s.aberto); return `<button class="kv link" data-act="pedido" data-ref="${p.numero}" style="width:100%"><span>Pedido ${p.numero} · ${dm(p.data)}</span><span>${brl(p.valor)}${its.length ? (ab ? ' · com saldo' : ' · atendido') : ''}</span></button>`; }).join('') : '<span class="sub">Nenhum pedido no período importado.</span>'}</div>
   <div class="card"><div class="h2">Notas fiscais · ${nfs.length}</div>${nfs.length ? nfs.slice(0, 8).map(n => `<button class="kv link" data-act="nf" data-ref="${esc(n.chave)}" style="width:100%"><span>NF ${esc(n.numero)} · ${dm(n.data)}</span><span>${n.valor ? brl(n.valor) : ''}</span></button>`).join('') : '<span class="sub">Nenhuma nota lançada para este CNPJ.</span>'}</div>`;
}

/* ---------------- render ---------------- */
function render() {
  const y = window.scrollY, v = S.view;
  let html, trG = false;
  if (S.tela === 'login' || S.tela === 'primeiro') { html = telaLogin(); $nav.innerHTML = ''; }
  else if (S.tela === 'semacesso') { html = telaSemAcesso(); $nav.innerHTML = ''; }
  else if (!S.carregado) { html = head(topo('<h1>Carregando sua carteira…</h1>')) + '<div class="main"><div class="empty"><b>Um instante</b></div></div>'; }
  else {
    const trp = trPendente(); trG = !!(trp && trp.bloqueia && !(v && v.t === 'trein'));
    if (trG) html = telaTreinGate(trp);
    else if (v && v.t === 'trein') html = telaTrein(v);
    else if (v && v.t === 'ficha') html = telaFicha(v.tipo, v.ref);
    else if (v && v.t === 'contato') html = telaContato(v.tipo, v.ref);
    else if (v && v.t === 'corrigir') html = telaCorrigir(v.ref);
    else if (v && v.t === 'nova') html = telaNovaProsp();
    else if (v && v.t === 'acessos') html = telaAcessos();
    else if (v && v.t === 'importar') html = telaImportar();
    else if (v && v.t === 'correcoes') html = telaCorrecoes();
    else if (v && v.t === 'pedido') html = telaPedido(v.ref);
    else if (v && v.t === 'parcelas') html = telaParcelas(v.ref);
    else if (v && v.t === 'nf') html = telaNF(v.ref);
    else if (v && v.t === 'nfmanual') html = telaNFManual();
    else if (v && v.t === 'ajuda') html = telaAjuda();
    else if (v && v.t === 'pmaq') html = telaProgMaq(v.ref);
    else if (v && v.t === 'preal') html = telaProgReal();
    else if (v && v.t === 'prel') html = telaPcpRel();
    else if (v && v.t === 'fluxo') html = telaFluxo();
    else if (v && v.t === 'cobranca') html = telaCobranca(v.vend);
    else if (v && v.t === 'termo') html = telaTermometro(v.vend);
    else if (v && v.t === 'varal') html = telaVaral();
    else html = ({ pend: telaPend, cart: telaCarteira, busca: telaBusca, ped: telaPedidos, num: gestor() ? telaEquipe : telaNumeros, entregas: telaEntregas, nfs: telaNFs, prog: veTudo() ? telaProg : telaPend })[S.tab]();
    const abas = suporte() ? [['entregas', 'truck', 'Entregas'], ['ped', 'box', 'Pedidos'], ['nfs', 'doc', 'Notas fiscais'], ['prog', 'cog', 'PCP']]
      : [['pend', 'cal', 'Pendências'], ['cart', 'users', 'Carteira'], ['busca', 'search', 'Buscar'], ['ped', 'box', 'Pedidos'], ['num', 'chart', gestor() ? 'Equipe' : 'Números']].concat(gestor() ? [['prog', 'cog', 'PCP']] : []);
    $nav.style.gridTemplateColumns = `repeat(${abas.length},minmax(0,1fr))`;
    $nav.innerHTML = trG || (v && v.t === 'trein') ? '' : abas.map(([k, i, t]) => `<button data-act="tab" data-v="${k}"${!v && S.tab === k ? ' aria-current="page"' : ''}>${svg(i)}${t}</button>`).join('');
  }
  const ae = document.activeElement, foco = ae && ae.id, sel = foco && ae.selectionStart;
  $app.innerHTML = html + (S.carregado && !v && !trG && S.tab === 'pend' && S.tela === 'app' ? `<button class="fab" data-act="novaprosp" aria-label="Nova prospecção">${svg('plus', 24)}</button>` : '') + (S.toast ? `<div class="toast" role="status">${esc(S.toast)}</div>` : '');
  if (foco) { const el = document.getElementById(foco); if (el) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) {} } }
  if (S._keep) window.scrollTo(0, y); S._keep = false;
  if (v && v.t === 'trein') trLigar();
}
function ir(view, troca) { if (view && S.view && !troca) S.hist.push(S.view); if (!view) S.hist = []; S.view = view; S.form = {}; S.chk = null; S.confBaixa = null; S.confNF = null; window.scrollTo(0, 0); render(); }
function voltarTela() { S.view = S.hist.pop() || null; S.form = {}; S.chk = null; S.confBaixa = null; S.confNF = null; window.scrollTo(0, 0); render(); }
function toast(t) { S.toast = t; S._keep = true; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.toast = null; S._keep = true; render(); }, 2800); }
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
function lerForm(ids) { ids.forEach(i => { const e = document.getElementById(i); if (e) S.form[i.replace(/^[pc]_/, '')] = e.value; }); }
const CAMPOS_CONT = ['falou', 'etapa', 'obs', 'prox', 'hora', 'acao', 'ped', 'valor'];
const CAMPOS_PROSP = ['p_nome', 'p_cnpj', 'p_contato', 'p_tel', 'p_uf', 'p_cidade', 'p_email', 'p_origem', 'p_etapa', 'p_prox', 'p_hora', 'p_acao', 'p_obs'];

/* ---------------- eventos ---------------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  if (a === 'tab') { S.tab = v; S.view = null; S.hist = []; window.scrollTo(0, 0); render(); }
  else if (a === 'irtab') { S.tab = v; S.view = null; S.hist = []; window.scrollTo(0, 0); render(); }
  else if (a === 'fped') { S.fped = v; S._keep = true; render(); }
  else if (a === 'afper') { [S.afDe, S.afAte] = periodo(v); S._keep = true; render(); }
  else if (a === 'pdia') { S.pdia = v; S._keep = true; render(); }
  else if (a === 'pmaq') ir({ t: 'pmaq', ref: b.dataset.ref });
  else if (a === 'preal') ir({ t: 'preal' });
  else if (a === 'prel') ir({ t: 'prel' });
  else if (a === 'fluxo') { ir({ t: 'fluxo' }); atualizaApont(); }
  else if (a === 'fxv') { S.fxv = v; S.confBaixa = null; S._keep = true; render(); }
  else if (a === 'fxatual') { toast('Atualizando…'); await atualizaApont(); }
  else if (a === 'pedido') ir({ t: 'pedido', ref: b.dataset.ref });
  else if (a === 'fichacli') ir({ t: 'ficha', tipo: 'C', ref: b.dataset.ref, resp: v });
  else if (a === 'nf') ir({ t: 'nf', ref: b.dataset.ref });
  else if (a === 'nfmanual') ir({ t: 'nfmanual' });
  else if (a === 'parcelas') ir({ t: 'parcelas', ref: b.dataset.ref });
  else if (a === 'addparc') { lerParcelas(); S.form.linhas.push({ data: '', qtd: '' }); S._keep = true; render(); }
  else if (a === 'remparc') { lerParcelas(); S.form.linhas.splice(+v, 1); S._keep = true; render(); }
  else if (a === 'pedebaixa') { S.confBaixa = b.dataset.ref; S._keep = true; render(); }
  else if (a === 'cancbaixa') { S.confBaixa = null; S._keep = true; render(); }
  else if (a === 'pedeexc') { S.confNF = b.dataset.ref; S._keep = true; render(); }
  else if (a === 'cancexc') { S.confNF = null; S._keep = true; render(); }
  else if (['frac', 'baixar', 'desfazbaixa', 'ligar', 'excnf', 'var', 'importxml'].includes(a)) { await acaoPedidos(a, b); }
  else if (a === 'avisook') { await resolverAviso(b.dataset.ref); }
  else if (a === 'varal') await abrirVaral();
  else if (a.startsWith('varal')) await acaoVaral(a, b);
  else if (a === 'cobranca') { S.fcob = 'atras'; S.qcob = ''; ir({ t: 'cobranca', vend: v || S.eu }); }
  else if (a === 'fcob') { S.fcob = v; S._keep = true; render(); }
  else if (a === 'termo') ir({ t: 'termo', vend: v || S.eu });
  else if (['trver', 'trir', 'trlimpa', 'tradiar', 'trassina', 'trcsv'].includes(a)) await acaoTrein(a, b);
  else if (a === 'cobnova') { const t = val('cob_t'), su = val('cob_s'); if (!t || !su || t === su) { toast('Escolha quem está de férias e quem cobre.'); return; }
    const { data, error } = await sb.from('cobertura').insert({ titular: t, substituto: su, ate: val('cob_ate') || null }).select().single(); if (error) { toast('Não foi possível salvar: ' + error.message); return; }
    (S.cob = S.cob || []).push(data); COB = null; S._keep = true; render(); toast('Cobertura salva. Peça para ' + titulo(su) + ' sair e entrar no app para ver a carteira.'); }
  else if (a === 'cobfim') { const { error } = await sb.from('cobertura').update({ ate: diasDe(hoje(), -1) }).eq('id', b.dataset.ref); if (error) { toast('Não foi possível encerrar: ' + error.message); return; }
    const x = (S.cob || []).find(y => y.id === b.dataset.ref); if (x) x.ate = diasDe(hoje(), -1); COB = null; S._keep = true; render(); toast('Cobertura encerrada.'); }
  else if (a === 'fernok') { try { localStorage.setItem('fern-' + hoje() + '-' + S.tab, '1'); } catch (e) { } S._keep = true; render(); }
  else if (a === 'ajuda') ir({ t: 'ajuda' });
  else if (a === 'filtro') { S.filtro = v; S._keep = true; render(); }
  else if (a === 'ordem') { S.ordem = v; S._keep = true; render(); }
  else if (a === 'abrir') ir({ t: 'ficha', tipo: b.dataset.tipo, ref: b.dataset.ref, resp: b.dataset.resp });
  else if (a === 'voltar') voltarTela();
  else if (a === 'registrar') ir({ t: 'contato', tipo: b.dataset.tipo, ref: b.dataset.ref, resp: b.dataset.resp });
  else if (a === 'corrigir') ir({ t: 'corrigir', ref: b.dataset.ref, tipo: 'C' });
  else if (a === 'acessos' || a === 'importar' || a === 'correcoes') ir({ t: a });
  else if (a === 'novaprosp') {
    const q = S.busca && S.busca.livre ? S.busca.q : ''; ir({ t: 'nova' });
    if (q) { S.form = /^[\d.\/\s-]+$/.test(q) ? { cnpj: q } : { nome: q.toUpperCase() }; S.chk = S.busca; render(); }
  }
  else if (a === 'canal') { lerForm(CAMPOS_CONT); S.form.canal = v; S._keep = true; render(); }
  else if (a === 'atalho') { lerForm(CAMPOS_CONT); S.form.prox = addDias(+v); S._keep = true; render(); }
  else if (a === 'semdata') { lerForm(CAMPOS_CONT); S.form.prox = ''; S._keep = true; render(); }
  else if (a === 'primeiro' || a === 'login') { S.form.email = val('l_email'); S.tela = a; S.msg = ''; render(); }
  else if (a === 'sair') { await sb.auth.signOut(); Object.assign(S, { tela: 'login', carregado: false, eu: null, papel: null, view: null, tab: 'pend', msg: '' }); render(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'qcart') { S.q = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qped') { S.qped = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qnf') { S.qnf = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qprog') { S.qprog = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qcob') { S.qcob = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qrel') { S.qrel = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qfx') { S.qfx = e.target.value; S._keep = true; render(); }
  if (e.target.id === 'qvaral') { S.qvaral = e.target.value; S._keep = true; render(); }
});
document.addEventListener('toggle', e => { const t = e.target; if (t && t.classList && t.classList.contains('eqd')) { S.eqAberto = S.eqAberto || {}; S.eqAberto[t.dataset.k] = t.open; } }, true);
document.addEventListener('change', async e => {
  if (e.target.id === 'fvend') { S.fvend = e.target.value; S._keep = true; render(); return; }
  if (e.target.id === 'dper') { S.dper = e.target.value; if (S.dper === 'livre' && !S.dde) { const p0 = dashPeriodo('mes'); S.dde = p0.de; S.date = hoje(); } S._keep = true; render(); return; }
  if (e.target.id === 'dvend') { S.dvend = e.target.value; S._keep = true; render(); return; }
  if (e.target.id === 'dde' || e.target.id === 'date') { S.dde = val('dde'); S.date = val('date'); S._keep = true; render(); return; }
  if (e.target.id === 'afde' || e.target.id === 'afate') { S.afDe = val('afde'); S.afAte = val('afate'); S._keep = true; render(); return; }
  if (e.target.id === 'nm_ped') { S.form.num = val('nm_num'); S.form.data = val('nm_data'); S.form.pedido = val('nm_ped'); S._keep = true; render(); return; }
  if (e.target.id === 'vpct') { await acaoPedidos('vpct', e.target); return; }
  if (e.target.id === 'p_nome' || e.target.id === 'p_cnpj') {
    lerForm(CAMPOS_PROSP);
    const q = dig(S.form.cnpj).length >= 8 ? S.form.cnpj : S.form.nome;
    S.chk = q ? await buscar(q) : null; S._keep = true; render();
  }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const id = e.target.id, btn = e.target.querySelector('[type=submit]');
  if (id === 'fbusca') { const q = val('qbusca'); S.busca = { q }; S.buscando = true; render(); S.busca = await buscar(q); S.buscando = false; render(); return; }
  if (btn) btn.disabled = true;
  try {
    if (id === 'flogin') {
      const email = val('l_email').toLowerCase(), senha = document.getElementById('l_senha').value;
      S.form.email = email;
      const r = S.tela === 'primeiro' ? await sb.auth.signUp({ email, password: senha }) : await sb.auth.signInWithPassword({ email, password: senha });
      if (r.error) {
        const m = r.error.message || '';
        S.msg = /Invalid login/i.test(m) ? 'E-mail ou senha incorretos. No primeiro acesso, use "Criar senha".' : /registered|exists/i.test(m) ? 'Este e-mail já tem senha. Use "Já tenho senha".' : /Password/i.test(m) ? 'A senha precisa ter pelo menos 8 caracteres.' : /confirm/i.test(m) ? 'Falta confirmar o e-mail. Avise o Cristiano.' : 'Não foi possível entrar: ' + m;
        render(); return;
      }
      if (!r.data.session) { S.msg = 'Senha criada. Falta confirmar o e-mail: avise o Cristiano.'; S.tela = 'login'; render(); return; }
      await entrar(); return;
    }
    if (id === 'fcont') {
      const v = S.view, prox = val('prox');
      const doc = { tipo: v.tipo, vendedor: S.eu, data: hoje(), canal: S.form.canal || null, falou: val('falou') || null, etapa: val('etapa'), obs: val('obs') || null, prox: prox || null, hora: val('hora') || null, acao: val('acao') || null,
        pedido: val('ped') || null, valor: parseFloat(val('valor').replace(/\./g, '').replace(',', '.')) || null, origem: 'app' };
      if (v.tipo === 'C') doc.cliente_codigo = String(v.ref); else { doc.prospeccao_id = v.ref; doc.vendedor = (S.prosp.find(x => x.id === v.ref) || {}).vendedor || S.eu; }
      const { data, error } = await sb.from('contatos').insert(doc).select().single(); if (error) throw error;
      S.contatos.push(data); COB = null;
      if (v.tipo === 'P') {
        const up = { etapa: doc.etapa, ult: doc.data, prox: doc.prox, hora: doc.hora, acao: doc.acao };
        const r2 = await sb.from('prospeccoes').update(up).eq('id', v.ref); if (r2.error) throw r2.error;
        Object.assign(S.prosp.find(x => x.id === v.ref), up);
      }
      voltarTela(); toast(prox ? 'Contato salvo. Volta nas Pendências em ' + dm(prox) + '.' : 'Contato salvo.');
    } else if (id === 'fcorr') {
      const c = cliente(S.view.ref), novos = { contato: val('c_contato'), telefone: val('c_telefone'), cidade: val('c_cidade'), cnpj: val('c_cnpj') }, ins = [];
      Object.keys(novos).forEach(k => { if (novos[k] !== String(c[k] || '')) ins.push({ cliente_codigo: c.codigo, vendedor: S.eu, campo: k, antes: String(c[k] || ''), depois: novos[k] }); });
      if (ins.length) { const { data, error } = await sb.from('correcoes').insert(ins).select(); if (error) throw error; S.corr = S.corr.concat(data); }
      voltarTela(); toast(ins.length ? 'Correção enviada para a gestão.' : 'Nada mudou.');
    } else if (id === 'fprosp') {
      const nome = val('p_nome'); if (!nome) { toast('Preencha o nome da empresa.'); if (btn) btn.disabled = false; return; }
      const doc = { vendedor: S.eu, nome, cnpj: val('p_cnpj') || null, contato: val('p_contato') || null, tel: val('p_tel') || null, uf: val('p_uf').toUpperCase() || null, cidade: val('p_cidade').toUpperCase() || null, email: val('p_email') || null,
        origem: val('p_origem'), etapa: val('p_etapa'), criado: hoje(), ult: hoje(), prox: val('p_prox') || null, hora: val('p_hora') || null, acao: val('p_acao') || null, obs: val('p_obs') || null };
      const { data, error } = await sb.from('prospeccoes').insert(doc).select().single(); if (error) throw error;
      S.prosp.push(data); ir({ t: 'ficha', tipo: 'P', ref: data.id }, true); toast('Prospecção salva no seu nome.');
    } else if (id === 'fparc') {
      const it = S.itens.find(i => i.of === S.view.ref), l = lerParcelas().filter(x => x.data && x.qtd > 0);
      const soma = l.reduce((s, x) => s + x.qtd, 0);
      if (!l.length) { toast('Informe pelo menos uma entrega.'); if (btn) btn.disabled = false; return; }
      if (Math.abs(soma - (Number(it.qtd) || 0)) > 0.001) { toast('A soma (' + fmtQ(soma) + ') precisa fechar com ' + fmtQ(it.qtd) + '.'); S._keep = true; render(); return; }
      const r1 = await sb.from('parcelas').delete().eq('of', it.of); if (r1.error) throw r1.error;
      const { data, error } = await sb.from('parcelas').insert(l.map(x => ({ of: it.of, data: x.data, qtd: x.qtd, por: S.eu }))).select(); if (error) throw error;
      S.parcelas = S.parcelas.filter(p => p.of !== it.of).concat(data);
      if (!it.fracionado) { const r2 = await sb.from('pedido_itens').update({ fracionado: true }).eq('of', it.of); if (r2.error) throw r2.error; it.fracionado = true; }
      voltarTela(); toast('Entregas salvas: ' + l.length + ' datas.');
    } else if (id === 'fnfman') {
      const p = pedidoDe(val('nm_ped')), num = val('nm_num'), data = val('nm_data');
      const linhas = [...document.querySelectorAll('[id^=nm_q_]')].map((el, k) => ({ of: el.dataset.of, qtd: parseFloat(el.value.replace(/\./g, '').replace(',', '.')) || 0, k })).filter(x => x.qtd > 0);
      if (!p || !num || !linhas.length) { toast('Preencha o nº da NF, o pedido e ao menos uma quantidade.'); if (btn) btn.disabled = false; return; }
      const c = S.clientes.find(x => x.codigo === p.cliente_codigo) || {};
      const chave = 'manual-' + num;
      if (S.nfs.some(n => n.chave === chave)) { toast('A NF ' + num + ' já foi lançada.'); if (btn) btn.disabled = false; return; }
      const r1 = await sb.from('nfs').insert({ chave, numero: num, data, cnpj: c.cnpj || null, cliente: c.nome || p.cliente, origem: 'manual', por: S.eu }).select().single(); if (r1.error) throw r1.error;
      const r2 = await sb.from('nf_itens').insert(linhas.map((x, i) => { const it = S.itens.find(y => y.of === x.of) || {}; return { chave, item: i + 1, pedido: p.numero, of: x.of, produto: it.produto, qtd: x.qtd }; })).select(); if (r2.error) throw r2.error;
      S.nfs.push(r1.data); S.nfItens = S.nfItens.concat(r2.data);
      ir({ t: 'nf', ref: chave }, true); toast('NF ' + num + ' lançada. Saldos atualizados.');
    } else if (id === 'facessos') {
      const ups = [];
      S.vendedores.slice().sort((a, b) => a.nome < b.nome ? -1 : 1).forEach((v, i) => {
        const em = (val('ac_' + i) || '').toLowerCase() || null, at = document.getElementById('at_' + i).checked;
        if (em !== (v.email || null) || at !== v.ativo) ups.push({ nome: v.nome, email: em, ativo: at, papel: v.papel });
      });
      for (const u of ups) { const { error } = await sb.from('vendedores').update({ email: u.email, ativo: u.ativo }).eq('nome', u.nome); if (error) throw error; }
      S.vendedores = await todos('vendedores'); ir(null); toast(ups.length ? 'Acessos salvos.' : 'Nada mudou.');
    } else if (id === 'fimport') {
      await importar(document.getElementById('arq').files[0], document.getElementById('remover').checked);
    }
  } catch (err) {
    if (btn) btn.disabled = false;
    console.error(err);
    toast(/duplicate|unique/i.test(err.message || '') ? 'Esse e-mail já está em outra pessoa.' : 'Não salvou. Confira a internet e tente de novo.');
  }
});

/* ---------------- ações de pedidos, saldos e notas ---------------- */
async function acaoPedidos(a, b) {
  try {
    if (a === 'frac') {
      const it = S.itens.find(i => i.of === b.dataset.ref), sim = b.dataset.v === '1';
      if (it.fracionado === sim) return;
      const { error } = await sb.from('pedido_itens').update({ fracionado: sim }).eq('of', it.of); if (error) throw error;
      it.fracionado = sim;
      if (sim && !parcelasDe(it.of).length) { ir({ t: 'parcelas', ref: it.of }); return; }
      S._keep = true; render();
    } else if (a === 'baixar' || a === 'desfazbaixa') {
      const it = S.itens.find(i => i.of === b.dataset.ref), sim = a === 'baixar';
      const motivo = sim ? (val('bx_' + it.of) || null) : null;
      if (sim && b.dataset.obrig && !motivo) { toast('Escreva a justificativa da baixa.'); return; }
      const { data, error } = await sb.from('pedido_itens').update({ baixado: sim, baixa_motivo: motivo }).eq('of', it.of).select().single(); if (error) throw error;
      Object.assign(it, data); FX = null; S.confBaixa = null; S._keep = true; render(); toast(sim ? 'Saldo baixado. Item atendido.' : 'Baixa desfeita.');
    } else if (a === 'ligar') {
      const x = S.nfItens.find(y => y.id === b.dataset.ref), of = val('lig_' + x.id);
      if (!of) { toast('Escolha a O.F.'); return; }
      const ped = (S.itens.find(i => i.of === of) || {}).pedido;
      const { data, error } = await sb.from('nf_itens').update({ of, pedido: ped }).eq('id', x.id).select().single(); if (error) throw error;
      Object.assign(x, data); S._keep = true; render(); toast('Item ligado à O.F. ' + of + '.');
    } else if (a === 'excnf') {
      const k = b.dataset.ref, { error } = await sb.from('nfs').delete().eq('chave', k); if (error) throw error;
      S.nfs = S.nfs.filter(n => n.chave !== k); S.nfItens = S.nfItens.filter(x => x.chave !== k); voltarTela(); toast('Nota excluída.');
    } else if (a === 'importxml') {
      const fs = document.getElementById('xmls').files; if (!fs.length) { toast('Escolha os arquivos XML.'); return; }
      await importarXML([...fs]);
    } else if (a === 'var' || a === 'vpct') {
      const cod = b.dataset.ref, atual = variacaoDe(cod);
      const reg = { codigo: String(cod), aceita: a === 'var' ? b.dataset.v === '1' : atual.aceita, pct: a === 'vpct' ? (parseFloat(String(b.value).replace(',', '.')) || 0) : atual.pct, por: S.eu, em: new Date().toISOString() };
      const { data, error } = await sb.from('cliente_variacao').upsert(reg, { onConflict: 'codigo' }).select().single(); if (error) throw error;
      S.variacao = S.variacao.filter(x => x.codigo !== reg.codigo).concat(data); S._keep = true; render(); toast('Variação salva.');
    }
  } catch (err) { console.error(err); toast(/suporte/i.test(err.message || '') ? 'Só o suporte pode dar baixa.' : 'Não salvou. Confira a internet e tente de novo.'); }
}

/* ---------------- importação (só gestor) ---------------- */
async function importar(arq, remover) {
  const st = t => { const el = document.getElementById('progresso'); if (el) el.textContent = t; };
  const d = JSON.parse(await arq.text());
  const lotes = async (tab, linhas, opc) => { for (let i = 0; i < linhas.length; i += 500) { st(`${tab}: ${Math.min(i + 500, linhas.length)} de ${linhas.length}`); const { error } = await sb.from(tab).upsert(linhas.slice(i, i + 500), opc); if (error) throw error; } };
  const existentes = new Set((await todos('vendedores')).map(v => v.nome));
  const novosV = (d.vendedores || []).filter(v => !existentes.has(v.nome));
  if (novosV.length) await lotes('vendedores', novosV, { onConflict: 'nome', ignoreDuplicates: true });
  await lotes('clientes', d.clientes || [], { onConflict: 'id' });
  await lotes('pedidos', d.pedidos || [], { onConflict: 'numero' });
  await lotes('pedido_itens', d.pedido_itens || [], { onConflict: 'of' });
  await lotes('prospeccoes', d.prospeccoes || [], { onConflict: 'id', ignoreDuplicates: true });
  await lotes('contatos', d.contatos || [], { onConflict: 'id', ignoreDuplicates: true });
  if (remover && d.clientes && d.clientes.length > 100) {
    const ids = new Set(d.clientes.map(c => c.id)), sair = (await todos('clientes')).filter(c => !ids.has(c.id)).map(c => c.id);
    for (let i = 0; i < sair.length; i += 200) { const { error } = await sb.from('clientes').delete().in('id', sair.slice(i, i + 200)); if (error) throw error; }
  }
  st('Recarregando…'); await carregar(); ir(null); toast('Dados importados: ' + (d.clientes || []).length + ' clientes, ' + (d.pedidos || []).length + ' pedidos e ' + (d.pedido_itens || []).length + ' itens.');
}

/* ---------------- início ---------------- */
async function entrar() {
  const { data, error } = await sb.rpc('meu_perfil');
  if (error || !data || !data.length) { S.tela = 'semacesso'; render(); return; }
  S.eu = data[0].nome; S.papel = data[0].papel;
  if (S.papel === 'fabrica') { location.replace('fabrica.html'); return; }
  if (S.papel === 'financeiro') { location.replace('resultado.html'); return; }
  if (S.papel === 'tecnico') { location.replace('tecnico.html'); return; }
  if (S.papel === 'expedicao') { location.replace('expedicao.html'); return; }
  S.tela = 'app'; S.carregado = false; if (S.papel === 'suporte') S.tab = 'entregas'; render();
  try { await carregar(); } catch (e) { console.error(e); S.tela = 'app'; toast('Não foi possível carregar. Recarregue a página.'); }
  render();
}
(async function () {
  if (!window.supabase || !CFG.supabaseUrl || /COLE_AQUI/.test(CFG.supabaseUrl)) {
    $app.innerHTML = '<div class="head"><div class="brand"><b>FERMANI</b></div><h1>App em configuração</h1></div><div class="main"><div class="empty"><b>Falta ligar o banco de dados</b><span>O Cristiano está terminando a instalação.</span></div></div>';
    return;
  }
  sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
  window.__crmSb = sb; // cliente único: o Fernandinho e o Vigia usam este mesmo login (evita derrubar a sessão)
  const { data } = await sb.auth.getSession();
  if (data && data.session) await entrar(); else { S.tela = 'login'; render(); }
  document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && S.tela === 'app' && S.carregado && !S.view) { try { await carregar(); S._keep = true; render(); } catch (e) {} } });
})();
})();
