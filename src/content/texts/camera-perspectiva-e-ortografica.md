> [!definicao]
>
> A câmera **perspectiva** enxerga em forma de pirâmide: quanto mais longe, mais coisa cabe e menor cada uma fica. A **ortográfica** enxerga em forma de caixa: o tamanho não depende da distância.

> [!analogia] Os trilhos do trem
>
> De pé no meio da linha, você vê os dois trilhos se **encontrarem** lá no fundo. No mapa da ferrovia, eles correm **lado a lado** até o fim da folha. Nenhum dos dois mente: um mostra o que se vê, o outro mostra a medida.

```animacao
trilhos-do-trem-threejs
```

## A mesma rua, duas câmeras

```js cena.js
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

for (let i = 0; i < 8; i++) {
  for (const lado of [-1, 1]) {
    const poste = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.6, 0.3),
      new THREE.MeshStandardMaterial({ color: lado < 0 ? "tomato" : "skyblue" }),
    );
    poste.position.set(lado, 0.3, -i * 2);
    cena.add(poste);
  }
}

const olho = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
const planta = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
for (const camera of [olho, planta]) {
  camera.position.set(0, 7, 5);
  camera.lookAt(0, 0, -6);
}

renderer.setAnimationLoop(() => {
  const meia = innerWidth / 2;
  const proporcao = meia / innerHeight;

  olho.aspect = proporcao;
  olho.updateProjectionMatrix();

  planta.left = -4 * proporcao;   // a largura acompanha a tela
  planta.right = 4 * proporcao;
  planta.updateProjectionMatrix();

  renderer.setScissorTest(true);
  [olho, planta].forEach((camera, i) => {
    renderer.setViewport(i * meia, 0, meia, innerHeight);
    renderer.setScissor(i * meia, 0, meia, innerHeight);
    renderer.render(cena, camera);
  });
});
```

À esquerda, os postes encolhem e as fileiras se aproximam no fundo. À direita, todos têm o mesmo tamanho, e as fileiras seguem paralelas.

## Como criar cada uma

| | Perspectiva | Ortográfica |
| --- | --- | --- |
| Recebe | ângulo, proporção, perto, longe | esquerda, direita, cima, baixo, perto, longe |
| Medida | Graus | Unidades da cena |
| Aproximar | Mova a câmera | Mude o `zoom` |
| Quando a tela muda | `aspect` | `left` e `right` |

Nas duas, o que estiver mais perto que `near` ou mais longe que `far` não aparece. O próximo artigo cuida [desses números](/conceitos/campo-de-visao-near-e-far).

## O tamanho na tela

O método `project` diz em que ponto da tela um lugar da cena cai, de -1 a 1:

```js tamanho.js
import * as THREE from "three";

const olho = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
const planta = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);

for (const distancia of [5, 10, 20]) {
  const altura = (camera) =>
    new THREE.Vector3(0, 1, -distancia).project(camera).y.toFixed(2);
  console.log(`a ${distancia} m:`.padEnd(8), "perspectiva", altura(olho), "| ortográfica", altura(planta));
}
```

```bash
node tamanho.js
```

```text saída
a 5 m:   perspectiva 0.43 | ortográfica 0.25
a 10 m:  perspectiva 0.21 | ortográfica 0.25
a 20 m:  perspectiva 0.11 | ortográfica 0.25
```

Na perspectiva, o dobro da distância dá a metade do tamanho. Na ortográfica, o número não muda.

## A vista isométrica

Jogos de cidade e de fazenda usam a ortográfica olhando de um canto, com os três eixos no mesmo ângulo. Basta pôr a câmera em uma posição de **três números iguais**:

```js trecho
const isometrica = new THREE.OrthographicCamera(-6, 6, 4, -4, 0.1, 100);
isometrica.position.set(10, 10, 10); // iguais: é isso que faz a vista
isometrica.lookAt(0, 0, 0);
isometrica.zoom = 1.5;               // 1,5 vez maior
isometrica.updateProjectionMatrix();
```

Todos os quadrados do chão têm o mesmo desenho, estejam no centro ou no canto. Isso facilita criar as peças e clicar nelas.

## Qual escolher

- **Perspectiva**: produto, passeio, jogo em primeira ou terceira pessoa. É a escolha comum.
- **Ortográfica**: gráfico, planta, editor, jogo de tabuleiro, texto e botões por cima da cena.
- **As duas**: um editor mostra a cena em perspectiva e três plantas ao lado. Veja [várias câmeras](/conceitos/varias-cameras).

> [!nao] Aproximar a câmera ortográfica e nada crescer
>
> Ela pode até atravessar o objeto, e o tamanho continua igual. Use `camera.zoom`, ou aperte `left`, `right`, `top` e `bottom`. O [OrbitControls](/conceitos/orbitcontrols-a-fundo) já faz isso na roda do mouse.

> [!atencao] Perspectiva bem fraca parece desenho
>
> Um ângulo de 15 graus com a câmera longe fica quase ortográfico, com um resto de profundidade. Muitos jogos de aparência isométrica usam esse truque.
