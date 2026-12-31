> [!definicao]
>
> **`lookAt`** gira um objeto até ele apontar para um ponto do espaço. Funciona em qualquer objeto da cena, inclusive na câmera.

> [!analogia] O girassol
>
> Ele vira a **cara** para o sol. Se você olhar uma vez e fechar os olhos, vai achar que ele parou. Para acompanhar o sol o dia inteiro, ele precisa **virar de novo** a cada instante.

```animacao
girassol-e-o-sol-threejs
```

## Usar

```js trecho
camera.lookAt(0, 1, 0);          // três números
torre.lookAt(inimigo.position);  // ou um Vector3
```

Ele calcula o giro **naquele momento**. Se o alvo andar, chame de novo dentro do laço:

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const alvo = new THREE.Mesh(
  new THREE.SphereGeometry(0.2),
  new THREE.MeshBasicMaterial({ color: "yellow" }),
);
cena.add(alvo);

// um cone nasce apontando para +Y; o giro na geometria põe a ponta em +Z
const forma = new THREE.ConeGeometry(0.25, 0.9, 16).rotateX(Math.PI / 2);
const tinta = new THREE.MeshStandardMaterial({ color: "limegreen" });
const flores = [-1.5, 0, 1.5].map((x) => {
  const flor = new THREE.Mesh(forma, tinta);
  flor.position.set(x, 0, 0);
  cena.add(flor);
  return flor;
});

aCadaQuadro((segundos) => {
  alvo.position.set(Math.cos(segundos) * 2, Math.sin(segundos) * 1.5, 1.5);
  for (const flor of flores) flor.lookAt(alvo.position);
});
```

Três cones verdes acompanham a bola amarela.

## Qual é a frente?

```js frente.js
import * as THREE from "three";

const alvo = new THREE.Vector3(0, 0, 10);
const malha = new THREE.Mesh();
const camera = new THREE.PerspectiveCamera();
malha.lookAt(alvo);
camera.lookAt(alvo);

const eixoZ = (objeto) => new THREE.Vector3(0, 0, 1).applyQuaternion(objeto.quaternion).z;
console.log("o +Z da malha vai para z =", eixoZ(malha).toFixed(0));
console.log("o +Z da câmera vai para z =", eixoZ(camera).toFixed(0));
```

```bash
node frente.js
```

```text saída
o +Z da malha vai para z = 1
o +Z da câmera vai para z = -1
```

| Objeto | O lado que vira para o alvo |
| --- | --- |
| Malha, grupo | **+Z** |
| Câmera, luz | **-Z** |

Quando um personagem anda **de costas**, o modelo foi feito olhando para -Z. Gire o modelo meia volta dentro de um grupo e use `lookAt` no grupo:

```js trecho
const personagem = new THREE.Group();
modelo.rotation.y = Math.PI;
personagem.add(modelo);
personagem.lookAt(alvo);
```

## Sem olhar para o chão

Se o alvo está mais baixo, o personagem se inclina inteiro para a frente. Para ele virar só para os lados, use a altura dele mesmo:

```js trecho
personagem.lookAt(alvo.position.x, personagem.position.y, alvo.position.z);
```

## Virar aos poucos

`lookAt` é instantâneo. Para um giro suave, calcule o giro final em um objeto auxiliar e aproxime:

```js suave.js
import * as THREE from "three";

const torre = new THREE.Object3D();
const guia = new THREE.Object3D();

function virarAosPoucos(objeto, ponto, radianosPorSegundo, delta) {
  guia.position.copy(objeto.position);
  guia.lookAt(ponto);
  objeto.quaternion.rotateTowards(guia.quaternion, radianosPorSegundo * delta);
}

const alvo = new THREE.Vector3(10, 0, 0); // um quarto de volta à esquerda dela
for (let quadro = 1; quadro <= 3; quadro++) {
  virarAosPoucos(torre, alvo, 1, 0.5);
  console.log(`depois de ${quadro * 0.5} s:`, THREE.MathUtils.radToDeg(torre.rotation.y).toFixed(0), "graus");
}
```

```bash
node suave.js
```

```text saída
depois de 0.5 s: 29 graus
depois de 1 s: 57 graus
depois de 1.5 s: 86 graus
```

`rotateTowards` gira no máximo aquele passo e para sozinho ao chegar.

> [!nao] Passar uma direção no lugar de um ponto
>
> `objeto.lookAt(direcao)` olha para um ponto colado no centro do mundo. Some a posição: `objeto.lookAt(direcao.clone().add(objeto.position))`.

> [!atencao] Olhar exatamente para cima
>
> Com o alvo em cima da câmera, a direção fica igual ao `up`, e não dá para saber onde é o topo da imagem. Em um mapa visto do alto, defina antes `camera.up.set(0, 0, -1)`.
