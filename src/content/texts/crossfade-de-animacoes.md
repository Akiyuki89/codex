> [!definicao]
>
> **Crossfade** é trocar uma animação por outra **aos poucos**. Por uma fração de segundo, as duas tocam juntas: o peso de uma desce até zero enquanto o da outra sobe até um.

> [!analogia] O DJ
>
> Uma música está acabando. Ele não aperta "parar" e depois "tocar": a pista ficaria muda. Ele sobe o volume da próxima **enquanto** baixa o da atual. E antes acerta as **batidas**, para as duas marcarem o tempo juntas.

```animacao
dj-na-pista-threejs
```

## A função de troca

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: robo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(robo, new THREE.HemisphereLight("white", "dimgray", 2), new THREE.GridHelper(20, 20, "gray", "dimgray"));
camera.position.set(6, 4, 8);
controles.target.set(0, 2, 0);

const mixer = new THREE.AnimationMixer(robo);
const acoes = {};
for (const clipe of animations) acoes[clipe.name] = mixer.clipAction(clipe);

let atual = acoes.Idle;
atual.play();

function trocar(nome, duracao = 0.35) {
  const proxima = acoes[nome];
  if (proxima === atual) return;      // já está tocando
  proxima.reset().fadeIn(duracao).play();
  atual.fadeOut(duracao);
  atual = proxima;
}

const barra = document.createElement("div");
barra.style.cssText = "position:fixed;top:12px;left:12px;display:flex;gap:8px";
document.body.append(barra);
for (const nome of ["Idle", "Walking", "Running", "Dance"]) {
  const botao = Object.assign(document.createElement("button"), { textContent: nome });
  botao.onclick = () => trocar(nome);
  barra.append(botao);
}

aCadaQuadro((segundos, delta) => mixer.update(delta));
```

Clique nos quatro botões. O robô para, anda, corre e dança, e cada passagem leva um terço de segundo.

## O peso, visto de perto

```js pesos.js
import * as THREE from "three";

const objeto = new THREE.Object3D();
const mixer = new THREE.AnimationMixer(objeto);
const fixo = (nome, x) => new THREE.AnimationClip(nome, 1, [
  new THREE.NumberKeyframeTrack(".position[x]", [0, 1], [x, x]),
]);
const a = mixer.clipAction(fixo("parado", 0)).play();
const b = mixer.clipAction(fixo("andando", 10));
mixer.update(0);

b.reset().fadeIn(0.4).play();
a.fadeOut(0.4);
for (let i = 0; i <= 4; i++) {
  console.log(`${(i * 0.1).toFixed(1)} s`, "| peso de A", a.getEffectiveWeight().toFixed(2),
    "| peso de B", b.getEffectiveWeight().toFixed(2), "| resultado", objeto.position.x.toFixed(1));
  mixer.update(0.1);
}
```

```bash
node pesos.js
```

```text saída
0.0 s | peso de A 1.00 | peso de B 1.00 | resultado 0.0
0.1 s | peso de A 0.75 | peso de B 0.25 | resultado 2.5
0.2 s | peso de A 0.50 | peso de B 0.50 | resultado 5.0
0.3 s | peso de A 0.25 | peso de B 0.75 | resultado 7.5
0.4 s | peso de A 0.00 | peso de B 1.00 | resultado 10.0
```

Um clipe dizia "fique em 0", e o outro, "fique em 10". O mixer calcula a **média pelos pesos**, e o objeto desliza de um valor ao outro.

## Quanto tempo

Reagir a um golpe pede 0,1 segundo. Andar para correr, uns 0,25. De parado para dançar, meio segundo. Curto demais, há um tranco. Longo demais, o personagem parece **boiar** entre duas poses.

## Pés em sincronia

Andar e correr têm passo esquerdo e direito. Se um clipe está no esquerdo e o outro no direito, a média entre eles deixa as pernas **juntas**, e o personagem desliza por um instante. Comece o segundo no mesmo ponto do ciclo:

```js trecho
function trocarNoCompasso(de, para, duracao) {
  const ponto = de.time / de.getClip().duration; // 0 a 1 dentro do ciclo
  para.reset();
  para.time = ponto * para.getClip().duration;
  para.play();
  de.crossFadeTo(para, duracao, true); // true: ajusta também o ritmo
}
```

Funciona quando os dois ciclos começam com o mesmo pé. Combine isso com quem animou.

## Um gesto e volta

Pular, acenar, dar um soco: toca uma vez e retorna ao que estava antes.

```js trecho
function gesto(mixerDele, acaoDoGesto, voltarPara) {
  acaoDoGesto.setLoop(THREE.LoopOnce);
  acaoDoGesto.clampWhenFinished = true; // segura a pose até a troca acabar
  acaoDoGesto.reset().fadeIn(0.15).play();
  voltarPara.fadeOut(0.15);
  mixerDele.addEventListener("finished", function acabou({ action }) {
    if (action !== acaoDoGesto) return;
    mixerDele.removeEventListener("finished", acabou);
    acaoDoGesto.fadeOut(0.25);
    voltarPara.reset().fadeIn(0.25).play();
  });
}
```

Sem o `clampWhenFinished`, o gesto acaba, a pose some em um quadro, e a passagem começa do lugar errado.

## Estados com nome

Com muitos movimentos, os `if` se embaraçam. Escreva o que pode vir depois de quê. O nome disso é **máquina de estados**, e ela impede coisas como acenar no meio do pulo:

```ramos
O personagem está
Parado -> andar, pular, acenar
Andando -> parar, correr, pular
Correndo -> andar, pular
Pulando -> só cair
```

> [!nao] O personagem fica em pose de T durante a troca
>
> A soma dos pesos caiu abaixo de 1, e o mixer completou com a pose original. Aconteceu porque o clipe antigo recebeu `stop()` em vez de `fadeOut()`, ou porque o novo não recebeu `play()`.

> [!atencao] Troque só quando muda
>
> Chamar `trocar("Walking")` em todo quadro reinicia o passo sessenta vezes por segundo, e o robô treme no lugar. A linha `if (proxima === atual) return` evita isso.
