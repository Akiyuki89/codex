> [!definicao]
>
> O `AnimationMixer` toca **animações gravadas**: as que vêm dentro do modelo ou as que você cria. Um **clipe** guarda os movimentos. Uma **ação** é aquele clipe pronto para tocar em um objeto.

> [!analogia] O toca-discos
>
> O **disco** tem a música gravada, e não faz som sozinho. O **aparelho** gira e lê. A **agulha** no lugar certo é o que toca agora. Um disco serve em vários aparelhos, e cada sala tem o seu, na sua altura e no seu ponto da música.

```animacao
toca-discos-threejs
```

## Um robô que dança

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: robo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(robo, new THREE.HemisphereLight("white", "dimgray", 2));

const mixer = new THREE.AnimationMixer(robo);                 // o aparelho
const clipe = THREE.AnimationClip.findByName(animations, "Dance"); // o disco
const acao = mixer.clipAction(clipe);                         // a agulha
acao.play();

console.log(clipe.name, "dura", clipe.duration.toFixed(1), "s e mexe em", clipe.tracks.length, "coisas");

aCadaQuadro((segundos, delta) => mixer.update(delta)); // o motor que gira

camera.position.set(3, 4, 9);
controles.target.set(0, 2.2, 0);
```

No console:

```text console
Dance dura 3.3 s e mexe em 14 coisas
```

O robô amarelo dança sem parar. O modelo é o mesmo de [carregar um modelo glTF](/conceitos/carregar-gltf).

## As três peças

| Peça | O que é | Quantas |
| --- | --- | --- |
| `AnimationClip` | A gravação: quem se move, quando e quanto | Uma por movimento, dividida entre todos |
| `AnimationMixer` | Quem avança o tempo e escreve nos objetos | Uma por personagem |
| `AnimationAction` | Um clipe em um mixer: tocar, pausar, repetir | Uma por par |

Chamar `mixer.clipAction(clipe)` duas vezes devolve **a mesma** ação. Pode chamar onde precisar, sem guardar.

## Por dentro do clipe

Um clipe é uma lista de **trilhas**. Cada trilha mexe em uma propriedade de um objeto, achado **pelo nome**:

```js trilhas.js
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const { buffer } = new Uint8Array(readFileSync("public/robo.glb"));
const { animations } = await new GLTFLoader().parseAsync(buffer, "");

console.log("clipes:", animations.map((a) => a.name).join(", "));
const aceno = animations.find((a) => a.name === "Wave");
for (const trilha of aceno.tracks.slice(3, 7)) {
  console.log(trilha.name.padEnd(24), trilha.times.length, "marcas no tempo");
}
```

```bash
node trilhas.js
```

```text saída
clipes: Dance, Death, Idle, Jump, No, Punch, Running, Sitting, Standing, ThumbsUp, Walking, WalkJump, Wave, Yes
Body.position            45 marcas no tempo
Head.quaternion          45 marcas no tempo
ShoulderR.quaternion     45 marcas no tempo
UpperArmR.quaternion     45 marcas no tempo
```

`ShoulderR.quaternion` quer dizer: "a rotação do osso `ShoulderR`". Entre uma marca e outra, o mixer calcula o meio do caminho.

## Um clipe feito à mão

Não é preciso ter um modelo. Uma porta que abre e fecha:

```js trecho
const porta2 = new THREE.Mesh(
  new THREE.BoxGeometry(1, 2, 0.1).translate(0.5, 0, 0), // gira pela borda
  new THREE.MeshStandardMaterial({ color: "sienna" }),
);
cena.add(porta2);

const tempos = [0, 1, 2, 3];
const angulos = [0, 1.8, 1.8, 0]; // abre, espera, fecha
const abrir = new THREE.AnimationClip("abrir", -1, [ // -1: a duração sai das trilhas
  new THREE.NumberKeyframeTrack(".rotation[y]", tempos, angulos),
]);
const mixer2 = new THREE.AnimationMixer(porta2);
mixer2.clipAction(abrir).play();
aCadaQuadro((segundos, delta) => mixer2.update(delta));
```

Para um movimento curto como esse, o [GSAP](/conceitos/gsap-com-threejs) é mais direto. O clipe compensa quando precisa ser gravado no modelo ou misturado a outros.

## Fim de um clipe

O mixer avisa. É assim que se sabe a hora de voltar a ficar parado depois de um pulo:

```js trecho
const mixer3 = new THREE.AnimationMixer(cubo);
mixer3.addEventListener("finished", (evento) => {
  console.log("terminou:", evento.action.getClip().name);
});
```

O `finished` só vem em ações com fim marcado. As que se repetem mandam `loop` a cada volta. O [próximo artigo](/conceitos/controlar-acoes-de-animacao) mostra como marcar o fim.

> [!nao] O modelo carregou, e nada se mexe
>
> Na ordem: falta o `mixer.update(delta)` no laço, falta o `play()`, ou o mixer foi criado com um objeto que **não contém** os nomes das trilhas. Use o `gltf.scene`, e não uma peça dele. No último caso, o console avisa: "No target node found".

> [!atencao] Imprima a lista de clipes
>
> O nome pode ser "Walk", "walk", "Armature|Walk" ou "mixamo.com". Um `console.log(animations.map((a) => a.name))` resolve a dúvida em um segundo.
