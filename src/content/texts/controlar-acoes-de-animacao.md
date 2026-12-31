> [!definicao]
>
> Cada **ação** tem os próprios controles: quantas vezes repete, em que velocidade anda, onde está e o que acontece no fim.

> [!analogia] A fita cassete
>
> Aperta, toca. **Pausa**, e ela fica no mesmo ponto. **Rebobina** para ouvir outra vez. Acabou o lado A, e há aparelhos que param e aparelhos que **viram** a fita sozinhos. A música gravada é a mesma: mudam os botões.

```animacao
fita-cassete-threejs
```

## Uma vez, e fica

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: robo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(robo, new THREE.HemisphereLight("white", "dimgray", 2));
camera.position.set(3, 4, 9);
controles.target.set(0, 2.2, 0);

const mixer = new THREE.AnimationMixer(robo);
const acao = (nome) => mixer.clipAction(THREE.AnimationClip.findByName(animations, nome));

const sentar = acao("Sitting");
sentar.setLoop(THREE.LoopOnce);   // toca uma vez
sentar.clampWhenFinished = true;  // e fica sentado

mixer.addEventListener("finished", ({ action }) => {
  console.log(action.getClip().name, "acabou no segundo", action.time.toFixed(2));
});

const barra = document.createElement("div");
barra.style.cssText = "position:fixed;top:12px;left:12px;display:flex;gap:8px";
document.body.append(barra);
const botao = (texto, fazer) => {
  const b = document.createElement("button");
  b.textContent = texto;
  b.addEventListener("click", fazer);
  barra.append(b);
};
botao("Sentar", () => {
  sentar.paused = false;
  sentar.timeScale = 1;
  sentar.reset().play(); // volta ao começo e toca
});
botao("Levantar", () => {
  sentar.paused = false;
  sentar.timeScale = -1; // de trás para a frente
  sentar.play();
});

aCadaQuadro((segundos, delta) => mixer.update(delta));
```

O console mostra o fim de cada movimento, depois de um clique em cada botão:

```text console
Sitting acabou no segundo 0.42
Sitting acabou no segundo 0.00
Sitting acabou no segundo 0.42
```

"Sentar" dobra as pernas do robô, e ele permanece assim. "Levantar" toca **a mesma** gravação ao contrário, do fim até o segundo zero.

## Como repetir

| Modo | Faz |
| --- | --- |
| `THREE.LoopRepeat` | Volta ao começo. É o padrão, para sempre |
| `THREE.LoopPingPong` | Vai e volta |
| `THREE.LoopOnce` | Uma vez |

`setLoop(THREE.LoopRepeat, 3)` toca três vezes e para. Sem o `clampWhenFinished`, ao parar o objeto **volta à pose original** em um pulo.

## Os botões

| Quero | Escrevo |
| --- | --- |
| Pausar e continuar | `acao.paused = true` e depois `false` |
| Parar e soltar o objeto | `acao.stop()` |
| Tocar de novo | `acao.reset().play()` |
| Dobro da velocidade | `acao.timeScale = 2` |
| Ir para um ponto | `acao.time = 0.5` |
| Esperar antes de começar | `acao.startAt(mixer.time + 1)` |
| Tudo mais devagar | `mixer.timeScale = 0.3` |

## A animação na mão da pessoa

Uma barra deslizante, ou a rolagem da página, pode escolher o **instante**. Pause a ação e mande no tempo:

```js trecho
const clipe = new THREE.AnimationClip("subir", 2, [
  new THREE.NumberKeyframeTrack(".position[y]", [0, 2], [0, 1.5]),
]);
const mixerDoCubo = new THREE.AnimationMixer(cubo);
const subir = mixerDoCubo.clipAction(clipe).play();
subir.paused = true;

const regua = document.createElement("input");
regua.type = "range";
regua.max = 100;
regua.addEventListener("input", () => {
  subir.time = (regua.value / 100) * clipe.duration;
  mixerDoCubo.update(0); // aplica sem avançar o tempo
});
document.body.append(regua);
```

Assim se faz a "vista explodida" de um produto: o desmonte foi gravado no Blender, e a pessoa controla até onde abrir.

## Combinar com os passos

Um andar gravado para dois metros por segundo, em um personagem que anda a três, faz os pés **patinarem**. Ajuste o ritmo à velocidade:

```js trecho
const velocidadeDoClipe = 2; // metros por segundo em que a gravação parece certa
const velocidadeAtual = 3;
const mixerDaPeca = new THREE.AnimationMixer(peca);
mixerDaPeca.timeScale = velocidadeAtual / velocidadeDoClipe; // 1,5
```

Muito acima ou abaixo de 1, o truque aparece. Nessa hora, troque de clipe: de andar para correr, com [suavidade](/conceitos/crossfade-de-animacoes).

> [!nao] A animação toca só na primeira vez
>
> Uma ação de `LoopOnce` terminou e está **parada no fim**. O `play()` sozinho não volta ao começo. Use `reset().play()`.

> [!atencao] Abrir e fechar com um clipe só
>
> Portas, gavetas e tampas não precisam de duas gravações. Grave a abertura e use `timeScale = -1` para fechar. Se a pessoa clicar no meio do caminho, o movimento inverte dali mesmo.
