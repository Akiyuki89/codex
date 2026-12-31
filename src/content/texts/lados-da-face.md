> [!definicao]
>
> Todo triângulo tem **frente** e **verso**. A propriedade **`side`** do material diz qual lado aparece: `FrontSide` (o padrão), `BackSide` ou `DoubleSide`.

> [!analogia] A cidade da novela
>
> A fachada da padaria é perfeita vista da rua. Dê a volta: não há nada, só madeira. A produção não pintou os fundos porque a câmera **nunca passa lá**. Se uma cena for filmada por trás, aí sim compensa pintar.

```animacao
cidade-da-novela-threejs
```

## Três planos

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const lados = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide];
const placas = lados.map((side, i) => {
  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1.4),
    new THREE.MeshStandardMaterial({ color: ["tomato", "gold", "limegreen"][i], side }),
  );
  placa.position.x = (i - 1) * 1.4;
  cena.add(placa);
  return placa;
});

aCadaQuadro((segundos) => {
  for (const placa of placas) placa.rotation.y = segundos + 0.6;
});
```

As três giram juntas. Enquanto a frente está virada para você, aparecem a vermelha e a verde. Quando dão as costas, a vermelha some e a amarela surge. A verde aparece sempre.

## Por que esconder

Em uma caixa fechada, metade das faces está sempre de costas para você, **atrás** das outras. Pintá-las seria trabalho perdido. A placa de vídeo descarta essas faces antes de calcular a cor, e isso se chama *backface culling*.

Quem decide o que é frente é a [ordem dos pontos](/conceitos/faces-e-indices) no triângulo: anti-horária para quem olha.

## Quando mudar

| Caso | `side` |
| --- | --- |
| Caixa, esfera, personagem | `FrontSide` |
| Folha, papel, bandeira, cortina | `DoubleSide` |
| Vaso ou cano aberto | `DoubleSide` |
| Céu visto de dentro de uma esfera | `BackSide` |
| Sala vista por dentro, sem a parede da frente | `BackSide` |
| Contorno com casca maior | `BackSide` |

A sala é um truque bonito:

```js sala.js
import * as THREE from "three";
import { cena } from "./palco.js";

const sala = new THREE.Mesh(
  new THREE.BoxGeometry(3, 2, 3),
  new THREE.MeshStandardMaterial({ color: "peachpuff", side: THREE.BackSide }),
);
const mesa = new THREE.Mesh(
  new THREE.CylinderGeometry(0.5, 0.5, 0.6, 32),
  new THREE.MeshStandardMaterial({ color: "sienna" }),
);
mesa.position.y = -0.7;
cena.add(sala, mesa);
```

Você está do lado de fora e vê o **interior** da sala. As paredes que ficariam na sua frente mostram a frente delas para fora, e por isso não são desenhadas. Gire a cena, e a parede mais próxima sempre some.

## O clique também respeita

```js clique.js
import * as THREE from "three";

const raio = new THREE.Raycaster(
  new THREE.Vector3(0.1, 0.2, -5), // atrás da placa
  new THREE.Vector3(0, 0, 1),
);

for (const [nome, side] of [["FrontSide", THREE.FrontSide], ["DoubleSide", THREE.DoubleSide]]) {
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial({ side }));
  console.log(nome.padEnd(10), "acertos por trás:", raio.intersectObject(placa).length);
}
```

```bash
node clique.js
```

```text saída
FrontSide  acertos por trás: 0
DoubleSide acertos por trás: 1
```

Um botão feito com um plano não responde a quem está do outro lado.

## O custo do DoubleSide

Em uma folha, nenhum: o lado que aparece é um só. Em um objeto fechado, a placa pinta faces que ninguém vê. E nos **transparentes**, o Three.js desenha a peça duas vezes, primeiro o verso e depois a frente, para a mistura sair certa. São dois pedidos por peça. Se o resultado não muda, `forceSinglePass: true` volta para um.

> [!nao] Usar `DoubleSide` para tapar buracos
>
> Se uma peça fechada só fica inteira com os dois lados, os triângulos dela estão com a ordem trocada. A luz também sai errada, como se viesse de dentro. Conserte a [ordem dos pontos](/conceitos/faces-e-indices) ou, no Blender, use a opção de recalcular as normais.

> [!atencao] Parede fina ou parede grossa
>
> Uma parede feita de plano some de um lado e deixa a luz vazar. Uma caixa de 10 centímetros resolve os dois problemas, e custa 12 triângulos no lugar de 2.
