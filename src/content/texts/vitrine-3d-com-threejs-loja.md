> [!definicao]
>
> Uma **chamada de desenho** é uma ordem do processador para a placa de vídeo: “desenhe esta forma, com este material”. **Instâncias** são cópias desenhadas numa ordem só. **Nível de detalhe** é usar a versão simples para quem está longe.

> [!analogia] A plateia do filme
>
> Uma cena de cinema mostra um estádio cheio. Nas primeiras fileiras há gente de verdade. Lá no fundo são **bonecos de papelão**, e ninguém nota. Quem ficaria atrás da câmera nem foi chamado. E o diretor não chama um por um: pega o megafone e diz “todos de pé”.

```animacao
plateia-de-papelao-threejs
```

## A loja

```ts src/cena/loja.ts
import { Color, Frustum, Group, InstancedMesh, Matrix4, Mesh, Sphere, Vector3, type MeshStandardMaterial, type Object3D } from 'three'
import { cores } from '../nucleo/produto.ts'
import { criarMateriais } from './materiais.ts'
import type { Palco } from './palco.ts'

const tons = Object.values(cores).map((cor) => new Color(cor))

/** As partes de um modelo, prontas para serem repetidas. */
const partes = (modelo: Object3D) => {
  const lista: Mesh[] = []
  modelo.traverse((parte) => parte instanceof Mesh && lista.push(parte))
  return lista
}

/**
 * Uma loja com muitas luminárias. Cada parte de cada nível é desenhada numa chamada só.
 * Antes de cada desenho, quem está fora da tela sai da fila e quem está longe vai para o nível simples.
 */
export function criarLoja(palco: Palco, { perto, longe }: { perto: Object3D; longe: Object3D }, quantas: number, { limite = 4, soVisiveis = true } = {}) {
  const materiais = criarMateriais()
  materiais.aplicar({ cor: 'barro', acabamento: 'fosco', acesa: false })
  materiais.porParte.base!.color.set('#ffffff') // a cor de cada uma vem da instância
  const grupo = new Group()
  const niveis = [perto, longe].map((modelo, nivel) =>
    partes(modelo).map((parte) => {
      const malha = new InstancedMesh(parte.geometry, materiais.porParte[parte.name] as MeshStandardMaterial, quantas)
      malha.name = parte.name
      malha.userData.encaixe = parte.matrix.clone()
      malha.frustumCulled = false // a conta de quem aparece é feita aqui, uma a uma
      malha.castShadow = nivel === 0 && parte.name !== 'lampada' // sombra de longe ninguém repara
      malha.receiveShadow = true
      grupo.add(malha)
      return malha
    }),
  )
  const lado = Math.ceil(Math.sqrt(quantas))
  const lugares = Array.from({ length: quantas }, (_, i) => new Vector3(((i % lado) - lado / 2) * 0.7, 0, -Math.floor(i / lado) * 0.7))
  const matriz = new Matrix4()
  const tela = new Frustum()
  const corpo = new Sphere(new Vector3(), 0.6) // cabe uma luminária e a sombra dela

  function distribuir() {
    const { camera } = palco
    camera.updateMatrixWorld()
    tela.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const contagem = [0, 0]
    for (const [i, lugar] of lugares.entries()) {
      corpo.center.copy(lugar)
      if (soVisiveis && !tela.intersectsSphere(corpo)) continue
      const nivel = lugar.distanceTo(camera.position) < limite ? 0 : 1
      const vaga = contagem[nivel]!++
      for (const malha of niveis[nivel]!) {
        malha.setMatrixAt(vaga, matriz.makeTranslation(lugar).multiply(malha.userData.encaixe as Matrix4))
        if (malha.name === 'base' || malha.name === 'cupula') malha.setColorAt(vaga, tons[i % tons.length]!)
      }
    }
    for (const [nivel, malhas] of niveis.entries()) {
      for (const malha of malhas) {
        malha.count = contagem[nivel]!
        malha.instanceMatrix.needsUpdate = true
        if (malha.instanceColor) malha.instanceColor.needsUpdate = true
      }
    }
  }

  palco.cena.add(grupo)
  palco.antesDeDesenhar.push(distribuir)
  palco.pedirQuadro()
}
```

Antes de cada desenho, a função `distribuir` olha as quatrocentas luminárias e responde duas perguntas sobre cada uma:

1. **Aparece na tela?** Se não, fica fora da fila.
2. **Está a menos de 4 metros?** Se sim, usa a forma média. Se não, a simples.

Depois ela escreve posição e cor nas primeiras vagas de cada nível e avisa quantas valem, com `malha.count`.

```ts src/pagina/loja.ts
import { criarLoja } from '../cena/loja.ts'
import { carregarModelo } from '../cena/luminaria.ts'
import { criarPalco } from '../cena/palco.ts'
import { ligarGestos } from './gestos.ts'

const canvas = document.querySelector<HTMLCanvasElement>('#palco')!
try {
  const palco = criarPalco(canvas, { calmo: matchMedia('(prefers-reduced-motion: reduce)').matches, alcance: 4 })
  const [perto, longe] = await Promise.all([carregarModelo('media'), carregarModelo('simples')])
  criarLoja(palco, { perto, longe }, 400)
  ligarGestos(canvas, palco.girar)
  document.body.dataset.modo = '3d'
} catch {
  document.querySelector('#aviso')!.textContent = 'Este aparelho não mostra 3D. As fotos estão na página da luminária.'
}
```

```html publico/loja.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>A loja inteira</title>
    <link rel="stylesheet" href="estilo.css" />
  </head>
  <body data-modo="foto">
    <h1>A loja inteira</h1>
    <div class="vitrine">
      <canvas id="palco" tabindex="0" role="img" aria-label="Loja com quatrocentas luminárias. Setas giram, mais e menos aproximam."></canvas>
    </div>
    <p id="aviso" role="status"></p>
    <p><a href="./">Voltar para a luminária</a></p>
    <script type="module" src="loja.js"></script>
  </body>
</html>
```

## A surpresa

Instâncias são o conselho mais repetido sobre Three.js. Nós seguimos, medimos e **piorou**.

| Jeito, com 400 luminárias | Ordens de desenho | Triângulos | Tempo de um quadro |
| --- | --- | --- | --- |
| Uma malha por peça | 803 | 1.276.800 | 345 ms |
| Instâncias | 8 | 4.358.448 | 686 ms |
| Instâncias, só as visíveis | 8 | 2.015.808 | 425 ms |
| Visíveis e dois níveis | 12 | 311.616 | 127 ms |

O que aconteceu na segunda linha? Com malhas separadas, o Three.js confere **uma por uma** e pula as que estão fora da tela. Com instâncias, o grupo é uma coisa só. Ou vai tudo, ou não vai nada. Foram 8 ordens para desenhar a loja inteira, inclusive o que ninguém via.

A terceira linha devolve a conferência. A quarta resolve o resto: longe, uma cúpula de 16 fatias parece igual a uma de 48. E a sombra distante não é desenhada.

> [!atencao] Numa placa de vídeo de verdade
>
> Aqui o processador faz o desenho, e cada triângulo pesa. Uma placa de vídeo engole triângulos com folga, e o que atrasa são as **ordens**. Lá, a segunda linha pode ganhar da primeira. As duas contagens importam, e o jeito de saber qual manda é medir no aparelho de quem compra.

> [!nao] Trocar de nível bem na divisa
>
> Uma peça a exatos 4 metros pode ficar piscando entre os dois níveis quando a câmera treme. Se isso aparecer, use duas distâncias: vira simples depois de 4,2 metros e só volta à média antes de 3,8.
