> [!definicao]
>
> **Vector3** é um objeto com três números: `x`, `y` e `z`. Ele pode significar um **ponto** ("a mesa está aqui") ou uma **direção** ("o vento sopra para lá"). Quem decide o significado é você.

> [!analogia] O bilhete e a fotocópia
>
> Você entrega ao colega **o seu** bilhete com um endereço. Ele rabisca por cima, e o seu endereço muda também, porque o papel é o mesmo. Se tivesse entregado uma **fotocópia**, cada um rabiscava o seu.

```animacao
bilhete-e-fotocopia-threejs
```

## Criar e ler

```js basico.js
import * as THREE from "three";

const ponto = new THREE.Vector3(1, 2, 3);
ponto.x = 10;
ponto.y += 5;
console.log(ponto);

ponto.set(0, 1, 0);
console.log("depois do set:", ponto.toArray());
```

```bash
node basico.js
```

```text saída
Vector3 { x: 10, y: 7, z: 3 }
depois do set: [ 0, 1, 0 ]
```

`position` e `scale` de qualquer objeto são `Vector3`. O que você aprende aqui serve nos dois.

## A armadilha: os métodos mudam o vetor

```js armadilha.js
import * as THREE from "three";

const casa = new THREE.Vector3(1, 0, 0);
const passo = new THREE.Vector3(0, 0, 2);

const errado = casa.add(passo);
console.log("casa mudou:", casa.toArray());
console.log("são o mesmo objeto?", errado === casa);

const portao = new THREE.Vector3(1, 0, 0);
const certo = portao.clone().add(passo);
console.log("portão intacto:", portao.toArray(), "e o novo:", certo.toArray());
```

```bash
node armadilha.js
```

```text saída
casa mudou: [ 1, 0, 2 ]
são o mesmo objeto? true
portão intacto: [ 1, 0, 0 ] e o novo: [ 1, 0, 2 ]
```

`add` soma **dentro** de `casa` e devolve a própria `casa`. Para guardar o original, comece com `clone()`.

| Quero | Uso |
| --- | --- |
| Uma cópia nova | `a.clone()` |
| Passar os valores de `b` para `a` | `a.copy(b)` |
| Escrever três números | `a.set(x, y, z)` |
| Comparar | `a.equals(b)`, e não `a === b` |

## Copiar a posição de um objeto

```js posicao.js
import * as THREE from "three";

const lider = new THREE.Object3D();
const seguidor = new THREE.Object3D();
lider.position.set(5, 0, 0);

try {
  seguidor.position = lider.position;
} catch (erro) {
  console.log(erro.name + ":", erro.message);
}

seguidor.position.copy(lider.position);
lider.position.x = 99;
console.log("seguidor continua em", seguidor.position.x);
```

```bash
node posicao.js
```

```text saída
TypeError: Cannot assign to read only property 'position' of object '#<Object3D>'
seguidor continua em 5
```

O Three.js protege `position`, `rotation`, `quaternion` e `scale`: não dá para trocar o objeto inteiro. Use `copy` ou `set`.

## Ponto ou direção?

| | Ponto | Direção |
| --- | --- | --- |
| Pergunta | Onde? | Para que lado? |
| Exemplo | A mesa em `(2, 0, 1)` | Para cima, `(0, 1, 0)` |
| O tamanho importa? | Sim | Em geral, vale 1 |
| Somar dois | Raramente faz sentido | Combina os movimentos |

Subtrair dois pontos dá a direção de um para o outro. O [próximo artigo](/conceitos/somar-e-normalizar-vetores-no-threejs) usa isso para fazer um inimigo perseguir o jogador.

## Economizar no laço

A 60 quadros por segundo, com cem objetos, um `new` por objeto cria seis mil vetores por segundo. O navegador para de vez em quando para recolher o lixo, e a animação engasga. Crie um vetor fora e reaproveite:

```js trecho
const auxiliar = new THREE.Vector3();

aCadaQuadro((segundos, delta) => {
  auxiliar.copy(velocidade).multiplyScalar(delta);
  bola.position.add(auxiliar);
});
```

`bola.position.addScaledVector(velocidade, delta)` faz as duas linhas em uma, sem vetor extra.

> [!sim] Encadeie
>
> Os métodos devolvem o próprio vetor, então `a.clone().sub(b).normalize()` lê como uma frase.

> [!nao] Guardar `objeto.position` achando que guardou o valor
>
> `const inicio = bola.position` é o bilhete original. Quando a bola andar, `inicio` anda junto. Escreva `bola.position.clone()`.

> [!atencao] Existem o `Vector2` e o `Vector4`
>
> `Vector2` aparece em medidas de tela e coordenadas de imagem. Os métodos têm os mesmos nomes, então nada precisa ser aprendido de novo.
