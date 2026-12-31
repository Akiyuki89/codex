> [!definicao]
>
> Os objetos da cena formam uma **árvore**, chamada ***scene graph***. Cada um tem um **pai** e pode ter vários **filhos**. O filho vive no mundo do pai: se o pai anda, gira ou cresce, ele vai junto.

> [!analogia] O carrossel dentro do navio
>
> A criança gira no cavalinho. O carrossel gira no convés. O navio navega. Ninguém calcula o caminho **completo** da criança. O cavalinho cuida do dele, o carrossel, do dele, e o navio, do dele. O caminho complicado aparece sozinho.

```animacao
carrossel-no-navio-threejs
```

## A família

```text árvore da cena
cena
├── sol                      (parado no centro)
└── órbita da Terra          (gira devagar, no centro)
    └── lugar da Terra       (parado, a 3 do sol)
        ├── Terra            (gira em volta de si)
        └── órbita da Lua    (gira depressa)
            └── Lua          (parada, a 0,7 da Terra)
```

O truque está nas **órbitas**. Elas são objetos vazios que ficam no centro e giram. O planeta fica preso longe do centro, e o giro do vazio o carrega em volta.

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const forma = new THREE.SphereGeometry(1, 32, 16);

function astro(cor, raio) {
  const malha = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: cor }));
  malha.scale.setScalar(raio);
  return malha;
}

const sol3d = new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ color: "gold" }));
sol3d.scale.setScalar(0.8);

const orbitaDaTerra = new THREE.Group();
const lugarDaTerra = new THREE.Group();
const orbitaDaLua = new THREE.Group();
const terra = astro("dodgerblue", 0.35);
const lua = astro("lightgray", 0.12);

lugarDaTerra.position.x = 3;
lua.position.x = 0.7;

cena.add(sol3d, orbitaDaTerra);
orbitaDaTerra.add(lugarDaTerra);
lugarDaTerra.add(terra, orbitaDaLua);
orbitaDaLua.add(lua);
camera.position.set(0, 4, 7);

aCadaQuadro((segundos) => {
  orbitaDaTerra.rotation.y = segundos * 0.5;
  terra.rotation.y = segundos * 3;
  orbitaDaLua.rotation.y = segundos * 2;
});
```

Três linhas de animação, e a Lua faz um caminho cheio de ondas que daria trabalho calcular à mão.

## Por que a Lua não é filha da Terra

A `terra` tem escala 0,35 e gira rápido em volta de si. Se a Lua fosse filha dela, **encolheria** para 0,35 do tamanho e daria uma volta a cada giro do planeta. O `lugarDaTerra` resolve: ele tem a posição, mas não tem escala nem giro.

Essa é a regra: **separe quem segura de quem aparece**.

## Um pai de cada vez

```js pais.js
import * as THREE from "three";

const mesa = new THREE.Group();
mesa.name = "mesa";
const prateleira = new THREE.Group();
prateleira.name = "prateleira";
const vaso = new THREE.Object3D();

mesa.add(vaso);
console.log("pai:", vaso.parent.name, "| filhos da mesa:", mesa.children.length);

prateleira.add(vaso);
console.log("pai:", vaso.parent.name, "| filhos da mesa:", mesa.children.length);
```

```bash
node pais.js
```

```text saída
pai: mesa | filhos da mesa: 1
pai: prateleira | filhos da mesa: 0
```

`add` em outro pai **tira** do primeiro. O mesmo objeto nunca está em dois lugares. Para isso, [clone](/conceitos/clonar-objetos-no-threejs).

## Entrar no carro

O jogador entra no carro: passa a ser filho dele. Com `add`, ele pula para outro ponto, porque a posição passa a ser contada do carro. Com `attach`, ele fica onde está no mundo e segue com o carro dali em diante:

```js trecho
carro.attach(jogador); // entra
cena.attach(jogador);  // sai, no lugar em que o carro parou
```

| Preciso de | Método |
| --- | --- |
| Pôr dentro, em uma posição local que eu escolho | `add` |
| Pôr dentro sem sair do lugar | `attach` |
| Tirar do pai | `removeFromParent` |

> [!nao] Animar a posição do mundo com seno e cosseno quando há um pai para isso
>
> `x = cos(t) * 3 + cos(t * 7) * 0.7` funciona para a Lua. Ao mudar o tamanho da órbita, você refaz a conta inteira. Com a hierarquia, muda um número.

> [!atencao] Árvores fundas custam
>
> O Three.js percorre a árvore a cada quadro para atualizar matrizes. Dezenas de níveis e milhares de grupos vazios, comuns em arquivos de CAD, pesam mesmo sem aparecer. Achate o que nunca se move.
