> [!definicao]
>
> Um **gráfico em 3D** transforma uma tabela em objetos: cada linha vira uma barra, um ponto ou uma superfície. Ele faz sentido quando há **três informações** ligadas, como dia, hora e movimento. Com duas, um gráfico comum é mais claro, e o 3D vira enfeite que atrapalha a leitura.

> [!analogia] Pilhas de moedas na mesa
>
> Você separa as moedas da semana em pilhas, uma para cada dia. De cima, só vê círculos. De lado, compara as alturas na hora. Se alguém põe uma pilha alta na frente, a de trás **some**. E a que está longe parece menor, com o mesmo dinheiro.

```animacao
pilhas-de-moedas-threejs
```

## Da tabela às barras

Os dados são o movimento de uma padaria: sete dias, doze horários.

```js dados.js
export const dias = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
export const horas = Array.from({ length: 12 }, (_, i) => i + 7); // das 7h às 18h

// clientes por hora: dois picos no dia, e mais gente no fim de semana
export const clientes = dias.map((_, d) =>
  horas.map((h) => {
    const manha = 60 * Math.exp(-((h - 8) ** 2) / 3);
    const tarde = 45 * Math.exp(-((h - 17) ** 2) / 4);
    return Math.round((manha + tarde + 6) * (d > 4 ? 1.5 : 1));
  }),
);
```

O gráfico usa **uma** malha com 84 cópias. Cada cópia tem a sua altura e a sua cor:

```js cena.js
import * as THREE from "three";
import { dias, horas, clientes } from "./dados.js";
import { cena, camera, renderer, controles } from "./palco.js";

const maior = Math.max(...clientes.flat());
const altura = (valor) => (valor / maior) * 3; // a escala: o maior vira 3 metros
const fria = new THREE.Color("#2b6c8f");
const quente = new THREE.Color("#ff7a45");

const forma = new THREE.BoxGeometry(0.7, 1, 0.7).translate(0, 0.5, 0); // cresce a partir do chão
const barras = new THREE.InstancedMesh(forma, new THREE.MeshStandardMaterial(), dias.length * horas.length);
const lugar = new THREE.Matrix4();
const cor = new THREE.Color();

clientes.forEach((linha, d) => linha.forEach((valor, h) => {
  const i = d * horas.length + h;
  lugar.makeScale(1, altura(valor), 1).setPosition(h - 5.5, 0, d - 3);
  barras.setMatrixAt(i, lugar);
  barras.setColorAt(i, cor.lerpColors(fria, quente, valor / maior));
}));
cena.add(barras, new THREE.GridHelper(14, 14, "#445", "#334"));

camera.position.set(-7, 8, 11);
controles.target.set(0, 0.5, 0);
controles.update();

const raio = new THREE.Raycaster();
const mouse = new THREE.Vector2();
renderer.domElement.addEventListener("pointermove", (evento) => {
  mouse.set((evento.clientX / innerWidth) * 2 - 1, 1 - (evento.clientY / innerHeight) * 2);
  raio.setFromCamera(mouse, camera);
  const [toque] = raio.intersectObject(barras);
  if (!toque) return;
  const d = Math.floor(toque.instanceId / horas.length);
  const h = toque.instanceId % horas.length;
  console.log(`${dias[d]}, ${horas[h]}h: ${clientes[d][h]} clientes`);
});
```

Com o mouse em cima de uma barra, o `instanceId` diz qual é, e a conta de volta acha o dia e a hora:

```text console
dom, 10h: 33 clientes
```

Na tela de verdade, esse texto vai para um rótulo com o [CSS2DRenderer](/conceitos/css2drenderer), ao lado da barra.

## A escala

Três cuidados valem para qualquer gráfico, e pesam mais no 3D:

- **Comece do zero.** Se a menor barra vale 90 e a maior 100, e você corta em 85, uma parece o triplo da outra.
- **Mude só a altura.** Aumentar a barra nos três lados faz o dobro parecer **oito** vezes maior.
- **Cor e altura contam a mesma coisa**, ou contam coisas diferentes que a legenda explica.

## O que o 3D estraga

| Problema | O que ajuda |
| --- | --- |
| Uma barra tapa a outra | Girar, ordenar da menor para a maior, transparência |
| A de trás parece menor | Câmera [ortográfica](/conceitos/camera-perspectiva-e-ortografica) |
| Ninguém lê o valor exato | Rótulo ao passar o mouse |
| A pessoa se perde girando | Botões de vista: de cima, de frente, de lado |
| Impresso ou no leitor de tela, some | Uma tabela logo abaixo |

A câmera ortográfica é a mudança que mais ajuda: barras iguais ficam iguais, perto ou longe.

```ramos
Que gráfico usar?
Comparar cinco produtos -> barras comuns, em 2D
Ver a evolução no ano -> linha, em 2D
Dia, hora e movimento -> mapa de calor em 2D; 3D se a forma importar
Altura de um terreno, pressão em uma peça -> 3D
Cem mil pontos com três medidas cada -> nuvem de pontos em 3D
```

## Mudar os dados com suavidade

Quando o filtro muda, as barras não devem pular. Guarde a altura **atual** e a **desejada** de cada uma, e aproxime as duas a cada quadro com o `damp`, como em [Suavizar sem depender do FPS](/conceitos/suavizar-sem-depender-do-fps). No fim, marque `barras.instanceMatrix.needsUpdate = true`. Durante meio segundo, a pessoa vê **quem subiu e quem desceu**, e essa é a melhor parte.

> [!nao] As barras crescem para baixo do chão
>
> A caixa nasce com o centro no zero, então metade fica embaixo. O `translate(0, 0.5, 0)` na geometria põe a base no chão, e a escala passa a crescer só para cima.

> [!atencao] Teste com alguém
>
> Mostre o gráfico e faça uma pergunta concreta: "qual foi o pior dia?". Se a pessoa precisar girar e chutar, troque por um gráfico plano. Bonito e ilegível conta como quebrado.
