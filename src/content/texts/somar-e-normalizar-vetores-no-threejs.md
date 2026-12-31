> [!definicao]
>
> **Normalizar** um vetor é deixar o tamanho dele em 1, sem mudar a direção. O resultado se chama [vetor unitário](/conceitos/vetor-unitario). É uma seta que só diz "para lá".

> [!analogia] "Siga a placa"
>
> A placa da estrada aponta: **Recife, por ali**. Ela não diz a velocidade nem empurra o carro. Você decide se vai a 60 ou a 100. A placa é a direção normalizada. O velocímetro é outro número.

```animacao
placa-da-estrada-threejs
```

## Do inimigo até o jogador

```js perseguir.js
import * as THREE from "three";

const jogador = new THREE.Vector3(6, 0, 8);
const inimigo = new THREE.Vector3(0, 0, 0);

const caminho = jogador.clone().sub(inimigo);
console.log("caminho:", caminho.toArray(), "distância:", caminho.length());

const direcao = caminho.clone().normalize();
console.log("direção:", direcao.toArray(), "tamanho:", direcao.length());
```

```bash
node perseguir.js
```

```text saída
caminho: [ 6, 0, 8 ] distância: 10
direção: [ 0.6000000000000001, 0, 0.8 ] tamanho: 1
```

A ordem importa: **destino menos origem**. Ao contrário, o inimigo foge. O `0.6000000000000001` é arredondamento do computador e vale 0,6.

## Um passo por quadro

O passo é direção × velocidade × tempo desde o último quadro:

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const forma = new THREE.SphereGeometry(0.3);
const jogador = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "limegreen" }));
const inimigo = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "tomato" }));
inimigo.position.set(-3, 0, 0);
cena.add(jogador, inimigo, new THREE.GridHelper(10, 10));
camera.position.set(0, 6, 7);

const VELOCIDADE = 1.5; // metros por segundo
const direcao = new THREE.Vector3();

aCadaQuadro((segundos, delta) => {
  jogador.position.set(Math.cos(segundos / 2) * 2, 0, Math.sin(segundos / 2) * 2);

  direcao.subVectors(jogador.position, inimigo.position);
  const distancia = direcao.length();
  if (distancia < 0.6) return; // já encostou

  direcao.normalize();
  inimigo.position.addScaledVector(direcao, VELOCIDADE * delta);
});
```

A bola verde anda em círculo. A vermelha corre atrás dela, sempre na mesma velocidade, e para quando encosta.

`subVectors(a, b)` escreve `a - b` no vetor auxiliar. Assim nenhum objeto novo nasce dentro do laço.

## O atalho da diagonal

Teclas W e D apertadas juntas dão a direção `(1, 0, -1)`. O tamanho dela não é 1:

```js diagonal.js
import * as THREE from "three";

const reto = new THREE.Vector3(1, 0, 0);
const diagonal = new THREE.Vector3(1, 0, -1);

console.log("reto:", reto.length());
console.log("diagonal:", diagonal.length().toFixed(2));
console.log("diagonal normalizada:", diagonal.normalize().length().toFixed(2));
```

```bash
node diagonal.js
```

```text saída
reto: 1
diagonal: 1.41
diagonal normalizada: 1.00
```

Sem `normalize`, o personagem corre **41% mais rápido** na diagonal. Muito jogo antigo tinha esse defeito, e os jogadores andavam de lado o tempo todo.

## Métodos do dia a dia

| Método | Para quê |
| --- | --- |
| `a.distanceTo(b)` | Distância entre dois pontos |
| `a.distanceToSquared(b)` | O mesmo sem a raiz: mais rápido para **comparar** |
| `v.setLength(3)` | Mesma direção, tamanho 3 |
| `v.clampLength(0, 5)` | Velocidade máxima |
| `v.negate()` | Sentido contrário |
| `v.lerp(b, 0.5)` | [O ponto no meio do caminho](/conceitos/lerp-e-slerp) |

Para saber quem está a menos de 5 metros entre mil objetos, compare `distanceToSquared` com 25. Você economiza mil raízes quadradas.

> [!nao] Normalizar a posição
>
> `bola.position.normalize()` puxa a bola para perto do centro, a 1 de distância. Normalize **direções**. Posição não se normaliza.

> [!atencao] O vetor zero não tem direção
>
> Se o inimigo está exatamente em cima do jogador, a subtração dá `(0, 0, 0)`. O Three.js evita a divisão por zero e devolve zeros, sem erro. O seu código segue, e o inimigo fica parado. Por isso a cena confere a distância antes.
