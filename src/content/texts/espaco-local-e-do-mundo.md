> [!definicao]
>
> O **espaço local** é medido a partir do pai do objeto. O **espaço do mundo** é medido a partir do centro da cena. A mesma maçaneta está "a 80 cm da dobradiça" e "a 12 metros do portão".

> [!analogia] O passageiro do ônibus
>
> Dona Lúcia está na **poltrona 7**. Isso não muda a viagem inteira. Para quem está na calçada, ela passou pela praça, pela ponte e pelo mercado. Poltrona é o espaço local. Rua é o mundo.

```animacao
passageiro-no-onibus-threejs
```

## Os dois endereços

```js onibus.js
import * as THREE from "three";

const cena = new THREE.Scene();
const onibus = new THREE.Group();
const lucia = new THREE.Object3D();

cena.add(onibus);
onibus.add(lucia);
lucia.position.set(1, 0, 2); // a poltrona

for (const rua of [0, 50, 100]) {
  onibus.position.x = rua;
  const noMundo = lucia.getWorldPosition(new THREE.Vector3());
  console.log("poltrona", lucia.position.toArray(), "| rua", noMundo.toArray());
}
```

```bash
node onibus.js
```

```text saída
poltrona [ 1, 0, 2 ] | rua [ 1, 0, 2 ]
poltrona [ 1, 0, 2 ] | rua [ 51, 0, 2 ]
poltrona [ 1, 0, 2 ] | rua [ 101, 0, 2 ]
```

`getWorldPosition` já atualiza as matrizes sozinho. Os irmãos dele são `getWorldQuaternion`, `getWorldScale` e `getWorldDirection`.

## Converter um ponto qualquer

Nem sempre o ponto é um objeto. Pode ser a ponta do canhão, a quatro unidades do centro do tanque:

```js tanque.js
import * as THREE from "three";

const tanque = new THREE.Object3D();
tanque.position.set(10, 0, 0);
tanque.rotation.y = Math.PI / 2;
tanque.updateMatrixWorld();

const arredondar = (v) => v.toArray().map((n) => Math.round(n) + 0);

const ponta = tanque.localToWorld(new THREE.Vector3(0, 1, 4));
console.log("a bala nasce em", arredondar(ponta));

const inimigo = new THREE.Vector3(18, 0, 0);
const visto = tanque.worldToLocal(inimigo.clone());
console.log("para o tanque, o inimigo está em", arredondar(visto));
```

```bash
node tanque.js
```

```text saída
a bala nasce em [ 14, 1, 0 ]
para o tanque, o inimigo está em [ 0, 0, 8 ]
```

A segunda resposta é muito útil. No espaço do tanque, `z` positivo quer dizer **na minha frente**, não importa para onde ele esteja virado. `x` positivo é um lado, e negativo é o outro.

Os dois métodos **mudam o vetor** que recebem. Por isso o `clone()`.

| Método | De | Para |
| --- | --- | --- |
| `pai.localToWorld(v)` | Local do pai | Mundo |
| `pai.worldToLocal(v)` | Mundo | Local do pai |

## A matriz atrasada

Você move e converte na mesma linha de código. O Three.js só atualiza as matrizes **ao desenhar**, então a conversão usa os números velhos:

```js atraso.js
import * as THREE from "three";

const caixa = new THREE.Object3D();
caixa.position.x = 5;

const antes = new THREE.Vector3().applyMatrix4(caixa.matrixWorld);
caixa.updateWorldMatrix(true, false);
const depois = new THREE.Vector3().applyMatrix4(caixa.matrixWorld);

console.log("sem atualizar:", antes.x, "| atualizando:", depois.x);
```

```bash
node atraso.js
```

```text saída
sem atualizar: 0 | atualizando: 5
```

`updateWorldMatrix(true, false)` quer dizer: atualize os pais, não precisa atualizar os filhos.

## Trocar de pai sem sair do lugar

O personagem pega uma espada do chão. Com `add`, ela pularia para outro ponto, porque a posição passaria a ser contada a partir da mão. Com `attach`, ela fica onde está:

```js trocar.js
import * as THREE from "three";

const cena = new THREE.Scene();
const mao = new THREE.Group();
mao.position.set(3, 1, 0);
const espada = new THREE.Object3D();
espada.position.set(4, 0, 0);
cena.add(mao, espada);

mao.attach(espada);
console.log("na mão:", espada.position.toArray());
console.log("no mundo:", espada.getWorldPosition(new THREE.Vector3()).toArray());
```

```bash
node trocar.js
```

```text saída
na mão: [ 1, -1, 0 ]
no mundo: [ 4, 0, 0 ]
```

> [!nao] Medir distância entre `position` de objetos com pais diferentes
>
> Uma está contada da calçada, e a outra, do ônibus. Leve as duas para o mundo com `getWorldPosition` e então compare.

> [!atencao] Escala do pai entra na conta
>
> Se o pai tem `scale` 2, um filho em `position.x = 3` aparece a 6 no mundo, com o dobro do tamanho. É a causa mais comum de "coloquei em 3 e ele está em outro lugar".
