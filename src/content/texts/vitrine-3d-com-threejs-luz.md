> [!definicao]
>
> **Luz** é o que faz a peça parecer sólida. **Material** é como cada superfície responde a ela. **Sombra** é o que prende a peça no chão.

> [!analogia] O fotógrafo de joias
>
> Um anel fotografado num quarto escuro, com um único holofote, sai **preto** com um pontinho branco. O fotógrafo cerca o anel de cartolinas claras. Elas não iluminam quase nada. Servem para o ouro ter **o que refletir**.

```animacao
cartolinas-em-volta-threejs
```

## Dois números fazem o material

```ts src/cena/materiais.ts
import { Mesh, MeshStandardMaterial, type Object3D } from 'three'
import { cores, type Escolha } from '../nucleo/produto.ts'

/** Os materiais são um conjunto só. Trocar de cor muda valores, sem criar nada. */
export function criarMateriais() {
  const pintura = new MeshStandardMaterial()
  const metal = new MeshStandardMaterial({ color: '#8f8a83', roughness: 0.3, metalness: 1 })
  const vidro = new MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffd28a', roughness: 0.4 })
  const porParte: Record<string, MeshStandardMaterial> = { base: pintura, cupula: pintura, haste: metal, lampada: vidro }
  return {
    porParte,
    aplicar({ cor, acabamento, acesa }: Escolha) {
      pintura.color.set(cores[cor])
      pintura.roughness = acabamento === 'metal' ? 0.28 : 0.85
      pintura.metalness = acabamento === 'metal' ? 1 : 0
      vidro.emissiveIntensity = acesa ? 4 : 0
    },
  }
}

export function vestir(modelo: Object3D, materiais: ReturnType<typeof criarMateriais>) {
  modelo.traverse((parte) => {
    if (!(parte instanceof Mesh)) return
    ;(parte.material as MeshStandardMaterial).dispose()
    parte.material = materiais.porParte[parte.name]!
    parte.castShadow = parte.name !== 'lampada'
    parte.receiveShadow = true
  })
  return modelo
}
```

| Valor | De 0 a 1 | Na luminária |
| --- | --- | --- |
| `roughness` | De espelho a giz | 0,85 no fosco e 0,28 no metálico |
| `metalness` | De tinta a metal puro | 0 no fosco e 1 no metálico |

Existem **três** materiais para a loja toda: pintura, metal da haste e vidro. A troca de cor muda a tinta do balde. Nenhum balde novo é criado, e não há o que descartar.

## O palco

```ts src/cena/palco.ts
import { CircleGeometry, Color, DirectionalLight, Mesh, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShadowMaterial, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { criarNitidez } from '../nucleo/nitidez.ts'
import { aproximar, chegou, frente, mover, posicao, type Olhar } from '../nucleo/orbita.ts'
import { descartar } from './descartar.ts'

export type Palco = ReturnType<typeof criarPalco>

/** Câmera, luz e chão. Só desenha quando alguma coisa mudou. */
export function criarPalco(canvas: HTMLCanvasElement, { calmo = false, alcance = 0.8 } = {}) {
  const renderizador = new WebGLRenderer({ canvas, antialias: true })
  renderizador.shadowMap.enabled = true
  renderizador.shadowMap.type = PCFShadowMap
  const nitidez = criarNitidez(Math.min(devicePixelRatio, 2))

  const cena = new Scene()
  cena.background = new Color('#e9e4dc')
  const gerador = new PMREMGenerator(renderizador)
  const reflexos = gerador.fromScene(new RoomEnvironment(), 0.04)
  cena.environment = reflexos.texture
  cena.environmentIntensity = 0.5
  gerador.dispose()

  const sol = new DirectionalLight('#fff3df', 2.2)
  sol.position.set(1.5, 2.5, 1.5)
  sol.castShadow = true
  // A sombra é uma foto tirada do lugar da luz. O alcance é o tamanho do chão que cabe nela.
  sol.shadow.mapSize.setScalar(alcance > 1 ? 2048 : 1024)
  sol.shadow.normalBias = 0.01
  Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: -alcance, far: 4 + alcance * 2 })
  const chao = new Mesh(new CircleGeometry(6, 48).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.35 }))
  chao.receiveShadow = true
  cena.add(sol, chao)

  const camera = new PerspectiveCamera(35, 1, 0.1, 60)
  let olhar: Olhar = frente
  let alvo: Olhar = frente
  let agendado = 0
  let anterior = 0
  let quadros = 0
  let aberto = true
  const antesDeDesenhar: (() => void)[] = []

  function desenhar(agora: number) {
    agendado = 0
    const segundos = Math.min((agora - anterior) / 1000, 0.1)
    const seguido = anterior > 0 && segundos < 0.1
    anterior = agora
    olhar = calmo ? alvo : aproximar(olhar, alvo, segundos || 1 / 60)
    const { x, y, z } = posicao(olhar)
    camera.position.set(x, y + 0.35, z)
    camera.lookAt(0.05, 0.35, 0)
    for (const ajustar of antesDeDesenhar) ajustar()
    renderizador.render(cena, camera)
    quadros++
    const nova = seguido ? nitidez.quadro(segundos * 1000) : null
    if (nova) renderizador.setPixelRatio(nova)
    if (!chegou(olhar, alvo) || nova) pedirQuadro()
    else anterior = 0
  }
  function pedirQuadro() {
    if (aberto) agendado ||= requestAnimationFrame(desenhar)
  }

  const medidor = new ResizeObserver(([caixa]) => {
    const { width, height } = caixa!.contentRect
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderizador.setPixelRatio(nitidez.atual())
    renderizador.setSize(width, height, false)
    pedirQuadro()
  })
  medidor.observe(canvas)

  return {
    cena,
    camera,
    renderizador,
    antesDeDesenhar,
    pedirQuadro,
    quadros: () => quadros,
    girar(movimento: Parameters<typeof mover>[1]) {
      alvo = mover(alvo, movimento)
      pedirQuadro()
    },
    desmontar() {
      aberto = false
      cancelAnimationFrame(agendado)
      medidor.disconnect()
      descartar(cena)
      reflexos.dispose()
      renderizador.dispose()
    },
  }
}
```

As partes que mais confundem:

- **`RoomEnvironment`** é uma sala imaginária, com paredes claras. São as cartolinas do fotógrafo. O `PMREMGenerator` prepara os reflexos dela para superfícies mais lisas ou mais ásperas.
- **`ShadowMaterial`** é um chão invisível, que só mostra a sombra. O fundo da página aparece sem emenda.
- **`SpotLight`**, que está em `luminaria.ts`, é o facho da lâmpada. Acende com a caixinha “Acesa”.

## A sombra é uma foto

Para saber o que está na sombra, a placa desenha a cena **do ponto de vista da luz**. O que a luz não vê fica escuro. O `alcance` diz quanto chão cabe nessa foto.

Na vitrine, 0,8 metro para cada lado basta. Na página da loja, com esse mesmo valor, as sombras saíam cortadas no meio. O alcance subiu para 4 metros, e a foto passou de 1.024 para 2.048 pontos de lado.

> [!nao] Metal que fica preto
>
> Quem põe `metalness: 1` numa cena só com luzes vê uma peça quase preta. O material está certo. Falta ambiente: um metal mostra principalmente o que está em volta dele.

> [!atencao] O que mudou nas versões novas
>
> A versão 0.188 é a usada aqui. O tipo `PCFSoftShadowMap`, que muitos tutoriais pedem, está descontinuado. Use `PCFShadowMap`. As versões do Three.js mudam nomes com frequência: leia o guia de migração antes de atualizar.
