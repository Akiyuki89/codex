> [!definicao]
>
> Testar CSS é perguntar ao navegador: **“que valor este elemento recebeu?”**. Não testamos se está bonito. Testamos se as promessas continuam de pé: dá para ler, a camada certa vence, o movimento para.

> [!analogia] A prova do sapateiro
>
> O sapateiro não pergunta se o sapato é bonito. Ele **dobra a sola**, puxa a costura, molha o couro. São três perguntas com resposta clara. A beleza é com o freguês. A costura é com ele.

```animacao
prova-do-sapateiro-css
```

## Os testes

```js testes/desenho.test.js
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { conferir } from '../ferramentas/conferir.js'
import { juntar } from '../ferramentas/juntar.js'

const juntado = juntar('estilos/estufa.css')
const servidor = createServer((req, res) => {
  try {
    const corpo = req.url === '/junto.css' ? juntado : readFileSync(`.${req.url === '/' ? '/index.html' : req.url}`)
    res.setHeader('content-type', req.url.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8').end(corpo)
  } catch {
    res.writeHead(404).end()
  }
})
let navegador
let raiz

before(async () => {
  servidor.listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  raiz = `http://127.0.0.1:${servidor.address().port}/`
  navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
})
after(async () => {
  await navegador.close()
  servidor.close()
  servidor.closeAllConnections()
})

async function comPagina(opcoes, usar) {
  const contexto = await navegador.newContext({ viewport: { width: 1000, height: 800 }, ...opcoes })
  const pagina = await contexto.newPage()
  await pagina.goto(raiz)
  try {
    return await usar(pagina)
  } finally {
    await contexto.close()
  }
}

test('nenhum componente conhece a paleta, a tela ou uma cor escrita à mão', () => {
  assert.deepEqual(conferir(), [])
})

test('o conferente percebe quando alguém passa do limite', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'estilos-'))
  cpSync('estilos', pasta, { recursive: true })
  writeFileSync(join(pasta, 'componentes/aviso.css'), '.aviso { color: var(--sede-45); padding: var(--espacco); background: #fff; margin: 0 !important; transition: all 1s }')
  assert.equal(conferir(pasta).length, 5)
  rmSync(pasta, { recursive: true })
})

/** Roda na página: razão de contraste entre dois tokens, com as cores que o navegador realmente pinta. */
function contrastes(pares) {
  const tela = new OffscreenCanvas(1, 1).getContext('2d')
  const luz = (token) => {
    const amostra = document.body.appendChild(document.createElement('i'))
    amostra.style.color = `var(${token})`
    tela.fillStyle = getComputedStyle(amostra).color
    amostra.remove()
    tela.fillRect(0, 0, 1, 1)
    const [r, g, b] = [...tela.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  return pares.map(([a, b]) => {
    const [clara, escura] = [luz(a), luz(b)].sort((x, y) => y - x)
    return +((clara + 0.05) / (escura + 0.05)).toFixed(2)
  })
}

test('todo texto se lê, em toda combinação de tema, marca e contraste', async () => {
  const pares = [
    ['--texto', '--fundo'], ['--texto', '--superficie'], ['--texto-suave', '--superficie'], ['--texto-suave', '--fundo'],
    ['--sobre-marca', '--marca'], ['--marca', '--superficie'], ['--alerta', '--superficie'], ['--sobre-marca', '--alerta'],
  ]
  for (const contrast of ['no-preference', 'more']) {
    await comPagina({ contrast }, async (pagina) => {
      for (const tema of ['claro', 'escuro']) {
        for (const marca of ['', 'barro']) {
          await pagina.evaluate(([t, m]) => Object.assign(document.documentElement.dataset, { tema: t, marca: m }), [tema, marca])
          const minimo = contrast === 'more' ? 5 : 4.5
          const obtidos = await pagina.evaluate(contrastes, pares)
          obtidos.forEach((c, i) => assert.ok(c >= minimo, `${pares[i].join(' em ')}: ${c} (${tema}, ${marca || 'folha'}, ${contrast})`))
        }
      }
    })
  }
})

test('o mesmo vaso muda de forma pelo espaço que recebe, na mesma tela', () =>
  comPagina({}, async (pagina) => {
    const colunas = (largura) => pagina.evaluate((l) => {
      document.querySelector('.grade').style.setProperty('--grade-minimo', l)
      return getComputedStyle(document.querySelector('.vaso')).gridTemplateColumns.split(' ').length
    }, largura)
    assert.equal(await colunas('16rem'), 1)
    assert.equal(await colunas('28rem'), 2)
  }))

test('um seletor forte na camada de baixo não vence um fraco na de cima', () =>
  comPagina({}, async (pagina) => {
    await pagina.addStyleTag({ content: '@layer base { body main ul.grade > li > article.vaso.vaso { padding: 99px } }' })
    assert.equal(await pagina.evaluate(() => getComputedStyle(document.querySelector('.vaso')).paddingTop), '16px')
  }))

test('quem pede menos movimento não vê animação', () =>
  comPagina({ reducedMotion: 'reduce' }, async (pagina) => {
    const tempo = await pagina.evaluate(() => getComputedStyle(document.querySelector('.medidor'), '::before').transitionDuration)
    assert.ok(parseFloat(tempo) < 0.001, tempo)
  }))

test('o arquivo juntado pinta igual aos arquivos separados', () =>
  comPagina({}, async (pagina) => {
    const foto = () => pagina.evaluate(() => [...document.querySelectorAll('body, body *')].map((el) => [...getComputedStyle(el)].map((p) => getComputedStyle(el).getPropertyValue(p)).join('|')))
    const separados = await foto()
    await pagina.evaluate(() => new Promise((pronto) => {
      const link = document.querySelector('link')
      link.onload = pronto
      link.href = 'junto.css'
    }))
    assert.deepEqual(await foto(), separados)
  }))
```

```text
✔ nenhum componente conhece a paleta, a tela ou uma cor escrita à mão
✔ o conferente percebe quando alguém passa do limite
✔ todo texto se lê, em toda combinação de tema, marca e contraste
✔ o mesmo vaso muda de forma pelo espaço que recebe, na mesma tela
✔ um seletor forte na camada de baixo não vence um fraco na de cima
✔ quem pede menos movimento não vê animação
✔ o arquivo juntado pinta igual aos arquivos separados
```

Três deles provocam o problema de propósito:

- O **conferente** recebe um componente cheio de erros.
- A **camada** recebe `body main ul.grade > li > article.vaso.vaso` lá embaixo, e o `.vaso` simples continua vencendo.
- O **contraste** passa por todas as combinações, com a cor que foi mesmo pintada.

## Um arquivo só

Com treze `@import`, o navegador só descobre os arquivos depois de ler o primeiro, e a página espera por todos. Na publicação, juntamos:

```js ferramentas/juntar.js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** Troca cada @import pelo conteúdo, dentro da camada certa. Assim o navegador faz um pedido só. */
export function juntar(entrada) {
  const pasta = dirname(entrada)
  return readFileSync(entrada, 'utf8')
    .replace(/@import url\('([^']+)'\) layer\((\w+)\);/g, (_, arquivo, camada) => `@layer ${camada} {\n${readFileSync(join(pasta, arquivo), 'utf8')}}`)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\n\s*/g, '\n')
    .replace(/\n+/g, '\n')
}

if (import.meta.main) {
  mkdirSync('dist', { recursive: true })
  const css = juntar('estilos/estufa.css')
  writeFileSync('dist/estufa.css', css)
  console.log(`dist/estufa.css: ${css.length} bytes`)
}
```

```text
dist/estufa.css: 6174 bytes
```

Cada arquivo volta dentro de um `@layer` com o nome da sua camada. Como a ordem foi declarada na primeira linha, o resultado é o mesmo, e o último teste compara **todas as propriedades de todos os elementos** para garantir.

## A entrega

- [ ] `npm test` e `npm run conferir` obrigatórios antes de aceitar uma mudança
- [ ] `dist/estufa.css` com um código do conteúdo no nome, para o cache durar um ano
- [ ] O tema escolhido guardado e aplicado **antes** da primeira pintura, para não piscar
- [ ] A lista de navegadores do seu público conferida para `light-dark()`, `@container` e `@starting-style`
- [ ] Uma volta pela página com letra em 200%, só pelo teclado e com cores forçadas pelo sistema

A publicação não foi feita aqui, e os testes rodaram só no Chromium. Firefox e Safari ficaram por sua conta.

## Para ir além

1. Crie uma terceira marca. Se precisar abrir um arquivo de `componentes/`, alguma decisão está faltando.
2. Faça uma parte da página ficar escura dentro de uma página clara, com `data-tema` num `<section>`. O que funciona sozinho?
3. Compare imagens da página antes e depois de cada mudança. Quantos avisos falsos aparecem numa semana?

> [!nao] Testar o valor exato
>
> `assert.equal(cor, 'rgb(26, 102, 48)')` falha sempre que alguém melhora a paleta, até a equipe aprender a ignorar o teste. Confira a **promessa** (“contraste de pelo menos 4,5”), que continua valendo com qualquer verde.

> [!atencao] O que ficou de fora
>
> Tabelas, menus, ícones, tipografia em escala e documentação viva das peças. Um sistema de verdade também precisa de versão e de aviso quando algo muda, porque outras equipes dependem dele.
