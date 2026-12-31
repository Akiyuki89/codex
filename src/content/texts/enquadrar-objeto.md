> [!definicao]
>
> **Enquadrar** é achar a distância em que o objeto inteiro cabe na tela, sem ficar pequeno. A conta usa o tamanho dele e o [ângulo da câmera](/conceitos/campo-de-visao-near-e-far).

> [!analogia] O quadro no museu
>
> Diante de uma pintura enorme, você dá passos **para trás** até ver as quatro pontas. Diante de uma miniatura, chega **pertinho**. Você faz essa conta sem perceber: o tamanho do quadro contra a abertura do seu olho.

```animacao
quadro-do-museu-threejs
```

## A função

```js enquadrar.js
import * as THREE from "three";

export function enquadrar(objeto, camera, controles, folga = 1.15) {
  const caixa = new THREE.Box3().setFromObject(objeto);
  const esfera = caixa.getBoundingSphere(new THREE.Sphere());

  const vertical = THREE.MathUtils.degToRad(camera.fov) / 2;
  const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
  const menor = Math.min(vertical, horizontal); // o lado mais apertado manda

  const distancia = (esfera.radius / Math.sin(menor)) * folga;

  // mantém o lado de onde a câmera já olha
  const direcao = camera.position.clone().sub(controles?.target ?? esfera.center).normalize();
  camera.position.copy(esfera.center).addScaledVector(direcao, distancia);
  camera.near = distancia / 100;
  camera.far = distancia * 10;
  camera.updateProjectionMatrix();
  camera.lookAt(esfera.center);
  if (controles) {
    controles.target.copy(esfera.center);
    controles.update();
  }
  return distancia;
}
```

A **esfera** em volta é melhor que a caixa aqui: ela cabe na tela de qualquer lado que se olhe, e a pessoa vai girar o objeto.

## Usar

```js cena.js
import * as THREE from "three";
import { cena, camera, controles } from "./palco.js";
import { enquadrar } from "./enquadrar.js";

// uma torre fora do centro e fora de escala
const torre = new THREE.Group();
for (let i = 0; i < 6; i++) {
  const andar = new THREE.Mesh(
    new THREE.BoxGeometry(20 - i * 3, 12, 20 - i * 3),
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 8, 0.6, 0.55) }),
  );
  andar.position.set(200, i * 12 + 6, -80);
  torre.add(andar);
}
cena.add(torre);

const distancia = enquadrar(torre, camera, controles);
console.log("distância:", distancia.toFixed(1));
```

```bash
distância: 105.2
```

Aparece uma torre colorida de 72 metros, inteira e no meio da tela, mesmo estando a 200 metros do centro da cena.

## A conta com números

```js conta.js
const rad = (graus) => (graus * Math.PI) / 180;
const distancia = (raio, fov, aspecto) => {
  const v = rad(fov) / 2;
  const h = Math.atan(Math.tan(v) * aspecto);
  return raio / Math.sin(Math.min(v, h));
};
console.log("bola de raio 1, computador:    ", distancia(1, 50, 16 / 9).toFixed(2));
console.log("bola de raio 1, celular em pé: ", distancia(1, 50, 9 / 19).toFixed(2));
console.log("bola de raio 50, computador:   ", distancia(50, 50, 16 / 9).toFixed(2));
```

```bash
node conta.js
```

```text saída
bola de raio 1, computador:     2.37
bola de raio 1, celular em pé:  4.64
bola de raio 50, computador:    118.31
```

No celular em pé, a câmera precisa ir quase ao dobro da distância. Sem olhar a proporção, o objeto sai cortado dos lados. Quando a tela mudar de tamanho, chame a função outra vez.

## Com movimento

Pular de uma vez para o novo lugar desorienta. Guarde o começo e o fim, e caminhe entre eles:

```js trecho
const de = camera.position.clone();
const para = new THREE.Vector3(0, 1, 4);
let t = 0;
aCadaQuadro((segundos, delta) => {
  t = Math.min(t + delta / 0.8, 1);
  camera.position.lerpVectors(de, para, THREE.MathUtils.smoothstep(t, 0, 1));
  camera.lookAt(0, 0, 0);
});
```

É o que acontece nos editores quando você seleciona uma peça e aperta a tecla **F**.

## Com câmera ortográfica

Nela, distância não muda tamanho. Divida a altura que ela enxerga (`top - bottom`) pelo diâmetro da esfera, faça o mesmo com a largura, e ponha o menor resultado em `camera.zoom`.

## Quando o centro engana

- Um modelo com um **chão invisível** de 100 metros é medido com o chão. Enquadre só a peça que importa.
- Luzes e ajudantes dentro do grupo entram ou não na conta conforme tenham geometria. Deixe-os fora do grupo.
- Um personagem animado muda de tamanho ao abrir os braços. Meça uma pose aberta e guarde o número.

> [!nao] O objeto aparece e some quando você gira
>
> O `near` e o `far` continuam os da cena antiga. Um modelo de 300 metros não cabe em um `far` de 100. Ajuste os dois junto com a distância, como na função.

> [!atencao] Teste com três tamanhos
>
> Um anel, uma cadeira e um prédio. Se a mesma função mostra os três do mesmo jeito, o seu visualizador aceita qualquer arquivo que alguém enviar.
