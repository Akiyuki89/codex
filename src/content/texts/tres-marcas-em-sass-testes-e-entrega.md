> [!definicao]
>
> Testar Sass é **compilar um pedacinho e ler o resultado**. Para uma função, o resultado é um valor. Para o contrato, é um erro com a mensagem certa. Para o componente, é a página pintada.

> [!analogia] O fiscal da caixa de ovos
>
> Ele não quebra todos os ovos, nem olha sempre os três da frente, que o vendedor já escolheu. Ele **sorteia** alguns de cada caixa. No nosso projeto, os três ovos da frente eram as três marcas, e o ovo ruim estava no meio.

```animacao
caixa-de-ovos-sass
```

## As contas e o contrato

```js testes/nucleo.test.js
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { compile, compileString } from 'sass-embedded'

const compilar = (fonte) => compileString(fonte, { loadPaths: ['src'], style: 'compressed' }).css
/** Pede uma conta ao Sass e recebe o resultado de volta como texto. */
const conta = (expressao) => compilar(`@use 'nucleo'; a { b: ${expressao}; }`).slice(4, -1)

const completa = `'cor-marca': #0f4c81, 'cor-fundo': #fff, 'cor-texto': #14202b, 'cor-perigo': #c62828, 'raio': 2px, 'espaco': 1rem, 'letra': 'serif'`
const usar = (marca, resto = '') => compilar(`@use 'biblioteca' with ($marcas: ('teste': (${marca}))); ${resto}`)

test('a marca errada é recusada com todos os problemas de uma vez', () => {
  const errada = `'cor-marca': azul, 'cor-fundo': #fff, 'cor-perigo': #c62828, 'raio': 2px, 'espaco': 1rem, 'letra': 'serif', 'cor-txeto': #000`
  assert.throws(() => usar(errada), (erro) => {
    assert.match(erro.message, /Marca "teste" recusada/)
    assert.match(erro.message, /falta "cor-texto" \(color\)/)
    assert.match(erro.message, /"cor-marca" deveria ser color, e veio azul/)
    assert.match(erro.message, /"cor-txeto" não existe no contrato/)
    return true
  })
})

test('texto apagado demais não passa', () => {
  assert.throws(() => usar(completa.replace('#14202b', '#999')), /contraste 2\.8, e o mínimo é 7/)
})

test('pedir token ou componente que não existe para a compilação', () => {
  assert.throws(() => usar(completa, `a { color: biblioteca.token('cor-marcaa'); }`), /Não existe o token "cor-marcaa"/)
  assert.throws(() => usar(completa, `@include biblioteca.componentes('botão');`), /Não existe o componente "botão"/)
  assert.throws(() => compilar(`@use 'biblioteca';`), /Faltou a marca/)
})

test('duzentas cores sorteadas: a letra sempre se lê', () => {
  const pares = Array.from({ length: 200 }, () => {
    const cor = `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`
    return [cor, Math.random() < 0.5 ? '#fffaf0' : '#1d1526']
  })
  const css = compilar(`@use 'nucleo'; ${pares.map(([cor, fundo], i) => `.c${i} {
    letra: nucleo.contraste(nucleo.legivel(${cor}, ${fundo}), ${fundo});
    sobre: nucleo.contraste(nucleo.sobre(${cor}), ${cor});
    vizinha: nucleo.contraste(nucleo.sobre(${cor}), nucleo.vizinha(${cor}));
  }`).join('')}`)
  const razoes = [...css.matchAll(/(?:letra|sobre|vizinha):([\d.]+)/g)].map((achado) => Number(achado[1]))
  assert.equal(razoes.length, 600)
  assert.ok(Math.min(...razoes) >= 4.5, `a pior ficou em ${Math.min(...razoes)}`)
})

test('cor que já se lê não é mexida', () => {
  assert.equal(conta('nucleo.legivel(#0f4c81, #fff)'), '#0f4c81')
})

test('fluido não mistura rem com px', () => {
  assert.throws(() => conta('nucleo.fluido(16px, 32px)'), /mistura px com rem/)
})

test('núcleo e marcas não escrevem CSS', () => {
  for (const pasta of ['nucleo', 'marcas']) assert.equal(compile(`src/${pasta}/_index.scss`).css, '')
})

test('nenhum componente conhece uma marca ou uma cor', () => {
  for (const arquivo of readdirSync('src/componentes')) {
    const fonte = readFileSync(`src/componentes/${arquivo}`, 'utf8')
    assert.doesNotMatch(fonte, /marcas|#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)\(/i, arquivo)
  }
})
```

- **`conta`** monta uma folha de uma linha, compila e recorta o valor. Não é preciso nenhum pacote de teste para Sass.
- **O sorteio** confere três promessas em duzentas cores. Foi ele que achou [o defeito do quase preto](/conceitos/tres-marcas-em-sass-cores).
- **As duas últimas** testam a arquitetura: o núcleo não escreve CSS, e nenhum componente cita marca ou cor.

## As duas saídas pintam igual?

```js testes/pintura.test.js
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { compile } from 'sass-embedded'

const pagina = readFileSync('index.html', 'utf8').replace(/<link[^>]*>/, '')
const folha = (nome) => compile(`src/saidas/${nome}.scss`).css
let navegador

before(async () => (navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })))
after(() => navegador.close())

/** Tudo o que o navegador decidiu pintar, elemento por elemento. */
async function pintar(css, marca) {
  const aba = await navegador.newPage()
  await aba.setContent(pagina)
  await aba.evaluate((nome) => (document.documentElement.dataset.marca = nome), marca)
  await aba.addStyleTag({ content: css })
  const estilos = await aba.evaluate(() =>
    [...document.body.querySelectorAll('*'), document.body].map((elemento) => {
      const estilo = getComputedStyle(elemento)
      return [...estilo].filter((nome) => !nome.startsWith('--')).map((nome) => `${nome}: ${estilo.getPropertyValue(nome)}`).join('\n')
    }),
  )
  await aba.close()
  return estilos
}

for (const marca of ['aurora', 'mare', 'pipoca']) {
  test(`${marca}: a folha própria e a folha das três pintam igual`, async () => {
    assert.deepEqual(await pintar(folha(marca), marca), await pintar(folha('juntas'), marca))
  })
}
```

O teste pergunta ao navegador **todas** as propriedades de **todos** os elementos, nas duas versões. Se alguém escrever um componente que só funciona com valor fixo, ele aponta em qual elemento a diferença apareceu.

```bash
npm test
```

```text
✔ a marca errada é recusada com todos os problemas de uma vez
✔ texto apagado demais não passa
✔ pedir token ou componente que não existe para a compilação
✔ duzentas cores sorteadas: a letra sempre se lê
✔ cor que já se lê não é mexida
✔ fluido não mistura rem com px
✔ núcleo e marcas não escrevem CSS
✔ nenhum componente conhece uma marca ou uma cor
✔ aurora: a folha própria e a folha das três pintam igual
✔ mare: a folha própria e a folha das três pintam igual
✔ pipoca: a folha própria e a folha das três pintam igual
```

## Construir

```js ferramentas/construir.js
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { gzipSync } from 'node:zlib'
import { initCompiler } from 'sass-embedded'

const LIMITE = 1300 // bytes de cada folha, depois do gzip

const sass = initCompiler() // um processo só para todas as folhas

/** Compila tudo antes de escrever: se uma marca falha, a pasta dist antiga continua inteira. */
function compilar(arquivo) {
  try {
    const { css } = sass.compile(`src/saidas/${arquivo}`, { style: 'compressed', fatalDeprecations: ['import', 'global-builtin', 'if-function'] })
    return { nome: `${basename(arquivo, '.scss')}.css`, css, gzip: gzipSync(css).length }
  } catch (erro) {
    console.error(`${arquivo}\n${erro.message}`)
    process.exit(1)
  }
}
const folhas = readdirSync('src/saidas').map(compilar)
sass.dispose()

const gordas = folhas.filter((folha) => folha.gzip > LIMITE)
if (gordas.length) {
  console.error('Passou do limite de', LIMITE, 'bytes:', gordas.map((f) => `${f.nome} (${f.gzip})`).join(', '))
  process.exit(1)
}

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
for (const { nome, css } of folhas) writeFileSync(`dist/${nome}`, css)
console.table(folhas.map(({ nome, css, gzip }) => ({ folha: nome, bytes: Buffer.byteLength(css), gzip })))
```

```text
┌─────────┬──────────────┬───────┬──────┐
│ (index) │ folha        │ bytes │ gzip │
├─────────┼──────────────┼───────┼──────┤
│ 0       │ 'aurora.css' │ 2255  │ 846  │
│ 1       │ 'juntas.css' │ 4138  │ 1280 │
│ 2       │ 'mare.css'   │ 2304  │ 847  │
│ 3       │ 'pipoca.css' │ 2303  │ 852  │
└─────────┴──────────────┴───────┴──────┘
```

Três cuidados moram nesse arquivo:

- **Tudo compila antes de apagar.** Se a Maré falha, a pasta `dist` de ontem continua inteira. Provocamos o erro e conferimos.
- **Há um limite de peso.** Passou de 1.300 bytes comprimidos, a construção falha. Aumentar o limite é permitido, e quem aumenta assina embaixo.
- **Avisos de coisa velha viram erro.** `fatalDeprecations` impede que um `@import` entre hoje e quebre na versão 3.

## Antes de publicar

- [ ] `npm test` e `npm run construir` obrigatórios antes de aceitar uma mudança
- [ ] Um código do conteúdo no nome do arquivo, para o navegador guardar por um ano
- [ ] O nome da marca no `<html>` já na resposta do servidor, para a página não piscar
- [ ] As três lojas abertas com letra em 200% e só pelo teclado
- [ ] Número de versão e lista de mudanças, porque três equipes dependem desta pasta

A publicação não foi feita aqui, e os testes rodaram só no Chromium.

## Para ir além

1. Crie a quarta marca, com fundo cinza médio. O contrato vai reclamar do texto. Que mudança na marca resolve?
2. Dê a cada marca uma versão escura. Dá para tratá-la como mais uma marca? O que se repete?
3. Guarde os resultados de `legivel` num mapa com `!global` e meça com 30 marcas. Compensa?

> [!nao] Comparar o CSS inteiro com uma cópia salva
>
> Esse teste (*snapshot*) falha a cada mudança, certa ou errada, e em um mês todos aprendem a apertar “aceitar”. Teste **promessas**: o texto se lê, a marca errada é recusada, as duas saídas são iguais.

> [!atencao] O que ficou de fora
>
> Ícones, tipografia em escala, tabelas e uma página de exemplos para as equipes consultarem. Uma biblioteca de verdade também precisa de um jeito de **aposentar** coisas: `@warn` por uma versão, `@error` na seguinte.
