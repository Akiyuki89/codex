> [!definicao]
>
> Um movimento **independente do FPS** leva o mesmo tempo em qualquer tela. Para suavizar assim, a fração do `lerp` precisa ser calculada a partir do **tempo** que passou, e não de um número fixo por quadro.

> [!analogia] Um gole por visita
>
> Você combina: "toda vez que passar na cozinha, bebo 10% do que resta no copo". Quem passa **60 vezes** por dia esvazia mais devagar do que quem passa **120**. O copo certo é o que esvazia conforme o **relógio**, e não conforme as visitas.

```animacao
goles-por-visita-threejs
```

## O defeito, em números

O jeito comum, `x = lerp(x, alvo, 0.1)`, depois de meio segundo:

```js defeito.js
import * as THREE from "three";

const { lerp, damp } = THREE.MathUtils;

function simular(fps, passo) {
  let x = 0;
  for (let quadro = 0; quadro < fps / 2; quadro++) x = passo(x, 1 / fps);
  return x.toFixed(2);
}

for (const fps of [30, 60, 120]) {
  const fixo = simular(fps, (x) => lerp(x, 100, 0.1));
  const certo = simular(fps, (x, delta) => damp(x, 100, 6, delta));
  console.log(`${fps} fps | fixo: ${fixo} | damp: ${certo}`);
}
```

```bash
node defeito.js
```

```text saída
30 fps | fixo: 79.41 | damp: 95.02
60 fps | fixo: 95.76 | damp: 95.02
120 fps | fixo: 99.82 | damp: 95.02
```

Com a fração fixa, cada tela está em um lugar diferente. Com `damp`, as três estão **no mesmo ponto**.

## `damp`

```js trecho
x = THREE.MathUtils.damp(x, alvo, pressa, delta);
```

| Pressa | Sensação |
| --- | --- |
| 2 | Pesado, como um navio |
| 5 | Macio, bom para câmera |
| 10 | Ágil |
| 25 | Quase instantâneo |

Por dentro, é um `lerp` com a fração `1 - e^(-pressa × delta)`. É a conta de um copo que esvazia sozinho, igual à do [decaimento exponencial](/conceitos/crescimento-e-decaimento-exponencial).

## Com posição e giro

`damp` só aceita números. Para vetores, calcule a fração e use no `lerp`:

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro, camera, controles } from "./palco.js";

controles.enabled = false;
camera.position.set(0, 0, 6);
camera.lookAt(0, 0, 0);

const bola = new THREE.Mesh(
  new THREE.SphereGeometry(0.3),
  new THREE.MeshStandardMaterial({ color: "hotpink" }),
);
cena.add(bola);

const alvo = new THREE.Vector3();
addEventListener("pointermove", (evento) => {
  alvo.x = (evento.clientX / innerWidth - 0.5) * 8;
  alvo.y = (0.5 - evento.clientY / innerHeight) * 5;
});

const fracao = (pressa, delta) => 1 - Math.exp(-pressa * delta);

aCadaQuadro((segundos, delta) => {
  bola.position.lerp(alvo, fracao(5, delta));
});
```

A bola rosa segue o ponteiro com um atraso gostoso, igual em qualquer monitor. Para giros, troque por `quaternion.slerp(giroAlvo, fracao(5, delta))`.

## O susto da aba escondida

Quando a pessoa troca de aba, o navegador para de chamar o laço. Na volta, o `delta` pode valer 40 segundos. Com `damp`, o objeto só chega ao alvo. Com física ou velocidade, ele **atravessa a parede**.

```js trecho
const delta = Math.min(relogio.getDelta(), 0.1);
```

O `Timer` do Three.js, com `relogio.connect(document)`, já desconta o tempo em que a aba ficou escondida. O limite continua útil para um engasgo.

## O que não precisa de `damp`

- Um giro constante: `rotation.y += velocidade * delta` já está certo.
- Um caminho com começo, fim e duração: use `t = passado / duracao` e `lerp`.
- `damp` é para **perseguir** algo que muda o tempo todo, como o mouse.

> [!nao] Multiplicar a fração pelo delta
>
> `lerp(x, alvo, 5 * delta)` parece certo e quase é. Em um quadro lento, `5 * delta` passa de 1, e o objeto pula para o outro lado do alvo, tremendo.

> [!atencao] Ele nunca chega de verdade
>
> A cada quadro falta um pedacinho menor. Se você espera "chegou" para disparar algo, compare a distância com um valor pequeno, como `0.001`, e então copie o alvo.
