> [!definicao]
>
> Um **compute shader** é um programa da placa de vídeo que só faz contas. Você escreve a conta de **um** elemento e manda rodar para mil, ou um milhão. Todos rodam **ao mesmo tempo**, e o resultado mora em listas na memória da placa.

> [!analogia] A padaria de madrugada
>
> Às quatro da manhã a loja está fechada, sem cliente e sem vitrine. Lá dentro, dez padeiros trabalham, cada um na **sua** bandeja, fazendo a mesma receita. Às seis, a porta abre, e a vitrine só mostra o que já está pronto. O compute é a madrugada. O desenho é a vitrine.

```animacao
padaria-de-madrugada-threejs
```

## O menor de todos

```js dobro.js
import { WebGPURenderer } from "three/webgpu";
import { Fn, instancedArray, instanceIndex } from "three/tsl";

const renderer = new WebGPURenderer();
await renderer.init();

const lista = instancedArray(8, "float"); // 8 números, na placa
const encher = Fn(() => {
  lista.element(instanceIndex).assign(instanceIndex.toFloat().mul(2)); // cada um cuida do seu
})().compute(8);

renderer.compute(encher);
const copia = new Float32Array(await renderer.getArrayBufferAsync(lista.value));
console.log([...copia].join("  "));
```

O console mostra a lista, trazida de volta para o JavaScript:

```text console
0  2  4  6  8  10  12  14
```

Não há `for`. A função fala de **um** elemento, e o `8` do `.compute(8)` diz quantas cópias dela rodam. O `instanceIndex` é o crachá de cada cópia: 0, 1, 2, até 7.

## Um mundo que vive na placa

O Jogo da Vida é uma grade de casas vivas ou mortas. Uma casa nasce com três vizinhas vivas, e sobrevive com duas ou três. Aqui são 256 × 256 casas:

```js cena.js
import * as THREE from "three/webgpu";
import { Fn, If, Loop, color, float, hash, instancedArray, instanceIndex, int, mix, select, uv } from "three/tsl";
import { cena, camera, renderer, aCadaQuadro } from "./palco-gpu.js";

const lado = 256, total = lado * lado;
const listas = [instancedArray(total, "float").setPBO(true), instancedArray(total, "float").setPBO(true)];

const sortear = Fn(() => {
  listas[0].element(instanceIndex).assign(select(hash(instanceIndex).lessThan(0.3), 1, 0));
})().compute(total);

const passo = (de, para) => Fn(() => {
  const x = int(instanceIndex.mod(lado)), y = int(instanceIndex.div(lado));
  const vizinhas = float(0).toVar();
  Loop({ start: int(-1), end: int(1), condition: "<=", name: "dx" }, ({ dx }) => {
    Loop({ start: int(-1), end: int(1), condition: "<=", name: "dy" }, ({ dy }) => {
      const vx = x.add(dx).add(lado).mod(lado), vy = y.add(dy).add(lado).mod(lado); // dá a volta
      vizinhas.addAssign(de.element(vy.mul(lado).add(vx)));
    });
  });
  const eu = de.element(instanceIndex).toVar();
  vizinhas.subAssign(eu); // não conto a mim mesmo
  const nova = float(0).toVar();
  If(vizinhas.equal(3), () => { nova.assign(1); });
  If(vizinhas.equal(2).and(eu.equal(1)), () => { nova.assign(1); });
  para.element(instanceIndex).assign(nova);
})().compute(total);

const passos = [passo(listas[0], listas[1]), passo(listas[1], listas[0])];
renderer.compute(sortear);

const material = new THREE.MeshBasicNodeMaterial();
const casa = uv().mul(lado).floor();
const viva = listas[0].element(casa.y.mul(lado).add(casa.x).toInt());
material.colorNode = mix(color("#10151f"), color("springgreen"), viva);
cena.add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), material));
camera.position.set(0, 0, 4.2);

aCadaQuadro(() => { passos.forEach((p) => renderer.compute(p)); }); // duas gerações por quadro
```

Uma placa cheia de pontinhos verdes que nascem, morrem e formam desenhos. São 65 mil casas, com nove leituras cada uma, duas vezes por quadro. O JavaScript só dá a ordem.

## Por que duas listas

Todos rodam juntos, sem ordem. Se a casa lesse e escrevesse na **mesma** lista, umas veriam a vizinha já mudada, e outras não. Ler de uma e escrever na outra resolve: ninguém mexe no que está sendo lido. Na rodada seguinte, as listas trocam de papel.

O `.setPBO(true)` serve ao [plano B](/conceitos/navegador-sem-webgpu): deixa o WebGL ler o elemento de **outra** casa. No WebGPU, ele não faz nada.

## Quando rodar

| Situação | Onde chamar |
| --- | --- |
| Preparar uma vez | Depois do `renderer.init()` |
| Simulação | No quadro, antes do desenho |
| Várias etapas em ordem | Uma chamada por etapa, ou `renderer.compute([a, b])` |
| Só quando muda algo | Dentro do evento, como um clique |

## Vale a pena?

```ramos
Mando esta conta para a placa?
São poucas centenas de itens -> JavaScript, sem dúvida
Milhares de itens, a mesma conta, independentes -> compute
Cada passo depende do anterior, em fila -> JavaScript
O resultado é só para desenhar -> compute, e nem precisa trazer de volta
O JavaScript precisa da resposta agora -> evite: a volta demora
```

> [!nao] Esperei o resultado e a cena engasgou
>
> Trazer dados com `getArrayBufferAsync` obriga a placa a terminar e **copiar**. Em todo quadro, isso custa mais do que a conta. Deixe o resultado lá e use direto no material, como a cena acima.

> [!atencao] Teste pequeno, com números que você sabe
>
> Oito elementos, uma conta de cabeça, e o resultado impresso no console. Só depois aumente para um milhão. Shader de compute errado não dá tela preta: dá um número errado, em silêncio.
