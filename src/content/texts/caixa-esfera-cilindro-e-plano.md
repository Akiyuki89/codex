> [!definicao]
>
> As **geometrias prontas** são classes que calculam os pontos de uma forma para você. As quatro mais usadas são a caixa, a esfera, o cilindro e o plano.

> [!analogia] Os blocos de madeira
>
> Um baú de blocos tem poucas formas: cubo, bola, coluna e tábua. Mesmo assim, a criança monta castelo, trem e cidade. O segredo está em **juntar e mudar o tamanho**, e não em ter mil peças diferentes.

```animacao
blocos-de-madeira-threejs
```

## As quatro formas

```js trecho
new THREE.BoxGeometry(2, 1, 0.5);        // largura, altura, profundidade
new THREE.SphereGeometry(0.5);           // raio
new THREE.CylinderGeometry(0.3, 0.5, 2); // raio de cima, raio de baixo, altura
new THREE.PlaneGeometry(10, 10);         // largura, altura
```

As medidas estão em [unidades](/conceitos/unidades-no-threejs), e o costume é tratar cada uma como 1 metro. Sem números, quase todas medem 1. A exceção engana: a esfera padrão tem **raio** 1, ou seja, 2 de ponta a ponta.

Confira com uma régua, a `Box3`:

```js medidas.js
import * as THREE from "three";

const formas = {
  caixa: new THREE.BoxGeometry(),
  esfera: new THREE.SphereGeometry(),
  cilindro: new THREE.CylinderGeometry(),
  plano: new THREE.PlaneGeometry(),
};

for (const [nome, forma] of Object.entries(formas)) {
  forma.computeBoundingBox();
  const t = forma.boundingBox.getSize(new THREE.Vector3());
  console.log(nome.padEnd(9), t.x.toFixed(1), t.y.toFixed(1), t.z.toFixed(1));
}
```

```bash
node medidas.js
```

```text saída
caixa     1.0 1.0 1.0
esfera    2.0 2.0 2.0
cilindro  2.0 1.0 2.0
plano     1.0 1.0 0.0
```

Os números são largura, altura e profundidade. O cilindro também tem 2 de largura, porque o raio padrão é 1. E o plano tem **zero** de profundidade: é uma folha, sem espessura nenhuma.

## Uma árvore com três formas

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const tinta = (cor) => new THREE.MeshStandardMaterial({ color: cor });

const chao = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), tinta("olivedrab"));
chao.rotation.x = -Math.PI / 2; // deita o plano

const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1), tinta("sienna"));
tronco.position.y = 0.5; // metade da altura

const copa = new THREE.Mesh(new THREE.SphereGeometry(0.7), tinta("forestgreen"));
copa.position.y = 1.5;

const caixote = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), tinta("orange"));
caixote.position.set(1.2, 0.3, 0.6);

cena.add(chao, tronco, copa, caixote);
```

Aparece uma árvore com um caixote ao lado, sobre um gramado. O `palco.js` é o arquivo com cena, câmera e luz montado em [Three.js com Vite](/conceitos/threejs-com-vite).

## O centro fica no meio

Toda forma pronta nasce com o centro no ponto (0, 0, 0). Com `position.y = 0`, metade do caixote fica **enterrada** no chão.

A conta é sempre a mesma: **suba metade da altura**. O tronco tem 1 de altura e sobe 0,5. O caixote tem 0,6 e sobe 0,3.

Se preferir que a posição seja o pé da peça, mova a própria geometria uma vez:

```js trecho
const forma = new THREE.CylinderGeometry(0.15, 0.2, 1);
forma.translate(0, 0.5, 0); // agora y = 0 é a base
```

## Truques com o cilindro

| Quero | Como |
| --- | --- |
| Cone | Raio de cima 0 |
| Copo ou vaso | Raio de cima maior que o de baixo |
| Prisma de 6 lados | O quarto número: `(1, 1, 2, 6)` |
| Cano, sem as tampas | O sexto: `(1, 1, 2, 32, 1, true)` |

No cano aberto, o lado de dentro fica invisível. O motivo está em [lados da face](/conceitos/lados-da-face).

> [!nao] Passar o diâmetro no lugar do raio
>
> A esfera sai com o dobro do tamanho e engole os vizinhos. Se a bola mede 1 metro de ponta a ponta, o raio é `0.5`.

> [!atencao] Uma geometria, muitos objetos
>
> Se vinte caixotes têm a mesma forma, crie **uma** `BoxGeometry` e use nas vinte malhas. Se os tamanhos mudam, use uma caixa de 1 por 1 por 1 e mude `scale` em cada malha.
