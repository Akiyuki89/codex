> [!definicao]
>
> Os testes deste projeto conferem **promessas de estilo**, e não aparência: chegou pintado, trocou de tema sem trocar classe, não criou regra enquanto tocava. Cada uma delas quebra em silêncio quando ninguém olha.

> [!analogia] A doceira da rua
>
> O bairro inteiro encomenda bolo com a dona Nair. Os bolos são ótimos, e ela trabalha **sozinha**. Quem depende dela para um casamento faz duas coisas: anota a receita e conhece outra doceira. Não é desconfiança. É saber o que acontece se ela tirar férias.

```animacao
doceira-da-rua-styled
```

## O núcleo

```ts testes/tocador.test.ts
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { faixas } from '../servidor/faixas.ts'
import { paletas } from '../src/estilo/temas.ts'
import { inicio, mudar, relogio } from '../src/nucleo/fila.ts'
import { criarTocador, type Som } from '../src/nucleo/tocador.ts'

/** Um aparelho de mentira: anota o que mandaram e falha quando o teste quer. */
function aparelho() {
  const feito: string[] = []
  let acabar = () => {}
  let andar: (segundos: number) => void = () => {}
  let falha: string | null = null
  const som: Som = {
    async tocar(faixa, doComeco) {
      feito.push(`tocar ${faixa.id}${doComeco ? ' do começo' : ''}`)
      const nome = falha // vale a falha combinada na hora do pedido
      await null
      if (nome) throw Object.assign(new Error(nome), { name: nome })
    },
    pausar: () => void feito.push('pausar'),
    irPara: (segundos) => void feito.push(`ir ${segundos}`),
    quandoAndar: (avisar) => (andar = avisar),
    quandoAcabar: (avisar) => (acabar = avisar),
  }
  return { som, feito, acabar: () => acabar(), andar: (segundos: number) => andar(segundos), falhar: (nome: string | null) => (falha = nome) }
}

test('a última música para, repete a fila ou repete a si mesma', () => {
  const ultima = { ...inicio(faixas(3)), atual: 2, tocando: true }
  assert.deepEqual([mudar(ultima, { tipo: 'acabou' }).tocando, mudar(ultima, { tipo: 'acabou' }).atual], [false, 2])
  assert.equal(mudar({ ...ultima, repetir: 'tudo' }, { tipo: 'acabou' }).atual, 0)
  assert.equal(mudar({ ...ultima, repetir: 'uma' }, { tipo: 'acabou' }).atual, 2)
})

test('anterior volta ao começo da mesma música depois de três segundos', async () => {
  const { som, feito, andar } = aparelho()
  const tocador = criarTocador(som, faixas(3))
  await tocador.escolher(1)
  andar(5)
  await tocador.anterior()
  await tocador.anterior()
  assert.deepEqual(feito, ['tocar 2 do começo', 'tocar 2 do começo', 'tocar 1 do começo'])
})

test('o navegador bloqueou o som: a tela volta a mostrar "tocar" e explica', async () => {
  const { som, falhar } = aparelho()
  const tocador = criarTocador(som, faixas(3))
  falhar('NotAllowedError')
  await tocador.tocarOuPausar()
  assert.equal(tocador.ler().tocando, false)
  assert.match(tocador.ler().aviso, /Aperte tocar/)
})

test('três toques rápidos em próxima: só o último vale', async () => {
  const { som, falhar } = aparelho()
  const tocador = criarTocador(som, faixas(5))
  falhar('AbortError')
  const interrompidos = [tocador.proxima(), tocador.proxima()]
  falhar(null)
  const ultimo = tocador.proxima()
  await Promise.all([...interrompidos, ultimo])
  assert.deepEqual([tocador.ler().atual, tocador.ler().tocando, tocador.ler().aviso], [3, true, ''])
})

test('o ponteiro anda sem avisar as telas', () => {
  const { som, andar } = aparelho()
  const tocador = criarTocador(som, faixas(3))
  let desenhos = 0
  const vistos: number[] = []
  tocador.assinar(() => desenhos++)
  tocador.seguirPonteiro((segundos) => vistos.push(segundos))
  andar(1)
  andar(2)
  assert.deepEqual([desenhos, vistos], [0, [0, 1, 2]])
})

test('o relógio não mostra 1:60', () => assert.deepEqual([relogio(59.9), relogio(60), relogio(125)], ['0:59', '1:00', '2:05']))

test('nenhuma peça tem margem própria, e o núcleo não conhece React nem estilo', () => {
  for (const nome of readdirSync('src/pecas')) {
    assert.doesNotMatch(readFileSync(`src/pecas/${nome}`, 'utf8'), /margin[\w-]*:(?! 0;)/, nome)
  }
  for (const nome of readdirSync('src/nucleo')) {
    assert.doesNotMatch(readFileSync(`src/nucleo/${nome}`, 'utf8'), /from '(react|styled-components|\.\.\/)/, nome)
  }
})

test('nos três temas, todo texto se lê', () => {
  const luz = (cor: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const pares = [['texto', 'fundo'], ['texto', 'placa'], ['suave', 'fundo'], ['suave', 'placa'], ['marca', 'fundo'], ['marca', 'placa'], ['sobreMarca', 'marca']] as const
  for (const [tema, cores] of Object.entries(paletas)) {
    for (const [letra, fundo] of pares) {
      const [a, b] = [luz(cores[letra]), luz(cores[fundo])]
      assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `${tema}: ${letra} sobre ${fundo}`)
    }
  }
})
```

No teste dos três toques, os dois primeiros pedidos **falham de propósito**, como o navegador faz de verdade. Tiramos do código a linha que confere o número do pedido, e o teste acusou na hora: a música nova parava por causa do erro da antiga.

## A página

```ts testes/tela.test.ts
import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import { after, before, test } from 'node:test'
import { chromium, type Browser, type BrowserContextOptions } from 'playwright'

let navegador: Browser
let servidor: ChildProcess
let endereco = ''

before(async () => {
  servidor = spawn(process.execPath, ['dist/servidor.js'], { env: { ...process.env, PORT: '0', FAIXAS: '12' } })
  endereco = await new Promise((pronto) => servidor.stdout!.on('data', (texto) => pronto(/http:\S+/.exec(String(texto))![0])))
  navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
})
after(async () => {
  await navegador.close()
  servidor.kill()
})

async function abrir(opcoes: BrowserContextOptions = {}, tema?: string) {
  const contexto = await navegador.newContext({ colorScheme: 'light', ...opcoes })
  if (tema) await contexto.addCookies([{ name: 'tema', value: tema, url: endereco }])
  const aba = await contexto.newPage()
  const reclamacoes: string[] = []
  aba.on('console', (linha) => ['error', 'warning'].includes(linha.type()) && reclamacoes.push(linha.text()))
  aba.on('pageerror', (erro) => reclamacoes.push(erro.message))
  await aba.goto(endereco)
  const fundo = () => aba.evaluate(() => getComputedStyle(document.body).backgroundColor)
  return { aba, reclamacoes, fundo }
}

test('sem JavaScript, a página já chega pintada e no tema guardado', async () => {
  const { fundo, aba } = await abrir({ javaScriptEnabled: false }, 'vinil')
  assert.equal(await fundo(), 'rgb(43, 29, 18)')
  assert.equal((await aba.getByRole('button', { name: 'Tocar' }).boundingBox())!.width, 64)
})

test('o navegador assume a página sem divergência e sem furar a política de segurança', async () => {
  const { aba, reclamacoes } = await abrir()
  await aba.getByRole('button', { name: 'Tocar' }).click()
  await aba.getByRole('button', { name: 'Pausar' }).waitFor()
  assert.deepEqual(reclamacoes, [])
})

test('trocar o tema muda a cor e nenhuma classe', async () => {
  const { aba, fundo } = await abrir()
  const classes = () => aba.evaluate(() => [...document.querySelectorAll('[class]')].map((e) => e.getAttribute('class')).join())
  const antes = await classes()
  assert.equal(await fundo(), 'rgb(247, 245, 242)')
  await aba.getByRole('button', { name: 'Escuro' }).click()
  assert.equal(await fundo(), 'rgb(20, 17, 24)')
  assert.equal(await classes(), antes)
  await aba.reload()
  assert.equal(await fundo(), 'rgb(20, 17, 24)')
})

test('tocar por um segundo e meio move a barra e não cria nenhuma regra de estilo', async () => {
  const { aba } = await abrir()
  await aba.getByRole('button', { name: 'Tocar' }).click()
  await aba.getByRole('button', { name: 'Pausar' }).waitFor()
  const regras = () => aba.evaluate(() => [...document.styleSheets].reduce((soma, folha) => soma + folha.cssRules.length, 0))
  const antes = await regras()
  await aba.waitForTimeout(1500)
  const andou = await aba.getByRole('slider').evaluate((barra) => Number((barra as HTMLElement).style.getPropertyValue('--andou')))
  assert.ok(andou > 0.1, `andou ${andou}`)
  assert.equal(await regras(), antes)
})

test('quem pede menos movimento não vê disco girando', async () => {
  for (const [pedido, esperado] of [['reduce', 'none'], ['no-preference', '4s']] as const) {
    const { aba } = await abrir({ reducedMotion: pedido })
    const animacao = await aba.locator('[aria-hidden=true]').first().evaluate((capa) => getComputedStyle(capa).animation)
    assert.ok(animacao.includes(esperado), animacao)
  }
})
```

```bash
npm test
```

```text
✔ sem JavaScript, a página já chega pintada e no tema guardado
✔ o navegador assume a página sem divergência e sem furar a política de segurança
✔ trocar o tema muda a cor e nenhuma classe
✔ tocar por um segundo e meio move a barra e não cria nenhuma regra de estilo
✔ quem pede menos movimento não vê disco girando
✔ a última música para, repete a fila ou repete a si mesma
✔ anterior volta ao começo da mesma música depois de três segundos
✔ o navegador bloqueou o som: a tela volta a mostrar "tocar" e explica
✔ três toques rápidos em próxima: só o último vale
✔ o ponteiro anda sem avisar as telas
✔ o relógio não mostra 1:60
✔ nenhuma peça tem margem própria, e o núcleo não conhece React nem estilo
✔ nos três temas, todo texto se lê
```

O `npm test` constrói a versão **de desenvolvimento** do React. Só ela avisa quando as classes do servidor e do navegador divergem.

## Vale adotar hoje?

O que verificamos em dezembro de 2026:

| Fato | Onde está |
| --- | --- |
| Versão 6.7.0, de novembro de 2026, usada aqui | Registro do npm |
| Versão 7 em teste, com publicações na mesma semana | Registro do npm |
| “Mantida em grande parte por uma pessoa”, com pedido de apoio financeiro | Página do projeto |

Em 2025 o projeto anunciou que entraria em modo de manutenção. Depois voltou a receber recursos. A [linha do tempo](/conceitos/versoes-do-styled-components) está em outro artigo.

A nossa leitura:

- **Já usa?** Continue, na versão 6 atual. Os cuidados deste projeto valem mais que uma migração.
- **Projeto novo, com muitos Server Components?** Olhe primeiro as [opções sem custo em execução](/conceitos/alternativas-ao-styled-components).
- **Gosta do jeito e o projeto é pequeno?** Use. O risco existe, e agora você sabe o tamanho dele.

Uma escolha do projeto reduz esse risco: as cores são **variáveis CSS comuns**. Se um dia a biblioteca sair, o tema fica.

## Antes de publicar

- [ ] `npm run tipos` e `npm test` obrigatórios
- [ ] HTTPS, compressão e um nome com código de conteúdo em `navegador.js`
- [ ] A política de segurança testada com as ferramentas de medição que o site usa
- [ ] A página aberta com letra em 200%, só pelo teclado e com leitor de tela
- [ ] As notas da versão 7 lidas antes de atualizar

A publicação não foi feita aqui, e os testes rodaram só no Chromium. No iPhone, as regras para liberar som são mais duras. Teste num aparelho.

## Para ir além

1. Adicione controle de volume. Ele muda enquanto a pessoa arrasta: por onde o valor deve passar?
2. Mostre as ondas da música num `<canvas>`, com a cor do tema. Dica: `tema.resolve()` lê os valores na tela.
3. Reescreva só a `Fila` com CSS Modules e meça. A diferença compensa ter dois jeitos no projeto?

> [!nao] Testar o nome da classe
>
> `expect(botao).toHaveClass('fJosCB')` quebra na próxima vírgula. O nome é gerado e não significa nada. Pergunte ao navegador **a cor**, ou procure o botão pelo que ele diz.

> [!atencao] O que ficou de fora
>
> Playlists, busca, tocar com a tela apagada (`MediaSession`) e pré-carregar a próxima música. A lista mora na memória do servidor: um tocador de verdade teria banco, contas e direitos autorais a respeitar.
