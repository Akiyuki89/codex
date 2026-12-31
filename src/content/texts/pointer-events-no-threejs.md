> [!definicao]
>
> **Pointer Events** são os eventos do navegador que tratam mouse, dedo e caneta **do mesmo jeito**. Um código só atende o computador, o tablet e o telefone.

> [!analogia] O interruptor da parede
>
> Você aperta com o dedo. Com as mãos cheias, usa o cotovelo. A criança usa o cabo da vassoura. O interruptor **não pergunta** com o quê: ele só sabe que foi apertado, onde e quando soltou.

```animacao
interruptor-da-parede-threejs
```

## Girar com o dedo

```js cena.js
import * as THREE from "three";
import { cena, renderer, controles, aCadaQuadro } from "./palco.js";

controles.dispose();
controles.enabled = false;

const globo = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.3, 3),
  new THREE.MeshStandardMaterial({ color: "teal", flatShading: true }),
);
cena.add(globo);

const tela = renderer.domElement;
tela.style.touchAction = "none"; // o gesto é nosso, e não da página

const dedos = new Map(); // pointerId -> última posição
const giro = { x: 0, y: 0 };
let abertura = 0;

tela.addEventListener("pointerdown", (evento) => {
  tela.setPointerCapture(evento.pointerId); // continua valendo fora do canvas
  dedos.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
  abertura = distancia();
});
tela.addEventListener("pointermove", (evento) => {
  const antes = dedos.get(evento.pointerId);
  if (!antes) return; // o mouse passa sem apertar
  if (dedos.size === 1) {
    giro.y = (evento.clientX - antes.x) * 0.01;
    giro.x = (evento.clientY - antes.y) * 0.01;
    globo.rotation.y += giro.y;
    globo.rotation.x += giro.x;
  }
  antes.x = evento.clientX;
  antes.y = evento.clientY;
  if (dedos.size === 2) {
    const agora = distancia();
    const escala = globo.scale.x * (agora / abertura);
    globo.scale.setScalar(THREE.MathUtils.clamp(escala, 0.5, 2));
    abertura = agora;
  }
});
const soltou = (evento) => dedos.delete(evento.pointerId);
tela.addEventListener("pointerup", soltou);
tela.addEventListener("pointercancel", soltou);

function distancia() {
  const [a, b] = [...dedos.values()];
  return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
}

aCadaQuadro((segundos, delta) => {
  if (dedos.size) return;
  const freio = Math.exp(-3 * delta); // inércia depois de soltar
  globo.rotation.y += giro.y *= freio;
  globo.rotation.x += giro.x *= freio;
});
```

Um dedo ou o mouse gira a bola, que continua rodando um pouco depois de solta. Dois dedos em pinça mudam o tamanho.

## Os quatro eventos

| Evento | Quando |
| --- | --- |
| `pointerdown` | Encostou ou apertou |
| `pointermove` | Moveu, mesmo sem apertar, no caso do mouse |
| `pointerup` | Soltou |
| `pointercancel` | O sistema tomou o gesto: chegou uma ligação, a página rolou |

Quem esquece o `pointercancel` fica com um dedo fantasma na lista, e o próximo toque vira uma pinça.

## Quem está tocando

Cada evento conta com o que foi feito:

```js trecho
renderer.domElement.addEventListener("pointerdown", (evento) => {
  if (evento.pointerType === "mouse" && evento.button === 2) return; // botão direito
  if (evento.pointerType === "pen") console.log("força da caneta:", evento.pressure);
  if (evento.pointerType === "touch") console.log("dedo número", evento.pointerId);
});
```

Use isso para **ajustar**, e não para separar em três programas. Um exemplo: folga de 5 pixels para o mouse e de 12 para o dedo antes de considerar que houve arraste.

## A linha de CSS

O navegador quer usar o dedo para rolar a página. Ao perceber um movimento, ele toma o gesto e manda `pointercancel`. A propriedade `touch-action` combina quem fica com o quê:

| Valor | A página | A cena |
| --- | --- | --- |
| `auto` | Rola e dá zoom | Perde o gesto no meio |
| `none` | Não faz nada | Recebe tudo |
| `pan-y` | Rola para cima e para baixo | Recebe o movimento para os lados |

Em tela cheia, use `none`. Em uma vitrine **no meio de um texto**, prefira `pan-y`: a pessoa gira o produto para os lados e ainda consegue descer a página. O OrbitControls põe `none` sozinho; troque depois de criá-lo.

## O dedo é grande

- O dedo cobre o que toca. Mostre a resposta **acima** do ponto, e não embaixo.
- Um alvo confortável tem uns 44 pixels de lado.
- Não existe botão direito nem rodinha. Todo comando escondido ali precisa de um botão visível.

> [!nao] Usar `mousedown` e depois repetir em `touchstart`
>
> O navegador do celular manda os dois para o mesmo toque, e a ação acontece em dobro. Com Pointer Events, há um só.

> [!atencao] Teste em um celular de verdade
>
> O modo de celular do navegador imita um dedo, e não dois ao mesmo tempo nem a mão segurando o aparelho. Rode `vite --host` e abra o endereço no seu telefone, na mesma rede.
