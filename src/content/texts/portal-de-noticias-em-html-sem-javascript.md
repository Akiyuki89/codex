> [!definicao]
>
> **Melhoria progressiva** é construir de baixo para cima: primeiro o que funciona em qualquer navegador, depois o que deixa melhor. O contrário é começar pelo enfeite e torcer.

> [!analogia] A escada rolante
>
> Quando a escada rolante quebra, ela vira **escada**. Você sobe do mesmo jeito, só que andando. O elevador quebrado vira uma caixa fechada. Faça páginas que, quando algo falha, continuem sendo escada.

```animacao
escada-rolante-html
```

## Quem fica sem JavaScript?

Pouca gente desliga de propósito. Quase todo mundo fica sem ele **às vezes**: o túnel do metrô cortou o arquivo no meio, um bloqueador barrou, uma extensão deu erro, o celular antigo ainda está lendo o script. Nesses segundos, a página é só o HTML.

| Tarefa | Quem faz | Se o script faltar |
| --- | --- | --- |
| Navegar | `<a>` | Funciona |
| Buscar | `<form action="/busca">` | Funciona |
| Comentar | `<form method="post">` | Funciona |
| Compartilhar | `popover` | Funciona |
| Contar letras | `melhorias.js` | O contador não aparece |

## As melhorias

```js publico/melhorias.js
// Nada aqui é necessário. Sem este arquivo, a página faz tudo o que promete.

const campo = document.getElementById('mensagem')
if (campo) {
  const contador = document.createElement('output')
  contador.htmlFor = 'mensagem'
  const contar = () => (contador.textContent = `Restam ${campo.maxLength - campo.value.length} letras`)
  campo.addEventListener('input', contar)
  campo.after(contador)
  contar()
}

const botao = document.querySelector('[popovertarget="compartilhar"]')
if (botao && navigator.share) {
  botao.removeAttribute('popovertarget') // no celular, a janela do próprio aparelho é melhor
  botao.addEventListener('click', () => navigator.share({ title: document.title, url: location.href }).catch(() => {}))
}
```

Repare em como cada uma entra:

- **O contador é criado pelo script.** Se ele estivesse no HTML, quem não tem JavaScript veria um “Restam 500 letras” que nunca muda. O que só o script sabe fazer, só o script deve mostrar.
- **`<output>`** anuncia a mudança ao leitor de tela com calma, sem interromper.
- **Pergunta antes de usar.** `navigator.share` só existe em alguns aparelhos. Onde não existe, fica a janela de HTML.

`type="module"` faz o navegador baixar o script sem parar a leitura da página e executá-lo no fim.

## O servidor

```js src/servidor.js
import { createHash } from 'node:crypto'
import { createReadStream, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { basename, extname, join } from 'node:path'
import { pipeline } from 'node:stream'
import { gzipSync } from 'node:zlib'
import { comentariosEmArquivo } from './infra/comentarios-em-arquivo.js'
import { abrirMoldes } from './moldes.js'
import { criarPortal } from './portal.js'

const raiz = join(import.meta.dirname, '..')
const TIPOS = { '.js': 'text/javascript', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg' }

/** O único arquivo que conhece todas as peças. */
export function montar({ arquivoDeComentarios, site = 'http://localhost:3000', extras = {} }) {
  const estilo = readFileSync(join(raiz, 'publico/estilo.css'), 'utf8')
  const marca = createHash('sha256').update(estilo).digest('base64')
  const politica = `default-src 'self'; style-src 'sha256-${marca}'; form-action 'self'; frame-ancestors 'none'`
  const portal = criarPortal({
    noticias: JSON.parse(readFileSync(join(raiz, 'conteudo/noticias.json'), 'utf8')),
    comentarios: comentariosEmArquivo(arquivoDeComentarios),
    moldes: abrirMoldes(join(raiz, 'moldes')),
    estilo,
    site,
  })

  function pagina(res, html, status = 200) {
    const corpo = gzipSync(html ?? '<!doctype html><html lang="pt-BR"><title>Não achamos</title><h1>Página não encontrada</h1><a href="/">Voltar à capa</a>')
    res.writeHead(html ? status : 404, {
      'content-type': 'text/html; charset=utf-8',
      'content-encoding': 'gzip',
      'content-security-policy': politica,
      'cache-control': status === 200 ? 'public, max-age=30' : 'no-store',
    })
    res.end(corpo)
  }

  function arquivo(res, pasta, caminho) {
    const leitura = createReadStream(join(raiz, pasta, basename(caminho)))
    leitura.on('error', () => res.writeHead(404).end())
    leitura.on('open', () => {
      res.writeHead(200, { 'content-type': TIPOS[extname(caminho)] ?? 'text/plain', 'cache-control': 'public, max-age=86400' })
      pipeline(leitura, res, () => {})
    })
  }

  async function campos(req) {
    let corpo = ''
    for await (const pedaco of req) if ((corpo += pedaco).length > 10_000) throw new Error('grande demais')
    return Object.fromEntries(new URLSearchParams(corpo))
  }

  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    const [, secao, slug, acao] = url.pathname.split('/')
    try {
      const extra = extras[url.pathname] // a medição pendura aqui a versão ingênua
      if (extra) return res.writeHead(200, { 'content-type': extra.tipo }).end(extra.corpo)
      if (req.method === 'POST' && secao === 'noticia' && acao === 'comentarios') {
        if (portal.noticia(slug) === null) return pagina(res, null)
        const comErros = portal.comentar(slug, await campos(req))
        if (comErros) return pagina(res, comErros, 422)
        return res.writeHead(303, { location: `/noticia/${slug}#titulo-comentarios` }).end() // recarregar não envia de novo
      }
      if (url.pathname === '/') return pagina(res, portal.capa())
      if (secao === 'busca') return pagina(res, portal.busca(url.searchParams.get('q') ?? ''))
      if (secao === 'noticia' && !acao) return pagina(res, portal.noticia(slug))
      if (secao === 'publico' || secao === 'fotos') return arquivo(res, secao, slug ?? '')
      pagina(res, null)
    } catch {
      res.writeHead(400).end()
    }
  })
}

if (import.meta.main) {
  const porta = Number(process.env.PORT ?? 3000)
  montar({ arquivoDeComentarios: 'comentarios.jsonl' }).listen(porta, () => console.log(`Portal em http://localhost:${porta}`))
}
```

`montar` é o lugar que junta conteúdo, moldes, estilo e comentários. O resto traduz endereço em página.

## Uma ordem para o navegador

O cabeçalho `Content-Security-Policy` é a segunda barreira contra código estranho:

| Trecho | O que manda |
| --- | --- |
| `default-src 'self'` | Só carregue o que vier deste site |
| `style-src 'sha256-…'` | O único estilo dentro da página é o que tem **esta** impressão digital |
| `form-action 'self'` | Formulário só envia para cá |
| `frame-ancestors 'none'` | Ninguém pode pôr esta página dentro de outra |

Como não há `'unsafe-inline'`, um `onerror="…"` que escapasse do molde não seria executado.

## A aparência

```css publico/estilo.css
:root { color-scheme: light dark; --letra: light-dark(#1c2230, #e8ebf2); --fundo: light-dark(#fff, #14171f); --apagada: light-dark(#4d5566, #aab2c3); --cor: light-dark(#1d4ed8, #9dbbff); --erro: light-dark(#a11212, #ffb0a8); }
* { box-sizing: border-box; }
body { margin: 0 auto; padding: 0 1rem; max-width: 64rem; font: 1.0625rem/1.6 system-ui, sans-serif; color: var(--letra); background: var(--fundo); }
a { color: var(--cor); }
:focus-visible { outline: 3px solid var(--cor); outline-offset: 3px; }
main:focus { outline: none; }
h1, h2, h3 { line-height: 1.2; text-wrap: balance; }
img { display: block; width: 100%; height: auto; border-radius: .5rem; background: light-dark(#e4e8f0, #262b38); }
input, textarea, button { font: inherit; color: inherit; background: var(--fundo); padding: .6rem .8rem; border: 1px solid var(--apagada); border-radius: .4rem; }
button { min-height: 2.75rem; cursor: pointer; font-weight: 600; }
label { display: block; font-weight: 600; }

.pular { position: absolute; left: 1rem; top: -4rem; padding: .75rem 1rem; background: var(--fundo); z-index: 1; }
.pular:focus { top: .5rem; }
.topo { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; align-items: end; padding-block: 1rem; border-bottom: 1px solid var(--apagada); }
.topo ul { display: flex; flex-wrap: wrap; gap: .25rem 1rem; margin: 0; padding: 0; list-style: none; }
.topo li a, .marca { display: inline-block; padding-block: .6rem; }
.marca { font-size: 1.4rem; font-weight: 800; text-decoration: none; }
.topo search { margin-left: auto; }

.grade { display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); }
.cartao h2 { margin: .25rem 0; font-size: 1.25rem; }
.cartao p { margin: .25rem 0; }
.editoria { font-weight: 700; margin-block: .75rem 0; }
.quando, .dica, figcaption { color: var(--apagada); font-size: .95rem; }
.urgente { padding: .75rem 1rem; border-left: 4px solid var(--erro); }
@media (min-width: 60rem) { .principal { grid-column: span 2; } }

.noticia { max-width: 46rem; }
.resumo { font-size: 1.25rem; }
figure { margin: 1.5rem 0; }
blockquote { margin: 0; padding-left: 1rem; border-left: 4px solid var(--cor); font-size: 1.2rem; }
.rolavel { overflow-x: auto; }
table { border-collapse: collapse; min-width: 28rem; }
caption { text-align: left; font-weight: 700; padding-block: .5rem; }
th, td { text-align: left; padding: .5rem 1rem .5rem 0; border-bottom: 1px solid var(--apagada); }
[popover] { color: inherit; background: var(--fundo); border: 1px solid var(--apagada); border-radius: .5rem; padding: 1rem 1.5rem; }

.comentario { border-top: 1px solid var(--apagada); }
.comentar input, .comentar textarea { width: 100%; max-width: 40rem; }
.dica, .erro, .comentar output { display: block; }
.erro { color: var(--erro); font-weight: 600; }
[aria-invalid] { border: 2px solid var(--erro); }
.resumo-erros { border: 2px solid var(--erro); border-radius: .5rem; padding: .5rem 1rem; }
.rodape { margin-top: 3rem; padding-block: 1.5rem; border-top: 1px solid var(--apagada); }
```

É o CSS inteiro do portal. Três escolhas ajudam quem lê:

- `color-scheme` e `light-dark()` seguem o tema que a pessoa escolheu no aparelho.
- `:focus-visible` desenha um contorno largo em quem está com o foco do teclado.
- Os tamanhos estão em `rem`, então aumentar a letra no navegador aumenta tudo.

> [!nao] `outline: none`
>
> Alguém acha o contorno do foco feio e o apaga. Para quem usa teclado, foi como sumir com o **ponteiro do mouse**. Se não combina com o desenho, troque a cor e a forma, mas deixe visível.

> [!atencao] Quando o script é a página
>
> Um editor de imagens ou um mapa interativo não existem sem JavaScript, e tudo bem. Mesmo assim, o que está em volta pode ser escada: o texto que explica, o link para baixar e o contato.
