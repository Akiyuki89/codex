> [!definicao]
>
> **`traverse`** visita um objeto e todos os que estão dentro dele, em qualquer profundidade, e chama a sua função em cada um. É a forma de mexer em uma cena ou em um modelo inteiro.

> [!analogia] O carteiro do condomínio
>
> Ele entra em **cada bloco, cada andar, cada porta**, e entrega o mesmo folheto. Não precisa saber quantas portas existem. E, na porta da **casa de máquinas**, que não tem morador, ele não deixa nada.

```animacao
carteiro-do-condominio-threejs
```

## Uma casa para explorar

```js casa.js
import * as THREE from "three";

export function criarCasa() {
  const casa = new THREE.Group();
  casa.name = "casa";

  const sala = new THREE.Group();
  sala.name = "sala";

  const sofa = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1), new THREE.MeshStandardMaterial());
  sofa.name = "sofá";

  const mesa = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 1), new THREE.MeshStandardMaterial());
  mesa.name = "mesa";

  const lampada = new THREE.PointLight();
  lampada.name = "lâmpada";

  sala.add(sofa, mesa);
  casa.add(sala, lampada);
  return casa;
}
```

Agora, os três jeitos de olhar:

```js visitar.js
import { criarCasa } from "./casa.js";

const casa = criarCasa();

console.log("children:", casa.children.map((o) => o.name));

const nomes = [];
casa.traverse((objeto) => nomes.push(objeto.name));
console.log("traverse:", nomes);

console.log("procurar mesa:", casa.getObjectByName("mesa").type);
console.log("procurar piano:", casa.getObjectByName("piano"));
```

```bash
node visitar.js
```

```text saída
children: [ 'sala', 'lâmpada' ]
traverse: [ 'casa', 'sala', 'sofá', 'mesa', 'lâmpada' ]
procurar mesa: Mesh
procurar piano: undefined
```

`children` parou na primeira geração. `traverse` foi até o fundo e começou **pelo próprio** objeto.

## Mudar todos de uma vez

Nem todo mundo tem material. Luzes e grupos não têm. Pergunte com `isMesh`:

```js pintar.js
import { criarCasa } from "./casa.js";

const casa = criarCasa();

casa.traverse((objeto) => {
  if (!objeto.isMesh) return;
  objeto.material.color.set("teal");
  objeto.castShadow = true;
});

const sofa = casa.getObjectByName("sofá");
console.log(sofa.material.color.getHexString(), sofa.castShadow);
```

```bash
node pintar.js
```

```text saída
008080 true
```

| Pergunta | Verdadeira para |
| --- | --- |
| `objeto.isMesh` | Malhas |
| `objeto.isLight` | Luzes |
| `objeto.isGroup` | Grupos |
| `objeto.isCamera` | Câmeras |
| `objeto.isSkinnedMesh` | Malhas com esqueleto |

## Outras visitas

| Método | Visita |
| --- | --- |
| `traverseVisible` | Só quem está visível |
| `traverseAncestors` | Os pais, para cima, até a cena |
| `getObjectsByProperty("name", "roda")` | **Todos** com aquele valor |

`traverseAncestors` resolve um caso comum: você clicou no para-choque e quer saber de **qual carro** ele é.

```js dono.js
import { criarCasa } from "./casa.js";

const mesa = criarCasa().getObjectByName("mesa");

const donos = [];
mesa.traverseAncestors((pai) => donos.push(pai.name));
console.log("a mesa está em:", donos.join(" > "));
```

```bash
node dono.js
```

```text saída
a mesa está em: sala > casa
```

## Remover sem se perder

Tirar um objeto **durante** a visita muda a lista que está sendo percorrida. A visita quebra ou pula alguém. Junte primeiro, remova depois:

```js remover.js
import { criarCasa } from "./casa.js";

const casa = criarCasa();
const sala = casa.getObjectByName("sala");

try {
  sala.traverse((o) => { if (o.isMesh) o.removeFromParent(); });
} catch (erro) {
  console.log("durante a visita:", erro.name);
}

const outra = criarCasa();
const lista = [];
outra.traverse((o) => { if (o.isMesh) lista.push(o); });
for (const objeto of lista) objeto.removeFromParent();
console.log("juntando antes, sobraram na sala:", outra.getObjectByName("sala").children.length);
```

```bash
node remover.js
```

```text saída
durante a visita: TypeError
juntando antes, sobraram na sala: 0
```

> [!nao] `getObjectByName` dentro do laço de animação
>
> Ele percorre a árvore inteira, 60 vezes por segundo. Procure **uma vez**, guarde em uma variável e use a variável.

> [!atencao] Nomes do Blender podem mudar no caminho
>
> O leitor de glTF troca espaços por `_` e retira pontos: "Roda.001" chega como `Roda001`. Se a busca devolve `undefined`, imprima os nomes com um `traverse` antes de culpar o modelo.
