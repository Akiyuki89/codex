> [!definicao]
>
> **Seguir um caminho** é mover um objeto ao longo de uma [curva](/conceitos/curvas-e-tubegeometry). Um número de 0 a 1 diz em que ponto dela ele está. A **tangente**, a direção da curva naquele ponto, diz para onde virar.

> [!analogia] O teleférico
>
> A cabine não decide nada. O **cabo** diz por onde ir e a **inclinação** diz para onde apontar. A segunda cabine faz exatamente o mesmo caminho, um minuto depois. Quem quiser mudar o passeio muda o cabo.

```animacao
teleferico-threejs
```

## Um trem

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const trilho = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3, 0, 0),
  new THREE.Vector3(-1.5, 0.3, 2),
  new THREE.Vector3(1.5, 1, 1.6),
  new THREE.Vector3(3, 0.4, -0.5),
  new THREE.Vector3(0.5, 0, -2.2),
], true); // true: a curva se fecha

const visivel = new THREE.Mesh(
  new THREE.TubeGeometry(trilho, 200, 0.05, 8, true),
  new THREE.MeshStandardMaterial({ color: "slategray" }),
);
cena.add(visivel);

const cores = ["crimson", "goldenrod", "goldenrod", "goldenrod"];
const vagoes = cores.map((color) => {
  const vagao = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.55).translate(0, 0.22, 0),
    new THREE.MeshStandardMaterial({ color }),
  );
  cena.add(vagao);
  return vagao;
});

const comprimento = trilho.getLength();
const velocidade = 1.5; // metros por segundo
const distancia = 0.65; // entre um vagão e outro, em metros
const direcao = new THREE.Vector3();
let andou = 0;
camera.position.set(0, 4.5, 6);

aCadaQuadro((segundos, delta) => {
  andou += velocidade * delta;
  vagoes.forEach((vagao, i) => {
    const t = THREE.MathUtils.euclideanModulo((andou - i * distancia) / comprimento, 1);
    trilho.getPointAt(t, vagao.position);
    trilho.getTangentAt(t, direcao);
    vagao.lookAt(direcao.add(vagao.position)); // olha um passo adiante
  });
});
```

Um trem de quatro vagões percorre um circuito com subida e descida. Cada vagão vira sozinho na curva.

## Metros, e não porcentagem

`t` vai de 0 a 1, qualquer que seja o tamanho do trilho. Se você somar `0.001` por quadro, o trem de um trilho longo anda **mais rápido** que o de um curto. Pensando em metros e dividindo pelo comprimento, a velocidade é a que você escreveu.

O `euclideanModulo` faz a volta: depois do fim, recomeça. Ele também cuida dos números **negativos**, que aparecem nos vagões de trás logo na largada:

```js volta.js
import { MathUtils } from "three";

for (const t of [0.2, 1.2, -0.1]) {
  console.log(`t = ${t}`.padEnd(9), "com %:", (t % 1).toFixed(1).padStart(4), "| com euclideanModulo:", MathUtils.euclideanModulo(t, 1).toFixed(1));
}
```

```bash
node volta.js
```

```text saída
t = 0.2   com %:  0.2 | com euclideanModulo: 0.2
t = 1.2   com %:  0.2 | com euclideanModulo: 0.2
t = -0.1  com %: -0.1 | com euclideanModulo: 0.9
```

Com o `%` do JavaScript, o vagão de trás pediria o ponto `-0.1`, que não existe.

## Para que lado é a frente

O `lookAt` aponta o **Z positivo** do objeto. Se o seu modelo anda de lado ou de costas, a frente dele está em outro eixo. Ponha-o dentro de um grupo, gire o modelo ali e mova o grupo.

## Ir, voltar e parar

| Movimento | Como calcular `t` |
| --- | --- |
| Volta sem fim, trilho fechado | `euclideanModulo(andou / comprimento, 1)` |
| Vai e volta | `MathUtils.pingpong(andou / comprimento, 1)` |
| Vai uma vez, com calma | Uma [curva de aceleração](/conceitos/curvas-de-aceleracao-no-3d) de 0 a 1 |

No vai e volta, inverta a direção quando estiver voltando, ou o objeto anda de ré.

## Loop de montanha-russa

No alto de um loop, "para a frente" pode apontar para cima, e o `lookAt` perde a noção de qual lado é o teto: o carrinho **vira de repente**. A curva sabe calcular uma orientação sem saltos, os quadros de Frenet:

```js trecho
const quadros = caminho.computeFrenetFrames(200, false);
const base = new THREE.Matrix4();
aCadaQuadro((segundos) => {
  const t = (segundos * 0.1) % 1;
  const i = Math.floor(t * 200);
  base.makeBasis(quadros.binormals[i], quadros.normals[i], quadros.tangents[i]);
  cubo.quaternion.setFromRotationMatrix(base); // lado, cima e frente, sem saltos
  caminho.getPointAt(t, cubo.position);
});
```

Você troca o "cima do mundo" pelo "cima da curva". É o mesmo cálculo que o `TubeGeometry` usa para o tubo não torcer.

## Muitos ao mesmo tempo

Peixes, carros em uma avenida, malas na esteira: cada um guarda só o próprio `andou` e a própria velocidade. O caminho é um só. Um pequeno desvio para o lado, somado depois do `getPointAt`, evita a fila perfeita que denuncia o truque.

> [!nao] O objeto acelera e freia sozinho
>
> Você usou `getPoint` no lugar de `getPointAt`. O primeiro divide o caminho pelos **pontos de controle**, e não pelos metros. Onde os pontos estão juntos, ele anda devagar.

> [!atencao] Desenhe o caminho no Blender
>
> Uma curva vira uma lista de pontos na exportação para glTF, se você a transformar em malha antes. No código, leia as posições e monte o `CatmullRomCurve3`. Fica muito mais rápido que adivinhar números.
