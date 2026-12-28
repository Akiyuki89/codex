> [!definicao]
>
> O navegador recolhe sozinho a memória do JavaScript. A memória da **placa de vídeo**, não. **Descartar** é avisar que uma forma, um material ou uma imagem não vai mais ser usada.

> [!analogia] As cadeiras da festa
>
> Você aluga cinquenta cadeiras para um aniversário. A festa acaba, os convidados vão embora, e as cadeiras **continuam na sua sala**. A empresa não adivinha que acabou. No mês seguinte, outra festa e mais cinquenta. Uma hora não se passa mais pelo corredor.

```animacao
cadeiras-alugadas-threejs
```

## O descarte

```ts src/cena/descartar.ts
import { InstancedMesh, Material, Mesh, Texture, type Object3D } from 'three'

/** A placa de vídeo não tem faxineiro: o que foi enviado a ela só sai quando alguém manda. */
export function descartar(raiz: Object3D) {
  raiz.traverse((objeto) => {
    if (!(objeto instanceof Mesh)) return
    objeto.geometry.dispose()
    if (objeto instanceof InstancedMesh) objeto.dispose()
    for (const material of [objeto.material].flat() as Material[]) {
      for (const valor of Object.values(material)) if (valor instanceof Texture) valor.dispose()
      material.dispose()
    }
  })
  raiz.removeFromParent()
}
```

Remover a peça da cena não basta. `removeFromParent` tira o convidado da festa. `dispose` devolve a cadeira.

## A nitidez que se ajusta

Um celular pode ter três pontos físicos para cada ponto da página. Desenhar todos eles custa nove vezes mais do que desenhar um. O palco começa com no máximo dois e observa o tempo dos quadros.

```ts src/nucleo/nitidez.ts
/**
 * Decide quantos pontos desenhar por ponto da tela, pelo tempo dos quadros.
 * Baixa rápido, sobe devagar e desiste de subir depois de uma recaída.
 */
export function criarNitidez(maxima: number) {
  let atual = maxima
  let teto = maxima
  let lentos = 0
  let folgados = 0
  return {
    atual: () => atual,
    /** Recebe a duração de um quadro. Devolve a nova nitidez, ou null se nada muda. */
    quadro(ms: number): number | null {
      lentos = ms > 24 ? lentos + 1 : 0
      folgados = ms < 12 ? folgados + 1 : 0
      if (lentos >= 8 && atual > 0.75) {
        teto = atual - 0.25
        atual = Math.max(0.75, atual * 0.75)
      } else if (folgados >= 120 && atual * 1.25 <= teto) {
        atual *= 1.25
      } else return null
      lentos = folgados = 0
      return atual
    },
  }
}
```

O `teto` evita um vaivém irritante. Baixou a nitidez, ficou rápido, subiu de novo, ficou lento, baixou. Depois da primeira recaída, ela não volta ao valor que deu problema.

## Desenhar só quando precisa

A maioria dos exemplos de Three.js tem um laço que desenha para sempre. Num jogo, faz sentido. Numa vitrine, a pessoa passa quase o tempo todo **só olhando**.

No palco, todo desenho nasce de um `pedirQuadro`. Pedem quadro: um gesto, uma troca de cor, um modelo que chegou, uma mudança de tamanho. Quando a câmera termina o deslize, ninguém pede mais.

## O programa que mede

```ts medir/pagina.ts
import { Mesh, type MeshStandardMaterial, type Object3D } from 'three'
import { criarLoja } from '../src/cena/loja.ts'
import { carregarModelo } from '../src/cena/luminaria.ts'
import { criarMateriais, vestir } from '../src/cena/materiais.ts'
import { criarPalco } from '../src/cena/palco.ts'

const canvas = () => document.querySelector('canvas')!
const materiais = criarMateriais()
materiais.aplicar({ cor: 'barro', acabamento: 'fosco', acesa: false })

/** Desenha a cena várias vezes e devolve a mediana. Ler um ponto obriga a esperar o desenho terminar. */
function cronometrar(palco: ReturnType<typeof criarPalco>, vezes = 7) {
  const gl = palco.renderizador.getContext()
  const tempos = Array.from({ length: vezes }, () => {
    const inicio = performance.now()
    palco.renderizador.render(palco.cena, palco.camera)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    return performance.now() - inicio
  })
  return tempos.sort((a, b) => a - b)[vezes >> 1]!
}
const assentar = () => new Promise((pronto) => setTimeout(pronto, 600))

async function loja(jeito: 'uma malha por peça' | 'instâncias' | 'só as visíveis' | 'visíveis e níveis', quantas: number) {
  const palco = criarPalco(canvas(), { calmo: true, alcance: 4 })
  palco.renderizador.info.autoReset = false // soma a passada da sombra com a da cena
  const [completa, simples] = [await carregarModelo('media'), await carregarModelo('simples')]
  if (jeito === 'uma malha por peça') {
    const lado = Math.ceil(Math.sqrt(quantas))
    for (let i = 0; i < quantas; i++) {
      const copia = completa.clone()
      copia.traverse((parte) => parte instanceof Mesh && (parte.material = (parte.material as MeshStandardMaterial).clone()))
      copia.position.set(((i % lado) - lado / 2) * 0.7, 0, -Math.floor(i / lado) * 0.7)
      vestir(copia, materiais)
      palco.cena.add(copia)
    }
  } else criarLoja(palco, { perto: completa, longe: simples }, quantas, { limite: jeito === 'visíveis e níveis' ? 4 : Infinity, soVisiveis: jeito !== 'instâncias' })
  await assentar()
  const ms = cronometrar(palco)
  palco.renderizador.info.reset()
  palco.renderizador.render(palco.cena, palco.camera)
  const { calls, triangles } = palco.renderizador.info.render
  palco.desmontar()
  return { jeito, chamadas: calls, triangulos: triangles, ms: Math.round(ms) }
}

/** Troca a peça muitas vezes. Sem descarte, cada troca deixa a anterior na placa de vídeo. */
async function trocas(descarta: boolean, vezes: number) {
  const palco = criarPalco(canvas(), { calmo: true })
  let atual: Object3D | null = null
  for (let i = 0; i < vezes; i++) {
    const novo = vestir(await carregarModelo('media'), materiais)
    if (atual && descarta) atual.traverse((parte) => parte instanceof Mesh && parte.geometry.dispose())
    atual?.removeFromParent()
    palco.cena.add((atual = novo))
    palco.renderizador.render(palco.cena, palco.camera)
  }
  const formasNaPlaca = palco.renderizador.info.memory.geometries
  palco.desmontar()
  return { descarta, trocas: vezes, formasNaPlaca, depoisDeDesmontar: palco.renderizador.info.memory.geometries }
}

/** Quantos quadros a página desenha em três segundos sem ninguém mexer. */
async function parada(semParar: boolean) {
  const palco = criarPalco(canvas())
  await assentar()
  const antes = palco.quadros()
  let ligado = true
  const repetir = () => {
    palco.pedirQuadro()
    if (ligado) requestAnimationFrame(repetir)
  }
  if (semParar) repetir()
  await new Promise((pronto) => setTimeout(pronto, 3000))
  ligado = false
  const quadros = palco.quadros() - antes
  palco.desmontar()
  return { semParar, quadrosEm3s: quadros }
}

Object.assign(globalThis, { loja, trocas, parada })
document.body.dataset.pronto = 'sim'
```

O Three.js conta tudo em `renderer.info`: ordens de desenho, triângulos e formas guardadas. O `readPixels` está ali por um motivo: `render` só **entrega** o trabalho. Ler um ponto da imagem obriga a esperar que ele termine.

```ts medir/medir.ts
import { rmSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { servir } from '../ferramentas/servir.ts'

await build({ entryPoints: ['medir/pagina.ts'], outfile: 'dist/medir.js', bundle: true, format: 'esm', minify: true })
writeFileSync('dist/medir.html', '<!doctype html><body><canvas style="width:960px;height:720px"></canvas><script type="module" src="medir.js"></script>')
const { endereco, fechar } = await servir()
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--enable-unsafe-swiftshader'] })

/** Cada medida começa numa aba limpa. */
async function naAba<T>(chamada: string): Promise<T> {
  const aba = await navegador.newPage({ viewport: { width: 1200, height: 900 } })
  await aba.goto(`${endereco}medir.html`)
  await aba.locator('body[data-pronto]').waitFor()
  const resultado = await aba.evaluate<T>(chamada)
  await aba.close()
  return resultado
}

console.log('400 luminárias, 960 por 720, desenho por software')
console.table([
  await naAba(`loja('uma malha por peça', 400)`),
  await naAba(`loja('instâncias', 400)`),
  await naAba(`loja('só as visíveis', 400)`),
  await naAba(`loja('visíveis e níveis', 400)`),
])
console.table([await naAba('trocas(false, 50)'), await naAba('trocas(true, 50)')])
console.table([await naAba('parada(true)'), await naAba('parada(false)')])

/** Quanto demora para a peça aparecer numa rede de 1,6 megabit por segundo. */
async function chegada(modelo: 'simples' | 'completa') {
  const aba = await navegador.newPage({ viewport: { width: 1200, height: 900 } })
  const cdp = await aba.context().newCDPSession(aba)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 94_000 })
  if (modelo === 'completa') await aba.route('**/simples.glb', (rota) => rota.continue({ url: `${endereco}modelos/completa.glb` }))
  const inicio = performance.now()
  await aba.goto(endereco, { waitUntil: 'commit' })
  await aba.waitForFunction(() => document.querySelector<HTMLImageElement>('#foto')?.naturalWidth)
  const foto = performance.now() - inicio
  await aba.locator('body[data-modo="3d"]').waitFor({ timeout: 60_000 })
  const peca = performance.now() - inicio
  await aba.close()
  return { primeiro: modelo, fotoEmMs: Math.round(foto), pecaEmMs: Math.round(peca) }
}
console.log('Rede de 1,6 Mb/s com 150 ms de espera')
console.table([await chegada('completa'), await chegada('simples')])

await navegador.close()
fechar()
for (const nome of ['medir.html', 'medir.js']) rmSync(`dist/${nome}`)
```

A primeira tabela da saída é a das luminárias, que já vimos [no artigo da loja](/conceitos/vitrine-3d-com-threejs-loja). Depois dela vêm estas:

```text npm run medir
┌─────────┬──────────┬────────┬───────────────┬───────────────────┐
│ (index) │ descarta │ trocas │ formasNaPlaca │ depoisDeDesmontar │
├─────────┼──────────┼────────┼───────────────┼───────────────────┤
│ 0       │ false    │ 50     │ 202           │ 188               │
│ 1       │ true     │ 50     │ 6             │ 0                 │
└─────────┴──────────┴────────┴───────────────┴───────────────────┘
┌─────────┬──────────┬─────────────┐
│ (index) │ semParar │ quadrosEm3s │
├─────────┼──────────┼─────────────┤
│ 0       │ true     │ 180         │
│ 1       │ false    │ 0           │
└─────────┴──────────┴─────────────┘
Rede de 1,6 Mb/s com 150 ms de espera
┌─────────┬────────────┬──────────┬──────────┐
│ (index) │ primeiro   │ fotoEmMs │ pecaEmMs │
├─────────┼────────────┼──────────┼──────────┤
│ 0       │ 'completa' │ 359      │ 14690    │
│ 1       │ 'simples'  │ 360      │ 4741     │
└─────────┴────────────┴──────────┴──────────┘
```

Veja a coluna `depoisDeDesmontar`. Mesmo fechando a cena inteira, mais de 180 formas continuaram lá. Elas já tinham saído da cena, e ninguém mais sabia onde estavam.

As contagens de ordens e triângulos se repetiram em todas as rodadas. Os tempos variaram com a máquina ocupada: a loja com uma malha por peça levou de 345 a 555 ms por quadro.

> [!nao] Otimizar pelo tempo de uma máquina só
>
> Os milissegundos desta página são de um computador sem placa de vídeo. Eles servem para comparar um jeito com o outro. Para saber se a vitrine está boa, abra num celular comum, de uns três anos atrás, e gire a peça.

> [!atencao] Dos 4,7 segundos, o que sobra?
>
> Quase tudo é o próprio Three.js, com 163 KB comprimidos, e a preparação da cena. Dá para adiantar o download com `modulepreload` na página. A troca é justa só quando a maioria das pessoas usa o 3D.
