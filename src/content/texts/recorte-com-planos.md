> [!definicao]
>
> Um **plano de recorte** (*clipping plane*) é uma parede invisível. Os pixels que ficam atrás dela **não são pintados**, e o que estava escondido aparece.

> [!analogia] A fatia do bolo
>
> De fora, só se vê a cobertura. Tire uma fatia e aparecem as camadas. A diferença é que aqui ninguém corta nada: o bolo continua inteiro, e um **vidro mágico** esconde a parte da frente. Mova o vidro e a fatia muda.

```animacao
fatia-do-bolo-threejs
```

## Cortar uma peça

```js cena.js
import * as THREE from "three";
import { cena, renderer, aCadaQuadro } from "./palco.js";

renderer.localClippingEnabled = true; // desligado por padrão

const corte = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); // guarda z < 0

[["tomato", 1], ["gold", 0.7], ["deepskyblue", 0.4]].forEach(([cor, raio]) => {
  const camada = new THREE.Mesh(
    new THREE.SphereGeometry(raio, 48, 32),
    new THREE.MeshStandardMaterial({
      color: cor,
      side: THREE.DoubleSide, // o interior também aparece
      clippingPlanes: [corte],
    }),
  );
  cena.add(camada);
});

aCadaQuadro((segundos) => {
  corte.constant = Math.sin(segundos) * 0.6; // o corte passeia
});
```

Aparece uma bola cortada, com outras duas dentro, como as camadas da Terra. O corte vai e volta.

## O plano é uma seta e um número

`new THREE.Plane(seta, constante)` guarda para que lado olhar e a que distância está. **Fica** o que está do lado para onde a seta aponta:

```js lado.js
import * as THREE from "three";

const corte = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.5);

for (const z of [-2, 0, 0.5, 2]) {
  const d = corte.distanceToPoint(new THREE.Vector3(0, 0, z));
  console.log(`z = ${z}`.padEnd(8), "distância", String(d).padStart(4), d >= 0 ? "-> aparece" : "-> some");
}
```

```bash
node lado.js
```

```text saída
z = -2   distância  2.5 -> aparece
z = 0    distância  0.5 -> aparece
z = 0.5  distância    0 -> aparece
z = 2    distância -1.5 -> some
```

A conta é a da [equação do plano](/conceitos/equacao-do-plano). Para criar um plano a partir de um lugar da cena, use `setFromNormalAndCoplanarPoint(seta, ponto)`, que evita errar a constante. O plano vive no espaço do **mundo**: se a peça andar, ele fica.

O `PlaneHelper` desenha o plano, e ajuda a entender para onde a seta aponta.

## Três lugares para ligar

| Onde | O que corta |
| --- | --- |
| `renderer.clippingPlanes = [corte]` | A cena toda |
| `material.clippingPlanes = [corte]` | Quem usa esse material, com `localClippingEnabled` |
| `ClippingGroup` | Um grupo de objetos, no `WebGPURenderer` |

Com dois planos no mesmo material, some o que estiver atrás de **qualquer um**. Com `clipIntersection: true`, só some o que estiver atrás **dos dois**, e o resultado é tirar um canto da peça, como a fatia do bolo.

## A peça é oca

O corte mostra o lado de dentro da casca, porque uma malha não tem recheio. Há três respostas:

```ramos
Como tratar o interior?
Só espiar por dentro -> DoubleSide, como no exemplo
Parecer maciço -> uma tampa colorida, feita com stencil
Precisar da peça cortada de verdade -> CSG
```

O jeito barato de fingir a tampa é usar no verso uma cor chapada, sem luz: duas malhas com a mesma geometria, a de fora com `FrontSide` e a de dentro com `BackSide` e `MeshBasicMaterial`. O olho entende como massa cortada.

## Outros usos

- **Prédio por andares**: um plano horizontal que sobe e desce com um controle deslizante.
- **Peça que se materializa**: o plano atravessa a peça de baixo para cima.
- **Água**: esconder do reflexo o que está submerso.

A sombra continua inteira, como se nada tivesse sido cortado. Para cortar também a sombra, use `clipShadows: true`.

> [!nao] `clippingPlanes` no material e nada acontece
>
> Faltou `renderer.localClippingEnabled = true`. Se a peça some por completo, a seta está ao contrário: chame `corte.negate()`.

> [!atencao] Mover o plano é de graça
>
> Mudar `constant` ou `normal` só troca números. Já mudar a **quantidade** de planos obriga a placa a preparar outro programa, com um engasgo. Prefira levar um plano para longe a tirá-lo da lista.
