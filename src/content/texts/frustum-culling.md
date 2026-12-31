> [!definicao]
>
> O **frustum** é o pedaço de espaço que a câmera enxerga: uma pirâmide sem a ponta. **Frustum culling** é nem pedir o desenho do que está fora dela. O Three.js faz isso sozinho, com a **esfera** que envolve cada geometria. O teste custa quase nada, e poupa o pedido inteiro.

> [!analogia] A luz com sensor
>
> No corredor do prédio, a luz de cada andar só acende onde há gente. Ninguém ilumina quinze andares para uma pessoa. O sensor não reconhece quem é: só responde se **alguém passou na área**. E ele não sabe se a pessoa está atrás de uma coluna.

```animacao
luz-com-sensor-threejs
```

## Quantos são pedidos de verdade

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const forma = new THREE.BoxGeometry(0.4, 0.4, 0.4), tinta = new THREE.MeshStandardMaterial({ color: "skyblue" });
for (let i = 0; i < 400; i++) {
  const giro = (i / 400) * Math.PI * 2 * 8;
  const cubo = new THREE.Mesh(forma, tinta);
  cubo.position.set(Math.cos(giro) * (3 + i * 0.01), (i / 400) * 6 - 3, Math.sin(giro) * (3 + i * 0.01));
  cena.add(cubo);
}
const contar = (nome) => {
  camera.updateMatrixWorld();
  renderer.render(cena, camera);
  console.log(nome.padEnd(24), renderer.info.render.calls, "pedidos");
};
camera.position.set(0, 0, 0.01);
camera.lookAt(0, 0, -1);
contar("no meio, olhando reto");
cena.traverse((objeto) => { objeto.frustumCulled = false; });
contar("sem o descarte");
cena.traverse((objeto) => { objeto.frustumCulled = true; });
```

No console:

```text console
no meio, olhando reto    82 pedidos
sem o descarte           400 pedidos
```

A câmera está no centro de um anel de cubos. Com o descarte ligado, só os da frente viram pedido. Sem ele, os que estão **atrás da câmera** também vão, para nada.

## Quando atrapalha: o objeto some

O teste usa a esfera da geometria **parada**. Se algo muda a forma sem avisar, a esfera fica errada, e o objeto desaparece com metade dele ainda na tela:

| Causa | Conserto |
| --- | --- |
| Vértices movidos no shader | `malha.frustumCulled = false` |
| Você mudou a lista de posições | `geometry.computeBoundingSphere()` |
| Partículas que se espalham | `frustumCulled = false`, ou uma esfera grande à mão |
| `InstancedMesh` com cópias movidas | `computeBoundingSphere()` dele |

## Quando não ajuda: a malha gigante

Um terreno ou uma cidade em **uma** malha só está sempre à vista. A placa processa todos os vértices, inclusive os de trás. Divida em quadrados, e cada um passa a ser testado:

```js blocos.js
import * as THREE from "three";

const camera = new THREE.PerspectiveCamera(50, 1.6, 0.1, 100);
camera.position.set(0, 2, 0);
camera.updateMatrixWorld();
const vista = new THREE.Frustum().setFromProjectionMatrix(
  new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
);
for (const cortes of [1, 4, 10, 20]) {
  const lado = 100 / cortes;
  let dentro = 0;
  for (let x = 0; x < cortes; x++) for (let z = 0; z < cortes; z++) {
    const caixa = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3((x + 0.5) * lado - 50, 0, (z + 0.5) * lado - 50), new THREE.Vector3(lado, 1, lado),
    );
    if (vista.intersectsBox(caixa)) dentro++;
  }
  const parte = (dentro / cortes ** 2) * 100;
  console.log(`${String(cortes ** 2).padStart(3)} blocos: ${String(dentro).padStart(3)} pedidos, ${parte.toFixed(0)}% do terreno`);
}
```

```bash
node blocos.js
```

```text saída
  1 blocos:   1 pedidos, 100% do terreno
 16 blocos:   6 pedidos, 38% do terreno
100 blocos:  26 pedidos, 26% do terreno
400 blocos:  90 pedidos, 23% do terreno
```

Mais blocos, menos terreno à toa e mais pedidos. O ponto bom fica no **meio**: de 16 a 100 blocos, na maioria das cenas.

Esse `Frustum` também serve para a sua lógica: não calcule a animação de um inimigo que ninguém está vendo.

## O que está atrás da parede

Isso se chama **occlusion culling**, e o Three.js **não** faz sozinho. Os móveis do quarto ao lado são pedidos, desenhados e depois cobertos pela parede. As saídas:

```ramos
O que tampa a visão?
Um prédio com quartos -> esconda o quarto inteiro com visible = false, conforme a porta
Uma cidade vista da rua -> neblina, e far menor
Poucos objetos enormes e caros -> occlusionTest, no WebGPURenderer
Nada tampa: campo aberto -> LOD
```

Dividir a casa em **setores** e ligar só o atual e os vizinhos é antigo, manual e muito eficiente.

A ordem ajuda também. O Three.js desenha os opacos do mais perto para o mais longe, e a placa pula os pixels já cobertos. O pedido acontece, mas a **pintura** cara não.

## O `far` faz parte

O fundo da pirâmide é o `far` da câmera. Reduzi-lo de 1.000 para 100 descarta tudo o que está além, sem uma linha de código a mais. Com uma neblina que termina antes, ninguém vê o corte.

> [!nao] Pus `frustumCulled = false` em tudo para parar de sumir
>
> Sumiu o defeito e, com ele, o descarte. Desligue só no objeto que deforma. No resto, a causa costuma ser a esfera velha, e `computeBoundingSphere()` resolve.

> [!atencao] Olhe para o céu
>
> Aponte a câmera para um canto vazio e leia `renderer.info.render.calls`. Devia ser quase zero. O que sobrar é malha gigante, coisa com o descarte desligado ou sombra.
