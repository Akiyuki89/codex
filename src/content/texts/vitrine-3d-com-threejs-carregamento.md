> [!definicao]
>
> No **carregamento progressivo**, a página mostra primeiro uma versão leve e troca pela detalhada depois. A pessoa já está girando a peça enquanto o resto chega.

> [!analogia] O retratista da praça
>
> O desenhista faz primeiro cinco riscos: cabeça, ombros, queixo. Em dez segundos você **já se reconhece**. Depois vêm os olhos, o cabelo, a sombra do nariz. Se chover no meio, você leva um desenho incompleto, e não uma folha em branco.

```animacao
cinco-riscos-threejs
```

## Modelar com um perfil que gira

Quase tudo nesta luminária é redondo. Basta desenhar **meio contorno** e girar, como barro num torno. O Three.js chama isso de `LatheGeometry`.

```ts ferramentas/luminaria.ts
import { CatmullRomCurve3, Group, LatheGeometry, Mesh, MeshStandardMaterial, SphereGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three'

/** Três versões da mesma peça. O número é quantas voltas de fatias cada parte tem. */
export const detalhes = { simples: 16, media: 48, completa: 192 } as const

const pontos = (lista: number[][]) => lista.map(([x, y]) => new Vector2(x, y))

/** Um perfil girado, como barro num torno. Vai de baixo para cima: ao contrário, a peça sai do avesso. */
function tornear(perfil: number[][], voltas: number) {
  const curva = new CatmullRomCurve3(perfil.map(([x, y]) => new Vector3(x, y, 0)), false, 'catmullrom', 0.1)
  return new LatheGeometry(pontos(curva.getPoints(Math.round(voltas / 2)).map((p) => [Math.max(p.x, 0), p.y])), voltas)
}

/** Frisos na cúpula: só existem de verdade na versão completa. */
function frisar(geometria: BufferGeometry, fundura: number) {
  const p = geometria.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const escala = 1 + fundura * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 24)
    p.setXYZ(i, p.getX(i) * escala, p.getY(i), p.getZ(i) * escala)
  }
  geometria.computeVertexNormals()
  return geometria
}

export function luminaria(voltas: number): Group {
  const parte = (nome: string, geometria: BufferGeometry) => {
    const malha = new Mesh(geometria, new MeshStandardMaterial({ name: nome }))
    malha.name = nome
    return malha
  }
  const haste = new CatmullRomCurve3([[0, 0.05], [-0.06, 0.25], [-0.04, 0.5], [0.12, 0.66], [0.26, 0.62]].map(([x, y]) => new Vector3(x, y, 0)))
  const cupula = parte('cupula', frisar(tornear([[0.02, 0.08], [0.1, 0.03], [0.165, -0.06], [0.17, -0.06], [0.11, 0.04], [0.05, 0.09], [0, 0.1]], voltas), voltas > 100 ? 0.018 : 0))
  const lampada = parte('lampada', new SphereGeometry(0.045, voltas / 2, voltas / 4))
  cupula.position.set(0.28, 0.55, 0)
  lampada.position.set(0.28, 0.54, 0)
  return new Group().add(
    parte('base', tornear([[0, 0], [0.15, 0], [0.15, 0.01], [0.13, 0.03], [0.03, 0.05], [0, 0.05]], voltas)),
    parte('haste', new TubeGeometry(haste, voltas, 0.012, Math.max(6, voltas / 8))),
    cupula,
    lampada,
  )
}
```

O número de voltas decide quantas fatias a peça tem. Com 16, a borda mostra cantos. Com 192, aparecem até os frisos da cúpula.

```ts ferramentas/modelar.ts
import { mkdirSync, writeFileSync } from 'node:fs'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { detalhes, luminaria } from './luminaria.ts'

// O exportador foi feito para o navegador. Esta é a única peça que falta no Node.js.
globalThis.FileReader ??= class {
  result: ArrayBuffer | null = null
  onloadend: (() => void) | null = null
  readAsArrayBuffer(blob: Blob) {
    void blob.arrayBuffer().then((dados) => {
      this.result = dados
      this.onloadend?.()
    })
  }
} as unknown as typeof FileReader

mkdirSync('publico/modelos', { recursive: true })
for (const [nome, voltas] of Object.entries(detalhes)) {
  const glb = (await new GLTFExporter().parseAsync(luminaria(voltas), { binary: true })) as ArrayBuffer
  writeFileSync(`publico/modelos/${nome}.glb`, new Uint8Array(glb))
  console.log(`${nome}.glb: ${Math.round(glb.byteLength / 1024)} KB`)
}
```

```text saída
simples.glb: 24 KB
media.glb: 135 KB
completa.glb: 2013 KB
```

No seu projeto, o modelo provavelmente virá de alguém que usa o Blender. O formato pode ser o mesmo: **glTF**, na versão compactada `.glb`. Peça os três níveis, com os **mesmos nomes** nas partes. É pelo nome que o código sabe o que pintar.

## Trocar sem susto

```ts src/cena/luminaria.ts
import { Mesh, SpotLight, type Object3D } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Escolha } from '../nucleo/produto.ts'
import { criarMateriais, vestir } from './materiais.ts'
import type { Palco } from './palco.ts'

const carregador = new GLTFLoader()
export const carregarModelo = async (nome: string) => (await carregador.loadAsync(`modelos/${nome}.glb`)).scene

/** Põe a luminária no palco: a simples primeiro, a completa quando chegar. */
export function criarLuminaria(palco: Palco) {
  const materiais = criarMateriais()
  const facho = new SpotLight('#ffcf8a', 0, 2, 0.75, 0.6)
  facho.position.set(0.28, 0.54, 0)
  facho.target.position.set(0.3, 0, 0)
  palco.cena.add(facho, facho.target)
  let modelo: Object3D | null = null

  return {
    escolher(escolha: Escolha) {
      materiais.aplicar(escolha)
      facho.intensity = escolha.acesa ? 6 : 0
      palco.pedirQuadro()
    },
    async carregar(nome: string) {
      const novo = vestir(await carregarModelo(nome), materiais)
      // Prepara na placa de vídeo antes de aparecer, para a troca não travar a tela.
      await palco.renderizador.compileAsync(novo, palco.camera, palco.cena)
      if (modelo) {
        // Os materiais são compartilhados com o modelo novo. Só as formas antigas vão embora.
        modelo.traverse((parte) => parte instanceof Mesh && parte.geometry.dispose())
        modelo.removeFromParent()
      }
      palco.cena.add((modelo = novo))
      palco.pedirQuadro()
    },
  }
}
```

A ordem dentro de `carregar` é o segredo:

1. Baixa o modelo novo, com o antigo ainda na tela.
2. `compileAsync` prepara os programas da placa de vídeo com antecedência.
3. Joga fora as formas antigas.
4. Coloca a peça nova e pede um desenho.

Se o passo 1 falhar, os outros não acontecem. A peça simples fica onde estava.

## A foto sai da mesma cena

```ts ferramentas/fotografar.ts
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { acabamentos, cores } from '../src/nucleo/produto.ts'
import { servir } from './servir.ts'

/** As fotos saem da própria cena: quem não vê o 3D vê o mesmo produto. */
const { endereco, fechar } = await servir()
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--enable-unsafe-swiftshader'] })
const aba = await navegador.newPage({ viewport: { width: 1200, height: 900 } })
await aba.goto(endereco)
await aba.locator('body[data-modo="3d"]').waitFor({ timeout: 60_000 })
await aba.waitForLoadState('networkidle')

mkdirSync('publico/fotos', { recursive: true })
for (const cor of Object.keys(cores)) {
  for (const acabamento of Object.keys(acabamentos)) {
    const base64 = await aba.evaluate((valores) => {
      for (const valor of valores) document.querySelector<HTMLInputElement>(`[value=${valor}]`)!.checked = true
      document.querySelector('#escolhas')!.dispatchEvent(new Event('change'))
      // A troca agendou um desenho. Este pedido entra logo atrás, no mesmo quadro.
      return new Promise<string>((pronto) => requestAnimationFrame(() => pronto(document.querySelector<HTMLCanvasElement>('#palco')!.toDataURL('image/webp', 0.82))))
    }, [cor, acabamento])
    const dados = Buffer.from(base64.split(',')[1]!, 'base64')
    writeFileSync(`publico/fotos/${cor}-${acabamento}.webp`, dados)
    console.log(`${cor}-${acabamento}.webp: ${Math.round(dados.length / 1024)} KB`)
  }
}
await navegador.close()
fechar()
```

As seis fotos têm de 6 a 11 KB. Mudou a luz ou o modelo? `npm run tudo` refaz todas, e elas nunca ficam diferentes do 3D.

## O defeito que parecia luz ruim

A primeira versão da luminária saiu apagada, com um risco estranho no centro da base. Mexemos na luz e na sombra. Não era isso. O perfil estava desenhado **de cima para baixo**, e a peça nasceu do avesso.

Cada triângulo tem frente e verso, e o Three.js só pinta a frente. Do avesso, o que se via era a parede de dentro da cúpula, com a de fora fazendo sombra nela.

O olho quase aceita. A conta, não: numa peça virada para fora, a soma dos volumes dos triângulos dá positivo. Isso virou [um teste](/conceitos/vitrine-3d-com-threejs-testes-e-entrega).

> [!nao] Um spinner no lugar da peça
>
> A rodinha girando diz “espere” e não mostra nada. A foto mostra o produto. A peça simples já deixa girar. Guarde o aviso de espera para um texto pequeno, ao lado.

> [!atencao] Arquivos menores ainda
>
> O glTF aceita compressão de formas, com Draco ou Meshopt, e de imagens, com KTX2. Um arquivo de 2 MB costuma encolher bastante. O custo é um decodificador a mais para baixar. Não medimos aqui, porque a versão simples já resolveu a espera.
