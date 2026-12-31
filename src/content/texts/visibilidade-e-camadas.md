> [!definicao]
>
> **`visible`** liga e desliga o desenho de um objeto. **Camadas** (*layers*) são 32 etiquetas numeradas: cada câmera escolhe quais etiquetas quer ver.

> [!analogia] As pulseiras do parque
>
> Todo visitante entra com a pulseira branca. Quem pagou a mais tem **também** a dourada. O portão do brinquedo só confere: "tem alguma pulseira que eu aceito?". O objeto usa a pulseira, e a câmera é o portão.

```animacao
pulseiras-do-parque-threejs
```

## Esconder

```js trecho
fantasma.visible = false; // some, e os filhos dele também
fantasma.visible = true;
```

O objeto continua na memória e na árvore, pronto para voltar. É melhor que `remove` e `add` quando ele aparece e some muitas vezes.

| Quero | Uso |
| --- | --- |
| Esconder e voltar | `visible` |
| Esconder só a malha, e não os filhos | `material.visible = false` |
| Tirar de vez | `remove` e [`dispose`](/conceitos/nomear-e-remover-objetos) |
| Sumir aos poucos | `material.opacity`, com [cuidados](/conceitos/transparencia-no-threejs) |

## Camadas

```js camadas.js
import * as THREE from "three";

const camera = new THREE.PerspectiveCamera();
const parede = new THREE.Mesh();
const cano = new THREE.Mesh();

cano.layers.set(1); // sai da 0 e entra na 1
const ve = (objeto) => camera.layers.test(objeto.layers);

console.log("câmera comum vê parede:", ve(parede), "| cano:", ve(cano));

camera.layers.enable(1); // continua na 0 e passa a ver a 1
console.log("com raio-x, vê parede:", ve(parede), "| cano:", ve(cano));
```

```bash
node camadas.js
```

```text saída
câmera comum vê parede: true | cano: false
com raio-x, vê parede: true | cano: true
```

| Método | O que faz |
| --- | --- |
| `layers.set(1)` | Fica **só** na 1 |
| `layers.enable(1)` | Entra na 1 e mantém as outras |
| `layers.disable(1)` | Sai da 1 |
| `layers.toggle(1)` | Troca |

## A visão de raio X

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

const parede = new THREE.Mesh(
  new THREE.BoxGeometry(3, 2, 0.1),
  new THREE.MeshStandardMaterial({ color: "wheat" }),
);
const cano = new THREE.Mesh(
  new THREE.CylinderGeometry(0.1, 0.1, 2),
  new THREE.MeshStandardMaterial({ color: "deepskyblue" }),
);
parede.position.z = 0.5;
cano.layers.set(1);
cena.add(parede, cano);

addEventListener("keydown", (evento) => {
  if (evento.key !== "x") return;
  camera.layers.toggle(0); // tira a parede
  camera.layers.toggle(1); // mostra o cano
});
```

Aperte X: a parede some, e o cano aparece **preto**. As luzes também estão na camada 0, e a câmera parou de vê-la. A solução é pôr as luzes nas duas:

```js trecho
sol.layers.enable(1);
```

A luz conta para a cena inteira quando a câmera a enxerga. Não dá para usar camadas para uma luz iluminar só alguns objetos.

## Pai e filho não combinam entre si

`grupo.layers.set(1)` não muda os filhos. Percorra:

```js trecho
grupo.traverse((objeto) => objeto.layers.set(1));
```

Já `visible` do pai esconde a família toda.

## Clicar no que não se vê

O `Raycaster`, que descobre em que você clicou, **ignora** `visible`. Um objeto escondido ainda recebe o clique. Isso serve para criar áreas de toque maiores que o objeto. Quando atrapalha, use camadas: `raycaster.layers.set(0)` faz ele procurar só na 0.

> [!nao] Usar camadas para esconder um objeto de vez em quando
>
> Camada é para dividir **quem vê o quê**. Para ligar e desligar, `visible` diz a intenção com clareza.

> [!atencao] O que está invisível não custa quase nada para a GPU
>
> Mas a CPU ainda atualiza as matrizes dele. Um mapa com cinco mil objetos escondidos pesa. Nesse caso, tire o grupo inteiro da cena com `remove` e guarde a referência.
