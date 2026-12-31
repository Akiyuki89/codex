> [!definicao]
>
> O **GSAP** é uma biblioteca de animação para JavaScript. Você informa o destino, a duração e a curva, e ela muda o número a cada quadro até chegar. Como o Three.js é feito de números, os dois se entendem bem.

> [!analogia] O ensaio de dança
>
> O coreógrafo não descreve cada centímetro do braço. Ele diz: "em **quatro tempos**, você chega ali". E completa: "**ela** entra no terceiro". Os dançarinos preenchem o caminho.

```animacao
ensaio-de-danca-threejs
```

## Instalar e usar

```bash
npm install gsap
```

```js cena.js
import * as THREE from "three";
import gsap from "gsap";
import { cena, camera } from "./palco.js";

const caixa = new THREE.Mesh(
  new THREE.BoxGeometry(1.4, 0.9, 1.4),
  new THREE.MeshStandardMaterial({ color: "peru" }),
);
caixa.position.y = 0.45;
const tampa = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 0.12, 1.5).translate(0, 0, 0.75), // gira pela borda
  new THREE.MeshStandardMaterial({ color: "sienna" }),
);
tampa.position.set(0, 0.96, -0.75);
const presente = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.4),
  new THREE.MeshStandardMaterial({ color: "gold", metalness: 0.4, roughness: 0.3 }),
);
presente.position.y = 0.5;
cena.add(caixa, tampa, presente, new THREE.GridHelper(8, 8, "gray", "dimgray"));
camera.position.set(3, 2.6, 5);

const roteiro = gsap.timeline({ defaults: { duration: 0.8, ease: "power2.inOut" } });
roteiro
  .from([caixa.scale, tampa.scale], { x: 0, y: 0, z: 0, ease: "back.out(1.7)" })
  .to(tampa.rotation, { x: -2 })                    // depois do primeiro
  .to(presente.position, { y: 2.3 }, "<0.3")        // 0,3 s depois de a tampa começar
  .to(presente.rotation, { y: Math.PI * 2 }, "<")   // junto com a subida
  .to(presente.material.color, { r: 1, g: 0.05, b: 0.1 }, "-=0.2"); // um pouco antes do fim
```

Uma caixa surge, a tampa abre, e uma pedra dourada sobe girando e fica vermelha.

## Para onde apontar

O GSAP muda **propriedades numéricas** do objeto que recebe. A caixa em si não tem `x`: quem tem é `caixa.position`.

| Para animar | Aponte para | Propriedades |
| --- | --- | --- |
| Lugar | `objeto.position` | `x`, `y`, `z` |
| Giro | `objeto.rotation` | `x`, `y`, `z`, em radianos |
| Tamanho | `objeto.scale` | `x`, `y`, `z` |
| Cor | `material.color` | `r`, `g`, `b` |
| Transparência | `material` | `opacity`, com `transparent: true` |
| Ângulo da câmera | `camera` | `fov`, com `onUpdate` |

A última linha pede um passo extra, porque a câmera precisa ser avisada:

```js trecho
gsap.to(camera, { fov: 30, duration: 1, onUpdate: () => camera.updateProjectionMatrix() });
```

## A linha do tempo

A `timeline` põe um movimento **depois** do outro. O último argumento muda o encaixe:

| Posição | Começa |
| --- | --- |
| nada | Quando o anterior acaba |
| `"<"` | Junto com o anterior |
| `"<0.3"` | 0,3 segundo depois de o anterior começar |
| `"-=0.2"` | 0,2 segundo antes do fim |
| `2` | No segundo 2 da linha |

A linha inteira obedece a `roteiro.pause()`, `.play()`, `.reverse()` e `.seek(1.5)`. Um botão de "ver de novo" é `roteiro.restart()`.

## E o render?

O GSAP tem o próprio relógio e só muda números. Quem desenha é o seu laço. Se a cena fica parada no resto do tempo, dá para desenhar **só durante** a animação:

```js trecho
gsap.to(cubo.position, {
  x: 1,
  duration: 1,
  onUpdate: () => renderer.render(cena, camera), // sem laço nenhum
});
```

## Interromper

A pessoa clica duas vezes, e duas animações brigam pelo mesmo `position`. Com `overwrite: true`, a nova cancela a antiga e parte de onde o objeto **está**:

```js trecho
addEventListener("click", () => {
  gsap.to(cubo.position, { x: Math.random() * 4 - 2, duration: 0.6, overwrite: true });
});
```

## GSAP ou outra coisa

- **Um valor que persegue o outro**, como a câmera atrás do jogador: use a [suavização por quadro](/conceitos/suavizar-sem-depender-do-fps). O destino muda sempre.
- **Uma sequência com hora marcada**: GSAP.
- **Um personagem que anda**: [AnimationMixer](/conceitos/animationmixer).

O GSAP é gratuito, com todos os complementos, inclusive para sites comerciais. A licença é própria, e não uma licença aberta comum: leia em gsap.com/standard-license antes de usar em um **construtor de animações** que concorra com as ferramentas do dono.

> [!nao] `gsap.to(caixa, { position: { x: 2 } })` não anima
>
> O GSAP não entra em objetos dentro de objetos. Aponte direto para `caixa.position`. E ângulos são em radianos: `y: 180` dá quase trinta voltas.

> [!atencao] Comece pelo fim
>
> Monte a cena já na posição **final** e use `gsap.from` para dizer de onde as peças vêm. Se o script falhar, ou se a pessoa pedir menos movimento, tudo já está no lugar certo.
