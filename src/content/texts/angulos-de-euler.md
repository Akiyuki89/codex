> [!definicao]
>
> **Ângulos de Euler** descrevem uma orientação por três giros seguidos, um em volta de cada eixo. No Three.js, eles estão em `objeto.rotation`, um objeto do tipo `Euler`.

> [!analogia] O pescoço da coruja
>
> Duas ordens para a coruja: "olhe para cima" e "vire para o lado". Se ela **vira e depois olha para cima**, o bico aponta para o céu. Se **olha para cima e depois vira**, a cabeça tomba, e o bico para em outro lugar. As mesmas ordens, em outra sequência.

```animacao
pescoco-da-coruja-threejs
```

## Os três giros

| Eixo | Movimento | Nome em aviões e jogos |
| --- | --- | --- |
| X | Dizer "sim" com a cabeça | *Pitch* |
| Y | Dizer "não" | *Yaw* |
| Z | Encostar a orelha no ombro | *Roll* |

```js trecho
cabeca.rotation.y = Math.PI / 4;
cabeca.rotation.set(0, Math.PI / 4, 0);
```

## A ordem importa

```js ordem.js
import * as THREE from "three";

const quarto = Math.PI / 2;

for (const ordem of ["XYZ", "YXZ"]) {
  const giro = new THREE.Euler(quarto, quarto, 0, ordem);
  const nariz = new THREE.Vector3(0, 0, 1).applyEuler(giro);
  console.log(ordem, "o nariz aponta para", nariz.toArray().map((n) => Math.round(n) + 0));
}
```

```bash
node ordem.js
```

```text saída
XYZ o nariz aponta para [ 1, 0, 0 ]
YXZ o nariz aponta para [ 0, -1, 0 ]
```

Os mesmos ângulos, um quarto em X e um quarto em Y. Em uma ordem, o nariz aponta para a direita. Na outra, para baixo.

O padrão do Three.js é `XYZ`. Troque com `objeto.rotation.order = "YXZ"`.

## Câmera em primeira pessoa

Em um jogo, o mouse para os lados gira o corpo (Y), e para cima e para baixo inclina a cabeça (X). O horizonte não pode entortar. A ordem certa é `YXZ`:

```js cena.js
import * as THREE from "three";
import { cena, camera, controles } from "./palco.js";

controles.enabled = false; // a câmera é nossa
cena.add(new THREE.GridHelper(20, 20));
camera.position.set(0, 1.6, 4);
camera.rotation.set(0, 0, 0, "YXZ"); // olhar para a frente, na ordem certa

const LIMITE = THREE.MathUtils.degToRad(85);

addEventListener("pointermove", (evento) => {
  camera.rotation.y -= evento.movementX * 0.003;
  camera.rotation.x -= evento.movementY * 0.003;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x, -LIMITE, LIMITE);
});
```

O limite de 85 graus impede a pessoa de dar uma cambalhota para trás.

## Gimbal lock

Quando o giro do **meio** chega a 90 graus, os outros dois passam a fazer a mesma coisa:

```js trava.js
import * as THREE from "three";

const quarto = Math.PI / 2;
const nariz = new THREE.Vector3(0, 1, 0);
const mostrar = (x, z) =>
  nariz.clone().applyEuler(new THREE.Euler(x, quarto, z)).toArray().map((n) => Math.round(n * 100) / 100 + 0);

console.log("0,5 em X:", mostrar(0.5, 0));
console.log("0,5 em Z:", mostrar(0, 0.5));
```

```bash
node trava.js
```

```text saída
0,5 em X: [ 0, 0.88, 0.48 ]
0,5 em Z: [ 0, 0.88, 0.48 ]
```

Mexer em X ou em Z dá **o mesmo resultado**. Um dos movimentos desapareceu. Isso se chama ***gimbal lock***, ou trava dos anéis. O nome vem dos anéis de um giroscópio, que ficam alinhados e perdem uma direção.

```ramos
O giro está estranho?
Um eixo só, como uma roda ou uma porta -> Euler resolve
Primeira pessoa -> Euler com ordem YXZ
Avião, nave, objeto solto no espaço -> Quaternion
Passar de um giro a outro aos poucos -> Quaternion com slerp
```

> [!nao] Animar os três ângulos ao mesmo tempo para ir de uma pose a outra
>
> O objeto faz uma curva torta no caminho, e pode dar a volta pelo lado comprido. Para isso existe o [slerp](/conceitos/lerp-e-slerp).

> [!atencao] Ler `rotation` pode surpreender
>
> O Three.js guarda o giro em `rotation` e em `quaternion`, sempre iguais entre si. Depois de um `lookAt`, a rotação lida pode trazer valores que você nunca escreveu, como `(π, 0, π)` no lugar de `(0, π, 0)`. São duas descrições do mesmo giro.
