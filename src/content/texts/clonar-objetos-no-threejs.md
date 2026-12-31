> [!definicao]
>
> **`clone()`** cria outro objeto com a mesma posição, o mesmo giro, a mesma escala e os mesmos filhos. A **geometria** e o **material** não são copiados: os dois objetos usam os mesmos.

> [!analogia] Irmãos que dividem o guarda-roupa
>
> São duas pessoas, cada uma no seu lugar. Mas as roupas são **as mesmas**. Se um tinge a camisa de azul, o outro sai de azul também. Quer a sua própria camisa? Compre outra.

```animacao
irmaos-e-guarda-roupa-threejs
```

## O que é copiado e o que é dividido

```js dividir.js
import * as THREE from "three";

const original = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: "red" }),
);
original.position.x = 5;

const copia = original.clone();
copia.position.x = 9;

console.log("posições:", original.position.x, copia.position.x);
console.log("mesma geometria?", original.geometry === copia.geometry);
console.log("mesmo material?", original.material === copia.material);

copia.material.color.set("blue");
console.log("cor do original:", original.material.color.getHexString());
```

```bash
node dividir.js
```

```text saída
posições: 5 9
mesma geometria? true
mesmo material? true
cor do original: 0000ff
```

Pintei a cópia, e o original ficou azul (`0000ff`). Não é defeito. Mil caixas com uma geometria só gastam a memória de **uma**.

| Parte | No clone |
| --- | --- |
| Posição, giro, escala, nome | Copiados |
| Filhos | Clonados também |
| Geometria e material | Os mesmos |
| `userData` | Copiado como texto JSON: funções e datas se perdem |

## Uma cor para cada um

Clone o material junto:

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const modelo = new THREE.Mesh(
  new THREE.TorusGeometry(0.4, 0.16, 16, 48),
  new THREE.MeshStandardMaterial({ color: "white" }),
);

["tomato", "gold", "limegreen", "dodgerblue"].forEach((cor, i) => {
  const rosca = modelo.clone();
  rosca.material = modelo.material.clone();
  rosca.material.color.set(cor);
  rosca.position.x = (i - 1.5) * 1.1;
  cena.add(rosca);
});
```

Quatro roscas, cada uma de uma cor, e uma só geometria na memória.

Se as cores se repetem, crie **um material por cor** e divida entre as peças. Quatro materiais servem para mil roscas.

## Um modelo inteiro

Em um modelo com muitas peças, percorra e clone os materiais:

```js trecho
function clonarComTinta(modelo) {
  const copia = modelo.clone();
  copia.traverse((objeto) => {
    if (objeto.isMesh) objeto.material = objeto.material.clone();
  });
  return copia;
}
```

## Personagens com esqueleto

O `clone` comum copia a pele, mas ela continua presa **ao esqueleto do original**. O segundo personagem repete os gestos do primeiro ou aparece esticado. O addon resolve:

```js esqueleto.js
import * as THREE from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const osso = new THREE.Bone();
const pele = new THREE.SkinnedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
pele.add(osso);
pele.bind(new THREE.Skeleton([osso]));
const personagem = new THREE.Group().add(pele);

const errado = personagem.clone();
const certo = clone(personagem);

const ossoUsado = (grupo) => grupo.children[0].skeleton.bones[0];
console.log("clone comum usa o osso do original?", ossoUsado(errado) === osso);
console.log("SkeletonUtils usa o osso do original?", ossoUsado(certo) === osso);
```

```bash
node esqueleto.js
```

```text saída
clone comum usa o osso do original? true
SkeletonUtils usa o osso do original? false
```

## Quantos quer?

```ramos
Quantas cópias?
Algumas, que mudam separadas -> clone
Personagens animados -> SkeletonUtils.clone
Centenas da mesma forma -> InstancedMesh, em um só pedido de desenho
```

> [!nao] Clonar dentro do laço de animação
>
> Cada quadro cria mais um objeto. Em um minuto são 3.600, e a memória acaba. Crie todos antes e mostre ou esconda.

> [!atencao] `dispose` afeta todos os que dividem
>
> Ao descartar um clone com `geometry.dispose()`, você libera a geometria **do original também**. O Three.js a envia de novo à placa quando precisar, com um engasgo. Descarte a geometria só quando o último sair.
