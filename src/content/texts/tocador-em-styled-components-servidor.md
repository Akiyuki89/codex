> [!definicao]
>
> **Renderizar no servidor** é mandar o HTML pronto, para a pessoa ver a página antes de o JavaScript chegar. Com Styled Components falta um cuidado: o CSS também nasce durante a montagem. Se ele não for junto, a página aparece **sem roupa** e se veste na frente de todos.

> [!analogia] O manequim da vitrine
>
> A loja não leva o manequim nu para a vitrine e veste a roupa com a rua olhando. Ele é arrumado **lá dentro** e sai pronto. De manhã, quando o vendedor chega, só confere os botões. O vendedor é o JavaScript: ele assume a página, sem vestir de novo.

```animacao
manequim-da-vitrine-styled
```

## A página

```tsx servidor/pagina.tsx
import { renderToString } from 'react-dom/server'
import { ServerStyleSheet } from 'styled-components'
import type { Tema } from '../src/estilo/temas.ts'
import type { Faixa } from '../src/nucleo/fila.ts'
import { criarTocador, type Som } from '../src/nucleo/tocador.ts'
import { Tela } from '../src/telas/Tela.tsx'

/** No servidor não há som. A porta é atendida por quem não faz nada. */
const mudo: Som = { tocar: async () => {}, pausar() {}, irPara() {}, quandoAndar() {}, quandoAcabar() {} }

/** O HTML já sai pintado: o estilo usado por esta página vai junto, no topo. */
export function montarPagina({ faixas, tema, nonce }: { faixas: Faixa[]; tema: Tema; nonce: string }) {
  const folha = new ServerStyleSheet({ nonce })
  try {
    const corpo = renderToString(folha.collectStyles(<Tela tocador={criarTocador(mudo, faixas)} temaInicial={tema} />))
    const dados = JSON.stringify({ faixas, tema }).replaceAll('<', '\\u003c')
    return `<!doctype html>
<html lang="pt-BR" data-tema="${tema}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta property="csp-nonce" nonce="${nonce}">
<title>Tocador</title>
${folha.getStyleTags()}
</head>
<body><div id="app">${corpo}</div>
<script id="dados" type="application/json">${dados}</script>
<script type="module" src="/navegador.js"></script>
</body></html>`
  } finally {
    folha.seal()
  }
}
```

- **`collectStyles`** embrulha a tela e anota cada regra usada. **`getStyleTags`** devolve tudo numa etiqueta `<style>` para o topo da página.
- **`seal`** no `finally` encerra a folha mesmo quando a montagem falha. Sem isso, um erro por página acumula memória num servidor que fica meses ligado.
- **`mudo`** atende a porta `Som`. Servidor não tem caixa de som, e o núcleo nem percebe.
- **`replaceAll('<', …)`** impede que uma música chamada `</script>` feche a etiqueta e vire programa.

## O servidor

```tsx servidor/servidor.tsx
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { ehTema } from '../src/estilo/temas.ts'
import { faixas, melodia } from './faixas.ts'
import { montarPagina } from './pagina.tsx'

const fila = faixas(Number(process.env.FAIXAS ?? 60))
const programa = readFileSync(new URL('./navegador.js', import.meta.url))

const servidor = createServer((pedido, resposta) => {
  const caminho = new URL(pedido.url ?? '/', 'http://interno').pathname
  if (caminho === '/') {
    const nonce = randomBytes(16).toString('base64')
    const guardado = /(?:^|; )tema=(\w+)/.exec(pedido.headers.cookie ?? '')?.[1]
    resposta.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      // Estilo e programa só entram com a senha desta resposta.
      'content-security-policy': `default-src 'self'; style-src 'nonce-${nonce}'; style-src-attr 'unsafe-inline'; base-uri 'none'; object-src 'none'`,
    })
    return resposta.end(montarPagina({ faixas: fila, tema: ehTema(guardado) ? guardado : 'sistema', nonce }))
  }
  if (caminho === '/navegador.js') return resposta.writeHead(200, { 'content-type': 'text/javascript' }).end(programa)
  const faixa = fila.find(({ id }) => caminho === `/som/${id}.wav`)
  if (faixa) return resposta.writeHead(200, { 'content-type': 'audio/wav' }).end(melodia(faixa))
  resposta.writeHead(404).end()
})

servidor.listen(Number(process.env.PORT ?? 4000), '127.0.0.1', () => {
  const endereco = servidor.address()
  if (typeof endereco === 'object') console.log(`Tocador em http://127.0.0.1:${endereco?.port}`)
})
process.on('SIGTERM', () => servidor.close())
```

O cabeçalho `content-security-policy` diz ao navegador o que ele pode aceitar. A **senha** (*nonce*) muda a cada resposta. Um `<style>` colocado por um invasor não sabe a senha e é ignorado.

O Styled Components também cria `<style>` no navegador, então ele precisa da senha. Ele a procura na `<meta property="csp-nonce">`. Quando tiramos essa linha, a página parou de receber as regras novas, e três testes falharam.

`style-src-attr 'unsafe-inline'` libera só o atributo `style`, usado para o tom da capa. É uma concessão, e vale saber que está ali.

## As músicas de mentira

```ts servidor/faixas.ts
import type { Faixa } from '../src/nucleo/fila.ts'

const nomes = ['Café na varanda', 'Trem das onze e meia', 'Chuva de janeiro', 'Bicicleta azul', 'Domingo sem pressa', 'Farol da ilha']
const artistas = ['Os Vizinhos', 'Dona Lua', 'Trio Quintal']

export const faixas = (quantas: number): Faixa[] =>
  Array.from({ length: quantas }, (_, i) => ({
    id: String(i + 1),
    titulo: i < nomes.length ? nomes[i]! : `${nomes[i % nomes.length]} nº ${Math.floor(i / nomes.length) + 1}`,
    artista: artistas[i % artistas.length]!,
    segundos: 8 + (i % 5),
    tom: (i * 47) % 360,
  }))

const RITMO = 8000

/** Uma melodia curta em WAV, diferente para cada faixa, sem depender de arquivo de música. */
export function melodia({ tom, segundos }: Faixa): Buffer {
  const total = RITMO * segundos
  const wav = Buffer.alloc(44 + total * 2)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + total * 2, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20) // PCM
  wav.writeUInt16LE(1, 22) // um canal
  wav.writeUInt32LE(RITMO, 24)
  wav.writeUInt32LE(RITMO * 2, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(total * 2, 40)
  const escala = [0, 2, 4, 7, 9]
  for (let i = 0; i < total; i++) {
    const nota = Math.floor((i / RITMO) * 3)
    const frequencia = 220 * 2 ** (escala[(nota * 7 + tom) % escala.length]! / 12)
    const volume = 1 - ((i / RITMO) * 3 - nota)
    wav.writeInt16LE(Math.round(Math.sin((2 * Math.PI * frequencia * i) / RITMO) * volume * 8000), 44 + i * 2)
  }
  return wav
}
```

## O navegador assume

```tsx src/navegador/entrada.tsx
import { hydrateRoot } from 'react-dom/client'
import type { Tema } from '../estilo/temas.ts'
import type { Faixa } from '../nucleo/fila.ts'
import { criarTocador } from '../nucleo/tocador.ts'
import { Tela } from '../telas/Tela.tsx'
import { somDoNavegador } from './som-do-navegador.ts'

const { faixas, tema } = JSON.parse(document.querySelector('#dados')!.textContent!) as { faixas: Faixa[]; tema: Tema }

hydrateRoot(document.querySelector('#app')!, <Tela tocador={criarTocador(somDoNavegador(), faixas)} temaInicial={tema} />)
```

`hydrateRoot` monta a mesma tela e **confere** com o HTML que já estava lá. Se as classes baterem, só liga os botões.

## Quando as classes não batem

O nome de cada classe depende da **ordem em que as peças são criadas**. Fizemos uma experiência: um arquivo que só existe no navegador criou uma peça antes das outras. Todos os nomes andaram uma casa, e o React reclamou de quase toda a página:

```text
+  className="sc-hKFvXS hvoiyc"
-  className="sc-dlnkXd fJosCB"
```

A regra é simples de dizer: **servidor e navegador importam a mesma tela, na mesma ordem**. Por isso a entrada não cria nenhuma peça. Em projetos com Next.js, o plugin do compilador dá um nome fixo a cada peça, baseado no arquivo, e o problema some. Aqui usamos o esbuild, que não tem esse plugin, e um teste vigia.

## Construir

```js ferramentas/construir.js
import { gzipSync } from 'node:zlib'
import { readFileSync, rmSync } from 'node:fs'
import { build } from 'esbuild'

const desenvolvimento = process.argv.includes('--desenvolvimento')
const comum = {
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': JSON.stringify(desenvolvimento ? 'development' : 'production') },
}

rmSync('dist', { recursive: true, force: true })
await build({ ...comum, entryPoints: { navegador: 'src/navegador/entrada.tsx' }, outdir: 'dist', minify: !desenvolvimento })
await build({ ...comum, entryPoints: { servidor: 'servidor/servidor.tsx' }, outdir: 'dist', platform: 'node', packages: 'external' })

const programa = readFileSync('dist/navegador.js')
console.log(`navegador.js: ${programa.length} bytes, ${gzipSync(programa).length} com gzip`)
```

`packages: 'external'` deixa React e Styled Components fora do pacote do servidor, onde o Node.js já os encontra.

> [!nao] Guardar o tema só no `localStorage`
>
> O servidor não enxerga o `localStorage`. Ele manda a página clara, o JavaScript chega, lê “escuro” e troca. A pessoa vê um **clarão** toda vez que abre o site à noite. O cookie viaja com o pedido e resolve.

> [!atencao] O estilo não fica guardado
>
> O CSS vai **dentro do HTML**, em toda página, e o navegador não consegue guardá-lo como faz com um arquivo `.css`. Na nossa tela são poucos KB. Num site com muitas páginas parecidas, um arquivo separado ganha.
