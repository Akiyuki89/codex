> [!definicao]
>
> O `PointerLockControls` usa um recurso do navegador que **prende e esconde o ponteiro** do mouse. O que chega ao seu código é só o movimento, sem limite de tela. Mover o mouse vira girar a cabeça.

> [!analogia] A esteira da academia
>
> Na rua, você corre até a calçada acabar. Na esteira, corre uma hora **sem sair do lugar**, e o painel conta os quilômetros. O ponteiro preso faz isso com o mouse: ele nunca chega à borda da tela, e o movimento continua contando.

```animacao
esteira-da-academia-threejs
```

## Andar por uma sala

```js cena.js
import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { cena, camera, renderer, controles, aCadaQuadro } from "./palco.js";

controles.dispose();
controles.enabled = false;

cena.add(new THREE.GridHelper(30, 30, "gray", "dimgray"));
for (let i = 0; i < 24; i++) {
  const coluna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 3, 24),
    new THREE.MeshStandardMaterial({ color: "peru" }),
  );
  coluna.position.set((i % 6) * 3 - 7.5, 1.5, Math.floor(i / 6) * -4);
  cena.add(coluna);
}

const olhar = new PointerLockControls(camera, renderer.domElement);
camera.position.set(0, 1.7, 6); // altura dos olhos
camera.lookAt(0, 1.7, 0);

const aviso = document.createElement("button");
aviso.textContent = "Clique para entrar. Esc para sair.";
aviso.style.cssText = "position:fixed;inset:40% 25%;font-size:1.2rem";
document.body.append(aviso);
aviso.addEventListener("click", () => olhar.lock()); // precisa ser em um clique
olhar.addEventListener("lock", () => (aviso.hidden = true));
olhar.addEventListener("unlock", () => (aviso.hidden = false));

const apertadas = new Set();
addEventListener("keydown", (evento) => apertadas.add(evento.code));
addEventListener("keyup", (evento) => apertadas.delete(evento.code));
addEventListener("blur", () => apertadas.clear()); // trocou de janela: solta tudo

const passo = new THREE.Vector2();
aCadaQuadro((segundos, delta) => {
  if (!olhar.isLocked) return;
  passo.set(
    apertadas.has("KeyD") - apertadas.has("KeyA"),
    apertadas.has("KeyW") - apertadas.has("KeyS"),
  );
  if (passo.lengthSq() > 0) passo.normalize();
  const velocidade = apertadas.has("ShiftLeft") ? 6 : 3;
  olhar.moveRight(passo.x * velocidade * delta);
  olhar.moveForward(passo.y * velocidade * delta);
});
```

Um botão cobre o centro da tela. Depois do clique, o ponteiro some e você passeia entre as colunas.

## Por que o clique é obrigatório

Um site que prendesse o mouse sozinho seria uma armadilha. O navegador só aceita `lock()` como resposta a um **gesto** da pessoa, mostra um aviso e reserva a tecla **Esc** para sair. Depois de sair com Esc, ele ainda recusa um novo pedido por cerca de um segundo.

Se for recusado, o ponteiro continua solto. Por isso o código espera o evento `lock` para esconder o botão, em vez de esconder no clique.

## `code` e não `key`

`evento.code` é o **lugar** da tecla, e `evento.key` é a letra. Em um teclado francês, a letra W fica em outro canto, e os dedos do jogador continuam na mesma posição. Para andar, use `code`. Mais sobre isso em [teclado e gamepad](/conceitos/teclado-e-gamepad).

## A diagonal mais rápida

Apertar W e D ao mesmo tempo soma dois passos:

```js diagonal.js
import * as THREE from "three";

const passo = new THREE.Vector2(1, 1);
console.log("sem normalizar:", passo.length().toFixed(2), "vez a velocidade");
console.log("normalizado:   ", passo.normalize().length().toFixed(2));
```

```bash
node diagonal.js
```

```text saída
sem normalizar: 1.41 vez a velocidade
normalizado:    1.00
```

Jogos antigos tinham esse defeito, e os jogadores corriam de lado para chegar antes.

## Não atravessar as colunas

O controle não sabe o que é parede. Para uma sala simples, impeça o passo que chega perto demais:

```js trecho
const colunas = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0)];
const antes = camera.position.clone();
// ... mover a câmera ...
const bateu = colunas.some((c) => Math.hypot(camera.position.x - c.x, camera.position.z - c.z) < 0.6);
if (bateu) camera.position.copy(antes);
```

Para escadas, rampas e pulos, use uma biblioteca de física, assunto de um módulo mais à frente.

## Conforto

- `pointerSpeed` regula a sensibilidade. Ofereça esse ajuste.
- `minPolarAngle` e `maxPolarAngle` evitam que a cabeça vire de ponta-cabeça.
- Balanço de passos na câmera enjoa. Se fizer, deixe desligar.

> [!nao] A pessoa anda sozinha para sempre
>
> Ela apertou W e trocou de janela: o `keyup` aconteceu longe da sua página. Esvazie as teclas no `blur`, como no exemplo.

> [!atencao] Pense em quem está no celular
>
> Não há ponteiro para prender. As saídas comuns são dois controles desenhados na tela, ou tocar no chão para andar até lá. A segunda é mais amigável para quem não joga.
