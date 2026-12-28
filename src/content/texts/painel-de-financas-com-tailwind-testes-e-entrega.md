> [!definicao]
>
> O defeito mais comum do Tailwind é **silencioso**: a classe está no HTML, e a regra não está no CSS. Nada quebra, nada avisa. O elemento só fica sem aquele estilo. O teste deste artigo transforma o silêncio em erro.

> [!analogia] Os interruptores da casa nova
>
> Antes de se mudar, você aperta **todos** os interruptores. Um deles não acende nada. O interruptor está na parede, bonito, e o fio não chegou. Melhor descobrir com a casa vazia do que à noite, de mala na mão.

```animacao
interruptores-da-casa-tailwind
```

## As contas

```ts testes/dominio.test.ts
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { extratoDeExemplo } from '../src/dados/exemplo.ts'
import { lerReais, reais } from '../src/dominio/dinheiro.ts'
import { lerExtrato } from '../src/dominio/extrato.ts'
import { orcamento, porMes, procurar } from '../src/dominio/resumo.ts'
import { escala, marcas } from '../src/graficos/escala.ts'

test('dez vezes dez centavos dá um real, sem sobra', () => {
  assert.notEqual(Array(10).fill(0.1).reduce((a: number, b: number) => a + b), 1) // com quebrados, não dá
  assert.equal(Array(10).fill(lerReais('0,10')).reduce((a, b) => a! + b!), 100)
})

test('lê valores do jeito que o banco escreve e recusa o que não entende', () => {
  assert.deepEqual(['1.234,56', '-0,05', '12', '1,234.56', 'R$ 10,00', '1.23,00'].map(lerReais), [123456, -5, null, null, null, null])
  assert.equal(reais(-123456).replace(/\s/g, ' '), '-R$ 1.234,56')
})

test('uma linha estragada não derruba o extrato', () => {
  const { lancamentos, recusadas } = lerExtrato('dia;descricao;categoria;valor\n2026-01-05;Salário;Salário;100,00\n05/01/2026;Pão;Mercado;-5,00\n2026-01-06;Pão;Mercado;cinco\n2026-01-07;Corte de cabelo;Beleza;-40,00')
  assert.deepEqual(lancamentos.map((l) => [l.valor, l.categoria]), [[10000, 'Salário'], [-4000, 'Outros']])
  assert.deepEqual(recusadas.map((r) => [r.linha, r.motivo]), [[3, 'dia inválido: "05/01/2026"'], [4, 'valor inválido: "cinco"']])
})

test('o saldo do último mês é a soma de tudo', () => {
  const { lancamentos } = lerExtrato(extratoDeExemplo(2000))
  const meses = porMes(lancamentos)
  assert.equal(meses.length, 12)
  assert.equal(meses.at(-1)!.saldo, lancamentos.reduce((soma, l) => soma + l.valor, 0))
})

test('o limite avisa em 80% e estoura só depois de 100%', () => {
  const gastar = (valor: number) => orcamento([{ id: 1, dia: '2026-01-02', descricao: '', categoria: 'Lazer', valor: -valor }], '2026-01', { Lazer: 1000 })[0]!.situacao
  assert.deepEqual([799, 800, 1000, 1001].map(gastar), ['folga', 'atencao', 'atencao', 'estourou'])
})

test('a busca ignora acento e a ordem não estraga a lista original', () => {
  const { lancamentos } = lerExtrato(extratoDeExemplo(400))
  const copia = structuredClone(lancamentos)
  const achados = procurar(lancamentos, { busca: 'farmacia', coluna: 'valor', crescente: true })
  assert.ok(achados.length > 0 && achados.every((l) => l.descricao === 'Farmácia'))
  assert.ok(achados.every((l, i) => i === 0 || achados[i - 1]!.valor <= l.valor))
  assert.deepEqual(lancamentos, copia)
})

test('a grade do gráfico tem números redondos e cobre o maior valor', () => {
  assert.deepEqual(marcas(1240000), [0, 500000, 1000000, 1500000])
  assert.deepEqual([marcas(0), escala(0, 0, 10, 20)(0)], [[0], 10])
})

test('o domínio não conhece tela, e nenhuma classe é montada aos pedaços', () => {
  for (const nome of readdirSync('src/dominio')) assert.doesNotMatch(readFileSync(`src/dominio/${nome}`, 'utf8'), /react|className|graficos|telas/)
  for (const pasta of ['pecas', 'graficos', 'telas']) {
    for (const nome of readdirSync(`src/${pasta}`)) {
      assert.doesNotMatch(readFileSync(`src/${pasta}/${nome}`, 'utf8'), /\b(bg|text|border|fill|stroke|w|h|p|m)-\$\{/, nome)
    }
  }
})
```

O último teste cuida da arquitetura. Ele lê os arquivos e reprova domínio que cite tela, e classe montada com `${}`.

## A página

```ts testes/painel.test.ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { chromium, type Browser, type BrowserContextOptions } from 'playwright'

let navegador: Browser
before(async () => (navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })))
after(() => navegador.close())

async function abrir(opcoes: BrowserContextOptions = {}, linhas = 400) {
  const aba = await navegador.newPage(opcoes)
  await aba.goto(`${pathToFileURL('dist/index.html')}?linhas=${linhas}`)
  await aba.getByRole('heading', { name: 'Minhas finanças' }).waitFor()
  return aba
}

test('toda classe escrita no projeto existe no CSS publicado', async () => {
  const css = readFileSync('dist/estilo.css', 'utf8')
  const aba = await abrir()
  const usadas = await aba.evaluate(() => [...new Set([...document.querySelectorAll('[class]')].flatMap((e) => [...e.classList]))])
  const marcadoras = ['group', '@container']
  const faltam = await aba.evaluate(([texto, lista]) => (lista as string[]).filter((c) => !(texto as string).includes(`.${CSS.escape(c)}`)), [css, usadas] as const)
  assert.deepEqual(faltam.filter((c) => !marcadoras.includes(c)), [])
})

test('nos dois temas, todo par de letra e fundo se lê', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const aba = await abrir({ colorScheme })
    const ruins = await aba.evaluate(() => {
      const valor = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${nome}`).trim()
      const luz = (cor: string) => {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      }
      const pares = [['tinta', 'placa'], ['tinta', 'fundo'], ['tinta-suave', 'placa'], ['tinta-suave', 'fundo'], ['sobre-marca', 'marca'], ['marca', 'placa'], ['entrou', 'placa'], ['entrou', 'fundo'], ['estourou', 'placa']]
      return pares.filter(([a, b]) => {
        const [x, y] = [luz(valor(a!)), luz(valor(b!))]
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) < 4.5
      })
    })
    assert.deepEqual(ruins, [], colorScheme)
  }
})

test('o gráfico se percorre pelo teclado e tem os números numa tabela', async () => {
  const aba = await abrir()
  const grafico = aba.getByRole('img', { name: 'Entradas e saídas por mês' })
  await grafico.focus()
  await aba.keyboard.press('Home')
  await aba.keyboard.press('ArrowRight')
  assert.match(await aba.locator('[aria-live=polite]').innerText(), /fevereiro/i)
  await aba.getByText('Ver como tabela').click()
  assert.equal(await aba.getByRole('rowheader').count(), 12)
})

test('dez mil lançamentos: poucas linhas na página, e a última aparece ao rolar', async () => {
  const aba = await abrir({}, 10_000)
  const linhas = aba.getByRole('table', { name: 'Lançamentos' }).getByRole('row')
  assert.ok((await linhas.count()) < 30)
  await aba.getByRole('rowgroup', { name: 'Linhas' }).evaluate((e) => e.scrollTo(0, e.scrollHeight))
  const total = await aba.getByRole('table', { name: 'Lançamentos' }).getAttribute('aria-rowcount')
  await aba.locator(`[aria-rowindex="${total}"]`).waitFor()
})

test('no celular nada vaza para o lado, e a busca responde', async () => {
  const aba = await abrir({ viewport: { width: 360, height: 800 } })
  assert.ok(await aba.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await aba.getByRole('searchbox').fill('farmácia')
  await aba.getByRole('cell', { name: /Farmácia/ }).first().waitFor()
  assert.equal(await aba.getByRole('cell', { name: /Padaria/ }).count(), 0)
})
```

O primeiro teste aperta os interruptores. Ele junta todas as classes da página e procura cada uma no arquivo publicado. Para provar que funciona, tiramos a linha `@source '../index.html'`:

```text
✖ toda classe escrita no projeto existe no CSS publicado
  +   'bg-fundo'
```

É o defeito que [tivemos de verdade](/conceitos/painel-de-financas-com-tailwind-tokens), achado em um décimo de segundo. `group` e `@container` ficam de fora da conta: `group` é só uma marca, e o outro tem um nome especial.

```bash
npm test
```

```text
✔ dez vezes dez centavos dá um real, sem sobra
✔ lê valores do jeito que o banco escreve e recusa o que não entende
✔ uma linha estragada não derruba o extrato
✔ o saldo do último mês é a soma de tudo
✔ o limite avisa em 80% e estoura só depois de 100%
✔ a busca ignora acento e a ordem não estraga a lista original
✔ a grade do gráfico tem números redondos e cobre o maior valor
✔ o domínio não conhece tela, e nenhuma classe é montada aos pedaços
✔ toda classe escrita no projeto existe no CSS publicado
✔ nos dois temas, todo par de letra e fundo se lê
✔ o gráfico se percorre pelo teclado e tem os números numa tabela
✔ dez mil lançamentos: poucas linhas na página, e a última aparece ao rolar
✔ no celular nada vaza para o lado, e a busca responde
```

## Construir

```js ferramentas/construir.js
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

const LIMITE = 6 * 1024 // bytes do CSS, depois do gzip

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
copyFileSync('index.html', 'dist/index.html')
execFileSync('node_modules/.bin/tailwindcss', ['-i', 'src/estilo.css', '-o', 'dist/estilo.css', '--minify'], { stdio: ['ignore', 'ignore', 'inherit'] })
await build({
  entryPoints: { painel: 'src/entrada.tsx' }, outdir: 'dist', bundle: true, minify: true, jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
})

const peso = (arquivo) => gzipSync(readFileSync(arquivo)).length
console.log(`estilo.css ${peso('dist/estilo.css')} bytes, painel.js ${peso('dist/painel.js')} bytes, com gzip`)
if (peso('dist/estilo.css') > LIMITE) {
  console.error(`O CSS passou do limite de ${LIMITE} bytes. Alguém pediu classes demais?`)
  process.exit(1)
}
```

```text
estilo.css 3705 bytes, painel.js 74589 bytes, com gzip
```

O limite de 6 KB para o CSS deixa folga para crescer e pega a lista de garantia no primeiro dia: ela sozinha passaria de 13 KB.

## Antes de publicar

- [ ] `npm run tipos` e `npm test` obrigatórios antes de aceitar uma mudança
- [ ] Nome de arquivo com código do conteúdo, compressão e cache de um ano
- [ ] O `<script>` do tema liberado na política de segurança do site, se houver uma
- [ ] Uma volta pelo painel só com teclado e outra com leitor de tela
- [ ] O extrato de verdade nunca enviado a ferramentas de medição de visitas

A publicação não foi feita aqui, e os testes rodaram só no Chromium.

## Para ir além

1. Deixe a pessoa escolher o arquivo do banco. Tudo acontece no navegador: o que muda em `Painel`?
2. Torne a busca mais rápida guardando o texto sem acento de cada lançamento. Meça antes e depois.
3. Crie um terceiro tema, de alto contraste. Quantos arquivos de componente você precisou abrir?

> [!nao] Testar a lista de classes do botão
>
> `expect(botao.className).toBe('flex gap-2 …')` falha a cada ajuste e nunca acha defeito. Pergunte o que a pessoa percebe: dá para ler, dá para apertar, cabe no celular.

> [!atencao] O que ficou de fora
>
> Vários bancos e formatos, categorias aprendidas com o uso, contas compartilhadas e qualquer tipo de login. O extrato de alguém é dado sensível: o dia em que ele sair do navegador, segurança e lei entram antes da aparência.
