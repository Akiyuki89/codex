> [!definicao]
>
> O **delta** é quanto tempo passou entre o quadro anterior e este. O **Timer** é a classe do Three.js que mede isso, uma vez por quadro, e responde a todos com o mesmo número.

> [!analogia] O balde e a torneira
>
> Alguém pergunta quanta água tem no balde. Depende de **quanto tempo** a torneira ficou aberta, e não de quantas vezes você foi olhar. Quem vai olhar a cada minuto e quem vai a cada dez encontram o mesmo nível às três da tarde.

```animacao
balde-e-torneira-threejs
```

## Com e sem delta

Duas bolas, a mesma intenção: andar dois metros por segundo.

```js corrida.js
function correr(quadrosPorSegundo) {
  let semDelta = 0;
  let comDelta = 0;
  const delta = 1 / quadrosPorSegundo;
  for (let quadro = 0; quadro < quadrosPorSegundo; quadro++) { // um segundo inteiro
    semDelta += 2 / 60;     // "ajustado" em uma tela de 60
    comDelta += 2 * delta;  // dois metros por segundo
  }
  return `sem delta ${semDelta.toFixed(1)} m | com delta ${comDelta.toFixed(1)} m`;
}
for (const fps of [30, 60, 144]) console.log(`tela de ${fps}:`.padEnd(13), correr(fps));
```

```bash
node corrida.js
```

```text saída
tela de 30:   sem delta 1.0 m | com delta 2.0 m
tela de 60:   sem delta 2.0 m | com delta 2.0 m
tela de 144:  sem delta 4.8 m | com delta 2.0 m
```

Sem o delta, o jogo fica mais de duas vezes mais rápido em um monitor de 144 quadros por segundo. Muita gente já publicou assim.

## O Timer

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const relogio = new THREE.Timer();
relogio.connect(document); // aba escondida não acumula tempo

const ponteiro = new THREE.Mesh(
  new THREE.BoxGeometry(0.08, 1.6, 0.08).translate(0, 0.8, 0),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
const mostrador = new THREE.Mesh(
  new THREE.CylinderGeometry(2, 2, 0.1, 64).rotateX(Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: "whitesmoke" }),
);
ponteiro.position.z = 0.1;
cena.add(mostrador, ponteiro);
camera.position.set(0, 0, 6);
camera.lookAt(0, 0, 0);

addEventListener("keydown", (evento) => {
  const ritmo = { 0: 0, 1: 1, 2: 0.2, 3: 3 }[evento.key]; // pausa, normal, lento, rápido
  if (ritmo !== undefined) relogio.setTimescale(ritmo);
});

renderer.setAnimationLoop(() => {
  relogio.update();                                 // uma vez por quadro
  const delta = Math.min(relogio.getDelta(), 0.1);  // nunca mais que um décimo
  ponteiro.rotation.z -= delta * Math.PI * 0.5;     // um quarto de volta por segundo
  renderer.render(cena, camera);
});
```

Um ponteiro vermelho dá uma volta a cada quatro segundos. As teclas 0, 1, 2 e 3 pausam, voltam ao normal, deixam lento e aceleram.

| Método | Devolve ou faz |
| --- | --- |
| `update()` | Mede. Chame **uma vez**, no começo do quadro |
| `getDelta()` | Segundos desde o quadro anterior |
| `getElapsed()` | Segundos desde o começo |
| `setTimescale(x)` | Ritmo: 1 é o normal |
| `connect(document)` | Não conta o tempo com a aba escondida |

## Por que não o Clock

Tutoriais usam `THREE.Clock`. Ele está em desuso desde a r183 e mostra um aviso no console. O problema dele: **perguntar** o tempo já zerava a conta. Duas chamadas a `getDelta()` no mesmo quadro davam o valor certo na primeira e quase zero na segunda. No `Timer`, só o `update()` mede, e todos leem o mesmo número.

## O pulo depois da travada

A página engasga por dois segundos, e o próximo delta vem valendo **2**. Um personagem que anda cinco metros por segundo dá um salto de dez e atravessa a parede. O `Math.min(delta, 0.1)` corta isso: depois de uma travada, o jogo fica um instante em câmera lenta, e ninguém percebe.

## Acumular ou calcular

| Jeito | Exemplo | Bom para |
| --- | --- | --- |
| Somar com o delta | `x += velocidade * delta` | O que muda de rumo: jogador, física |
| Calcular pelo tempo total | `x = Math.sin(tempo)` | O que se repete: flutuar, girar, pulsar |

O segundo jeito nunca erra nem acumula sobra. O primeiro permite parar, virar e reagir.

## Física pede passo fixo

Uma mola ou uma colisão calculada com deltas que variam dá resultados que variam. A saída é andar sempre em passos **iguais**, quantos couberem no tempo que passou:

```js trecho
const passo = 1 / 60;
let sobra = 0;
aCadaQuadro((segundos, delta) => {
  sobra += Math.min(delta, 0.1);
  while (sobra >= passo) {
    cubo.position.x += Math.sin(segundos) * passo; // um passo da simulação
    sobra -= passo;
  }
});
```

> [!nao] Um `update()` por objeto
>
> Cada chamada mede de novo, e o delta fica perto de zero para quem vem depois. O `Timer` é **um** para a cena inteira. Passe o delta para as funções, como faz o `aCadaQuadro`.

> [!atencao] Câmera lenta em uma linha
>
> Se tudo na cena usa o mesmo delta, `setTimescale(0.2)` deixa o mundo inteiro devagar: personagens, partículas e física. Os menus, que usam CSS, seguem normais.
