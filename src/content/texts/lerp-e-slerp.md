> [!definicao]
>
> **Interpolar** é calcular um valor **entre** dois outros. O **lerp** (interpolação linear) faz isso com números, posições e cores. O **slerp** faz com giros.

> [!analogia] O dimmer da sala
>
> O botão vai do **apagado** ao **aceso**. No meio, meia-luz. A 30%, uma luz fraquinha. O lerp é o botão: você diz em que ponto ele está, e recebe a luz correspondente.

```animacao
dimmer-da-sala-threejs
```

## A conta

`resultado = início + (fim - início) × t`, com `t` de 0 a 1.

```js conta.js
import * as THREE from "three";

const { lerp } = THREE.MathUtils;
console.log([0, 0.25, 0.5, 1].map((t) => lerp(10, 50, t)));

const a = new THREE.Vector3(0, 0, 0);
const b = new THREE.Vector3(4, 2, 0);
const meio = new THREE.Vector3().lerpVectors(a, b, 0.5);
console.log("no meio do caminho:", meio.toArray());

const cor = new THREE.Color("red").lerp(new THREE.Color("blue"), 0.5);
console.log("entre vermelho e azul:", cor.getStyle());
```

```bash
node conta.js
```

```text saída
[ 10, 20, 30, 50 ]
no meio do caminho: [ 2, 1, 0 ]
entre vermelho e azul: rgb(188,0,188)
```

`a.lerp(b, t)` muda o próprio `a`. `alvo.lerpVectors(a, b, t)` escreve em outro vetor e preserva os dois.

## Ir e voltar

A fração sai do tempo:

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const bola = new THREE.Mesh(
  new THREE.SphereGeometry(0.4),
  new THREE.MeshStandardMaterial(),
);
cena.add(bola);

const inicio = new THREE.Vector3(-2, 0, 0);
const fim = new THREE.Vector3(2, 1, 0);
const frio = new THREE.Color("dodgerblue");
const quente = new THREE.Color("tomato");
const DURACAO = 2;

aCadaQuadro((segundos) => {
  const reto = THREE.MathUtils.pingpong(segundos / DURACAO, 1); // 0 → 1 → 0
  const t = THREE.MathUtils.smoothstep(reto, 0, 1); // arranca e freia devagar

  bola.position.lerpVectors(inicio, fim, t);
  bola.material.color.lerpColors(frio, quente, t);
});
```

A bola vai e volta, mudando de azul para vermelho. Sem o `smoothstep`, ela bateria e voltaria como uma bola na parede.

## `slerp`: o mesmo para giros

Entre duas direções, a linha reta corta caminho por **dentro** da esfera. O *slerp* anda pela superfície, com velocidade igual do começo ao fim:

```js giro.js
import * as THREE from "three";

const eixo = new THREE.Vector3(0, 1, 0);
const fechada = new THREE.Quaternion();
const aberta = new THREE.Quaternion().setFromAxisAngle(eixo, THREE.MathUtils.degToRad(120));

for (const t of [0, 0.25, 0.5, 1]) {
  const porta = new THREE.Quaternion().slerpQuaternions(fechada, aberta, t);
  console.log(t, "->", THREE.MathUtils.radToDeg(fechada.angleTo(porta)).toFixed(0), "graus");
}
```

```bash
node giro.js
```

```text saída
0 -> 0 graus
0.25 -> 30 graus
0.5 -> 60 graus
1 -> 120 graus
```

Ele também escolhe o caminho mais curto. De 350 para 10 graus, gira 20, e não 340.

| Vou interpolar | Uso |
| --- | --- |
| Um número | `MathUtils.lerp` |
| Posição ou escala | `Vector3.lerpVectors` |
| Cor | `Color.lerpColors` |
| Giro | `Quaternion.slerpQuaternions` |
| Só o ângulo de uma porta | `MathUtils.lerp` em radianos |

## `t` fora de 0 e 1

Com `t = 1.5`, o lerp não para no fim: ele passa do ponto. Se o tempo pode estourar, prenda o valor com `MathUtils.clamp(t, 0, 1)`.

> [!nao] Fração fixa sem mudar o começo
>
> `bola.position.lerpVectors(inicio, fim, 0.1)` em todo quadro dá sempre o mesmo ponto. A bola não sai do lugar. Ou o `t` cresce, ou o ponto de partida muda.

> [!atencao] O truque do `lerp` sobre si mesmo
>
> `bola.position.lerp(alvo, 0.1)` a cada quadro anda 10% do que falta, e cria uma chegada macia. É muito usado e tem um defeito sério, que aparece em telas rápidas. O [próximo artigo](/conceitos/suavizar-sem-depender-do-fps) mostra e corrige.
