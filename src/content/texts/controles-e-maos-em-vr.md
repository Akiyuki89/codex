> [!definicao]
>
> Nos óculos, não há mouse. Há **dois controles** ou as **mãos livres**, e cada um tem posição e direção no espaço, como qualquer objeto. O Three.js entrega cada um como um `Group` que se move sozinho. Você pendura nele o que quiser, e escuta os eventos de apertar e soltar.

> [!analogia] Coxinha com garfo ou com a mão
>
> Na festa, uns comem coxinha com garfo e guardanapo, outros com a mão mesmo. A coxinha é igual, e as duas maneiras acabam em **pegar, levar, soltar**. Quem organiza não obriga ninguém: põe o garfo na mesa, e aceita as duas.

```animacao
garfo-ou-mao-threejs
```

## Pegar e soltar

```js cena.js
import "./emulador.js";
import * as THREE from "three";
import { cena, renderer } from "./palco-xr.js";

const pecas = ["tomato", "gold", "royalblue"].map((cor, i) => {
  const peca = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: cor }));
  peca.position.set((i - 1) * 0.25, 1.2, -0.6);
  peca.name = cor;
  return peca;
});
cena.add(...pecas);

const maoMundo = new THREE.Vector3();
const pecaMundo = new THREE.Vector3();

for (const lado of [0, 1]) {
  const mao = renderer.xr.getControllerGrip(lado);
  mao.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshStandardMaterial({ color: "white" })));
  cena.add(mao);

  const mira = renderer.xr.getController(lado);
  cena.add(mira);

  mira.addEventListener("selectstart", () => {
    mao.getWorldPosition(maoMundo);
    const perto = pecas.find((peca) => peca.getWorldPosition(pecaMundo).distanceTo(maoMundo) < 0.15);
    if (!perto) return;
    mao.attach(perto);
    mira.userData.peca = perto;
    console.log("pegou:", perto.name);
  });

  mira.addEventListener("selectend", () => {
    const { peca } = mira.userData;
    if (!peca) return;
    cena.attach(peca);
    mira.userData.peca = null;
    console.log("soltou:", peca.name, "em", peca.position.toArray().map((v) => v.toFixed(1)).join(" "));
  });
}
```

O teste usa o [emulador](/conceitos/testar-webxr-sem-oculos): a mão direita vai até a peça dourada, aperta o gatilho, sobe e solta:

```text console
pegou: gold
soltou: gold em 0.3 1.6 -0.6
```

O segredo é o **`attach`**. Ele troca o pai do objeto **sem que ele saia do lugar**. Com a peça filha da mão, ela acompanha cada movimento, e você não escreve nenhuma conta por quadro. O `add` faria a peça pular para dentro da mão.

## Mira e mão

Cada controle tem dois pontos, e a diferença é importante:

| Função | O que é | Para que serve |
| --- | --- | --- |
| `getController(i)` | De onde sai o raio de apontar | Escolher algo de longe |
| `getControllerGrip(i)` | Onde a mão fecha | Desenhar o controle, segurar |
| `getHand(i)` | As 25 juntas dos dedos | Mostrar a mão, gestos |

Os **eventos** vêm todos da mira:

| Evento | No controle | Com os dedos |
| --- | --- | --- |
| `selectstart`, `selectend` | Gatilho | Juntar polegar e indicador |
| `squeezestart`, `squeezeend` | Botão da lateral | Depende do aparelho |
| `connected` | O controle ligou; `data.handedness` diz o lado | Idem |

O número `0` ou `1` **não** quer dizer esquerda ou direita. Quem diz é o `handedness`, que chega no `connected`.

## Apontar de longe

Para um menu ou um botão longe da mão, use o raio. O `Raycaster` já sabe ler um controle:

```js trecho
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

const raio = new THREE.Raycaster();
const mira = renderer.xr.getController(0);
const linha = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -5)]),
  new THREE.LineBasicMaterial({ color: "white" }),
);
mira.add(linha);
cena.add(mira);

mira.addEventListener("select", () => {
  raio.setFromXRController(mira);
  const [toque] = raio.intersectObjects(cena.children, true);
  if (toque) console.log("apontou para", toque.object.name);
});
```

A frente de um controle é o **-Z** dele. Por isso a linha vai de zero até -5. Sem ela, a pessoa não sabe para onde aponta.

## Mostrar as mãos

```js no Vite
import { XRControllerModelFactory } from "three/addons/webxr/XRControllerModelFactory.js";
import { XRHandModelFactory } from "three/addons/webxr/XRHandModelFactory.js";

mao.add(new XRControllerModelFactory().createControllerModel(mao));

const dedos = renderer.xr.getHand(lado);
dedos.add(new XRHandModelFactory().createHandModel(dedos, "spheres"));
cena.add(dedos);
```

O primeiro desenha o controle certo para cada marca, e **baixa** o modelo de um endereço da internet. Para não depender dele, copie os arquivos e use o `setPath`. O segundo, com `"spheres"`, desenha uma bolinha em cada junta e não baixa nada.

Para usar as mãos, a pessoa larga os controles, e o aparelho troca sozinho. O `VRButton` já pede essa permissão.

## Analógico e vibração

Os outros botões não geram evento. Leia o `gamepad` a cada quadro:

```js no Vite
mira.addEventListener("connected", ({ data }) => { mira.userData.gamepad = data.gamepad; });

const [, , x, y] = mira.userData.gamepad.axes;                     // analógico
mira.userData.gamepad.hapticActuators?.[0]?.pulse(0.5, 60);        // força, milissegundos
```

Um toque curto na hora de pegar faz diferença. A pessoa **sente** que pegou, sem precisar olhar.

> [!nao] Um clique só pega o objeto com as duas mãos
>
> O tratador foi ligado nos dois controles, mas guarda a peça em uma variável única. Guarde no `userData` de cada mira, como no exemplo.

> [!atencao] Folga generosa
>
> No ar, sem mesa para apoiar, a mão treme. Aceite pegar a até 15 cm de distância, e acenda o objeto quando ele estiver ao alcance. Precisão de milímetro frustra todo mundo.
