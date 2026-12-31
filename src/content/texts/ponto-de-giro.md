> [!definicao]
>
> O **ponto de giro**, ou **pivô**, é o lugar em volta do qual o objeto gira e cresce. No Three.js, é o ponto `(0, 0, 0)` da geometria, que nas formas prontas fica no **centro**.

> [!analogia] A régua na mesa
>
> Aperte o dedo no **meio** da régua e empurre: ela gira como hélice. Aperte na **ponta**: ela varre a mesa como um limpador de para-brisa. A régua é a mesma. Mudou o lugar do dedo.

```animacao
dedo-na-regua-threejs
```

## O problema

Uma porta de 1 metro. Girar 90 graus pelo centro faz metade dela entrar na parede. Precisamos girar pela borda.

## Jeito 1: mover a geometria

Se a forma é sua, desloque os pontos uma vez, na criação:

```js trecho
const forma = new THREE.BoxGeometry(1, 2, 0.05);
forma.translate(0.5, 1, 0); // a borda esquerda e o chão ficam no zero
```

Não confunda com `porta.position`. `translate` na geometria muda **os pontos**. A posição do objeto continua zero.

## Jeito 2: um grupo como dobradiça

Serve para qualquer modelo, até os que vêm prontos. O grupo fica **na dobradiça**, e a porta, deslocada dentro dele:

```js trecho
const dobradica = new THREE.Group();
dobradica.position.set(-0.5, 0, 0);
porta.position.set(0.5, 1, 0);
dobradica.add(porta);
dobradica.rotation.y = Math.PI / 2;
```

## Jeito 3: a propriedade `pivot`

Desde a versão r183, de fevereiro de 2026, todo objeto tem `pivot`. Você diz o ponto, no espaço do próprio objeto, e o giro e a escala passam a acontecer em volta dele:

```js trecho
porta.pivot = new THREE.Vector3(-0.5, 0, 0);
porta.rotation.y = Math.PI / 2;
```

## Os três, lado a lado

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const madeira = new THREE.MeshStandardMaterial({ color: "peru" });
camera.position.set(0, 2, 7);

const formaMovida = new THREE.BoxGeometry(1, 2, 0.05).translate(0.5, 0, 0);
const porta1 = new THREE.Mesh(formaMovida, madeira);
porta1.position.x = -3;

const dobradica = new THREE.Group();
dobradica.position.x = -0.5;
const porta2 = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.05), madeira);
porta2.position.x = 0.5;
dobradica.add(porta2);

const porta3 = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.05), madeira);
porta3.position.x = 2.5;
porta3.pivot = new THREE.Vector3(-0.5, 0, 0);

cena.add(porta1, dobradica, porta3);

aCadaQuadro((segundos) => {
  const abertura = (Math.sin(segundos) * 0.5 + 0.5) * 1.5;
  porta1.rotation.y = -abertura;
  dobradica.rotation.y = -abertura;
  porta3.rotation.y = -abertura;
});
```

Três portas abrem e fecham do mesmo jeito, presas pela borda esquerda.

Conferindo o `pivot` em números, sem desenhar:

```js conferir.js
import * as THREE from "three";

const porta = new THREE.Object3D();
porta.pivot = new THREE.Vector3(-0.5, 0, 0);
porta.rotation.y = -Math.PI / 2;
porta.updateMatrixWorld();

const ver = (x) => porta.localToWorld(new THREE.Vector3(x, 0, 0)).toArray().map((n) => +n.toFixed(2) + 0);
console.log("borda da dobradiça:", ver(-0.5));
console.log("borda da maçaneta: ", ver(0.5));
```

```bash
node conferir.js
```

```text saída
borda da dobradiça: [ -0.5, 0, 0 ]
borda da maçaneta:  [ -0.5, 0, 1 ]
```

A dobradiça não saiu do lugar. A maçaneta deu um quarto de volta.

## Qual usar

| Situação | Jeito |
| --- | --- |
| Forma criada por você | `geometry.translate` |
| Modelo que veio de um arquivo | Grupo ou `pivot` |
| O mesmo objeto com pivôs que mudam | `pivot` |
| Projeto em versão anterior à r183 | Geometria ou grupo |
| Vários objetos dividem a mesma geometria | Grupo ou `pivot`: mexer na geometria muda todos |

## Trazer o centro para o zero

Alguns modelos vêm com o zero longe da forma, e giram como um satélite. `geometry.center()` traz o meio da caixa para o zero.

> [!nao] Corrigir com posição a cada quadro
>
> Calcular seno e cosseno para "puxar a porta de volta" enquanto ela gira funciona até alguém mudar a largura. Mude o pivô, e a conta desaparece.

> [!atencao] O pivô também manda no crescimento
>
> Uma barra de gráfico com o zero no centro cresce para cima e **para baixo**. Com `forma.translate(0, 0.5, 0)`, ela cresce só para cima, a partir do chão. É o mesmo truque da porta.
