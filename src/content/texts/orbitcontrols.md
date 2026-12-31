> [!definicao]
>
> O **OrbitControls** é um addon que move a câmera em volta de um ponto, conforme o mouse, o dedo ou o teclado. O ponto se chama **target**, ou alvo.

> [!analogia] O cachorro na coleira presa ao poste
>
> Ele corre em volta, chega perto, vai até onde a guia deixa. Nunca tira os olhos do poste. O poste é o **target**, a guia é a **distância**, e o cachorro é a **câmera**.

```animacao
cachorro-na-guia-threejs
```

## Ligar

```js cena.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");
cena.add(new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.6, 6), new THREE.MeshNormalMaterial()));

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 1, 4);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

const controles = new OrbitControls(camera, renderer.domElement);

controles.addEventListener("end", () => {
  const graus = THREE.MathUtils.radToDeg(controles.getAzimuthalAngle());
  console.log("girou até", Math.round(graus), "graus; distância", controles.getDistance().toFixed(2));
});

renderer.setAnimationLoop(() => {
  controles.update();
  renderer.render(cena, camera);
});
```

Arrastei 100 pixels para a direita, em uma janela de 400 de altura:

```text console
girou até -90 graus; distância 4.12
```

A altura inteira da janela vale uma volta. Cem pixels de quatrocentos são um quarto dela: 90 graus. A **distância** não mudou, como a guia esticada.

| Gesto | No mouse | No celular |
| --- | --- | --- |
| Girar | Botão esquerdo | Um dedo |
| Aproximar | Rodinha | Pinça com dois dedos |
| Deslocar | Botão direito, ou Ctrl com o esquerdo | Dois dedos arrastando |

## A inércia

`controles.enableDamping = true` faz a câmera deslizar um pouco depois que você solta, como uma porta pesada. Ela é calculada aos poucos, então **depende do `update()`** dentro do laço. Sem ele, a inércia não acontece.

## Pôr limites

```js trecho
controles.target.set(0, 0.5, 0);          // olhar para o meio do objeto
controles.minDistance = 2;                // não entra no objeto
controles.maxDistance = 8;                // não se perde longe
controles.maxPolarAngle = Math.PI / 2;    // não passa para baixo do chão
controles.enablePan = false;              // não tira o objeto do centro
controles.autoRotate = true;              // gira sozinho, como vitrine
```

O ângulo polar é medido a partir do **topo**: 0 é olhar de cima, metade de π é olhar na altura do chão, π é olhar de baixo.

## Mudar a câmera por código

Depois de mover a câmera ou o alvo à mão, chame `update()`:

```js trecho
camera.position.set(0, 3, 6);
controles.target.set(0, 1, 0);
controles.update();
```

Um `camera.lookAt(…)` não resolve: no quadro seguinte, o controle vira a câmera de volta para o alvo dele. Quem manda na direção é o `target`.

## No meio de uma página

O controle captura a rodinha e o toque. Em uma página longa, a pessoa rola, o ponteiro passa por cima da cena, e a página **para de rolar**.

```ramos
A cena está em uma página que rola?
Zoom não é essencial -> enableZoom = false: a rodinha volta para a página
Celular, girar só para os lados -> canvas.style.touchAction = "pan-y"
A cena é o produto -> Ligue os controles só depois de um toque em "Explorar"
```

O `touchAction` precisa ser definido **depois** de criar o controle, porque ele escreve `none` ali.

> [!nao] Mover a câmera no laço com o controle ligado
>
> Os dois brigam, e a imagem treme. Ou a câmera é sua, ou é do controle. Use `controles.enabled = false` enquanto a sua animação roda.

> [!atencao] Não funciona sobre um texto por cima
>
> Se há uma `div` cobrindo o canvas, ela recebe o mouse, e o controle não vê nada. Ponha `pointer-events: none` nela e devolva `pointer-events: auto` só aos botões.
