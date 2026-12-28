import { JANELA } from "./tentativas.ts";

const escapar = (texto: string) => texto.replace(/[&<>"]/g, (letra) => `&#${letra.charCodeAt(0)};`);

const ESTILO = `
:root{color-scheme:dark;--fundo:#070a10;--superficie:#0d1319;--linha:#364452;--texto:#f5f7fa;--texto-2:#b8c2cf;--verde:#67f5c5;--lilas:#c68aff;--erro:#ff8f8f}
*{box-sizing:border-box;margin:0}
body{min-height:100dvh;display:grid;place-items:center;padding:24px 16px;background:radial-gradient(60rem 30rem at 50% -10rem,rgb(103 245 197/.12),transparent),var(--fundo);color:var(--texto);font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{width:100%;max-width:400px}
.marca{display:flex;align-items:center;gap:14px;margin-bottom:28px}
.marca svg{width:48px;height:44px;flex:none}
.marca strong{display:block;font-size:26px;line-height:28px;letter-spacing:-.02em}
.marca span{color:var(--texto-2);font-size:14px}
form{display:grid;gap:18px;padding:28px 24px;border:1px solid var(--linha);border-radius:12px;background:var(--superficie)}
h1{font-size:24px;line-height:30px;letter-spacing:-.02em}
label{display:grid;gap:6px;font-size:14px;font-weight:600}
input{width:100%;height:46px;padding:0 14px;border:1px solid var(--linha);border-radius:8px;background:var(--fundo);color:var(--texto);font-family:inherit;font-size:16px;font-weight:400}
input:hover{border-color:#4d5d70}
button{height:46px;border:0;border-radius:8px;background:var(--verde);color:#07130f;font:inherit;font-weight:700;cursor:pointer;transition:filter .18s}
button:hover{filter:brightness(1.08)}
button:disabled{opacity:.6;cursor:default}
:focus-visible{outline:2px solid var(--lilas);outline-offset:2px}
[role=alert]{color:var(--erro);font-size:15px}
[role=alert]:empty{display:none}
@media(prefers-reduced-motion:reduce){button{transition:none}}`;

const SCRIPT = `
const f=document.forms[0],a=document.querySelector('[role=alert]'),b=f.querySelector('button');
f.addEventListener('submit',async e=>{
  e.preventDefault();b.disabled=true;b.textContent='Entrando…';a.textContent='';
  let espera=0;
  try{
    const r=await fetch(f.action,{method:'POST',body:new URLSearchParams(new FormData(f)),headers:{accept:'application/json'}});
    if(r.ok){const{destino}=await r.json();location.replace(destino+location.hash);if(destino===location.pathname+location.search)location.reload();return}
    if(r.status===429){espera=Number(r.headers.get('retry-after'))||${JANELA};a.textContent='Muitas tentativas. Espere '+Math.ceil(espera/60)+' min e tente de novo.'}
    else if(r.status===401){a.textContent='E-mail ou senha não conferem.';f.senha.select()}
    else a.textContent='O login está fora do ar. Tente mais tarde.';
  }catch{a.textContent='Sem conexão. Confira a internet e tente de novo.'}
  b.textContent='Entrar';setTimeout(()=>{b.disabled=false},Math.min(espera,30)*1000);
});`;

/** A tela inteira vai em uma resposta só: sem sessão, nenhum outro arquivo do site é necessário. */
export function paginaDeLogin({ destino, aviso = "", status = 401 }: { destino: string; aviso?: string; status?: number }): Response {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Entrar | CODEX</title>
<link rel="icon" href="/icon.svg">
<style>${ESTILO}</style>
</head>
<body>
<main>
<div class="marca">
<svg viewBox="0 0 48 44" aria-hidden="true"><g fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path stroke="#67f5c5" d="M16 3h-2a6 6 0 0 0-6 6v7a6 6 0 0 1-5 6 6 6 0 0 1 5 6v7a6 6 0 0 0 6 6h2"/><path stroke="#c68aff" d="M32 3h2a6 6 0 0 1 6 6v7a6 6 0 0 0 5 6 6 6 0 0 0-5 6v7a6 6 0 0 1-6 6h-2"/></g><path d="M24 19l3 3-3 3-3-3z" fill="#f5f7fa"/></svg>
<div><strong>CODEX</strong><span>Atlas da Programação</span></div>
</div>
<form method="post" action="/entrar">
<h1>Entrar na biblioteca</h1>
<label>E-mail<input name="email" type="email" autocomplete="username" required autofocus></label>
<label>Senha<input name="senha" type="password" autocomplete="current-password" required></label>
<input type="hidden" name="destino" value="${escapar(destino)}">
<p role="alert">${escapar(aviso)}</p>
<button>Entrar</button>
</form>
</main>
<script>${SCRIPT}</script>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy":
        "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      "x-content-type-options": "nosniff",
    },
  });
}
