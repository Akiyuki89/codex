> [!definicao]
>
> Para mover algo enquanto uma tecla está apertada, você guarda o **estado** das teclas e lê esse estado no laço. O **gamepad**, o controle de videogame, já funciona assim: ele é uma lista de números que você consulta.

> [!analogia] O piano
>
> A nota soa enquanto o dedo está na tecla. Tirou, parou. Com três dedos, três notas juntas, um **acorde**. O pianista não repete "dó, dó, dó, dó": ele aperta uma vez e **segura**.

```animacao
piano-threejs
```

## Um disco que anda

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const disco = new THREE.Mesh(
  new THREE.CylinderGeometry(0.4, 0.4, 0.2, 48),
  new THREE.MeshStandardMaterial({ color: "hotpink" }),
);
disco.position.y = 0.1;
cena.add(disco, new THREE.GridHelper(12, 12, "gray", "dimgray"));
camera.position.set(0, 6, 7);

const teclas = new Set();
const minhas = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
addEventListener("keydown", (evento) => {
  if (minhas.includes(evento.code)) evento.preventDefault(); // não rola a página
  teclas.add(evento.code);
});
addEventListener("keyup", (evento) => teclas.delete(evento.code));
addEventListener("blur", () => teclas.clear());

const eixo = (menos, mais) =>
  mais.some((t) => teclas.has(t)) - menos.some((t) => teclas.has(t)); // -1, 0 ou 1

const semTremor = (v) => (Math.abs(v) < 0.15 ? 0 : v); // zona morta

const direcao = new THREE.Vector3();
aCadaQuadro((segundos, delta) => {
  direcao.set(
    eixo(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]),
    0,
    eixo(["ArrowUp", "KeyW"], ["ArrowDown", "KeyS"]),
  );
  const controle = navigator.getGamepads().find((g) => g?.connected);
  if (controle) {
    direcao.x += semTremor(controle.axes[0]); // alavanca esquerda
    direcao.z += semTremor(controle.axes[1]);
  }
  direcao.clampLength(0, 1); // a diagonal não corre mais
  disco.position.addScaledVector(direcao, 4 * delta);
});
```

O disco anda com as setas, com W, A, S, D ou com a alavanca do controle. Duas teclas juntas dão a diagonal.

## Por que não mover no keydown

Segure uma letra em um editor de texto: aparece uma, vem uma **pausa**, e depois sai uma rajada. O `keydown` se repete assim. Mover ali dá um passo, uma parada e uma corrida, em um ritmo que muda de computador para computador.

O laço roda em todo quadro e só pergunta: "está apertada agora?".

Para ações de **uma vez**, como pular ou abrir a porta, o `keydown` é o lugar certo. Ignore as repetições:

```js trecho
addEventListener("keydown", (evento) => {
  if (evento.code === "Space" && !evento.repeat) console.log("pulou");
});
```

## `code` ou `key`

| | `evento.code` | `evento.key` |
| --- | --- | --- |
| Diz | O lugar da tecla: `KeyW` | O que ela escreve: `w`, `W`, `z` |
| Muda com o idioma do teclado | Não | Sim |
| Use para | Andar, jogar | Atalhos com sentido, como "M de mapa" |

## O controle de videogame

O navegador só mostra o controle depois que a pessoa **aperta um botão** nele. Os números seguem um padrão quando `controle.mapping` é `"standard"`:

| Número | O que é |
| --- | --- |
| `axes[0]`, `axes[1]` | Alavanca esquerda: lados, frente e trás |
| `axes[2]`, `axes[3]` | Alavanca direita |
| `buttons[0]` | Botão de baixo (A no Xbox, X no PlayStation) |
| `buttons[12]` a `buttons[15]` | Setas |

Cada botão tem `pressed` e `value`, que vai de 0 a 1 nos gatilhos. Chame `getGamepads()` em **todo quadro**: a lista guardada de antes pode estar parada no tempo.

## A zona morta

Uma alavanca usada nunca volta ao zero perfeito. Ela fica em 0.03, e o personagem anda sozinho. A zona morta ignora valores pequenos. Para não perder a sutileza logo depois do limite, estique o que sobra:

```js zona.js
const semTremor = (v) => (Math.abs(v) < 0.15 ? 0 : v);
const suave = (v) => (Math.abs(v) < 0.15 ? 0 : (v - Math.sign(v) * 0.15) / 0.85);
for (const v of [0.03, 0.16, 0.5, 1]) {
  console.log(`alavanca ${v}`.padEnd(14), "corte seco", semTremor(v).toFixed(2), "| esticado", suave(v).toFixed(2));
}
```

```bash
node zona.js
```

```text saída
alavanca 0.03  corte seco 0.00 | esticado 0.00
alavanca 0.16  corte seco 0.16 | esticado 0.01
alavanca 0.5   corte seco 0.50 | esticado 0.41
alavanca 1     corte seco 1.00 | esticado 1.00
```

Com o corte seco, o personagem salta de parado para 16%. Com o esticado, ele começa do zero.

> [!nao] As setas rolam a página junto
>
> O navegador também quer as setas e o espaço. Chame `preventDefault()` **só** nas suas teclas. Se bloquear todas, a pessoa perde o Tab, o F5 e os atalhos de acessibilidade.

> [!atencao] Escreva as teclas na tela
>
> Uma linha discreta, "setas ou WASD para andar", poupa a dúvida de quem chega. Melhor ainda: mostre a dica do controle quando a pessoa conectar um, com o evento `gamepadconnected`.
