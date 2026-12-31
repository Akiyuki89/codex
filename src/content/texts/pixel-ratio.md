> [!definicao]
>
> O **pixel ratio** é a razão entre os pixels **reais** da tela e os pixels que o CSS usa para medir. Uma tela de razão 2 tem 4 pixels reais em cada quadradinho do CSS: 2 na largura e 2 na altura.

> [!analogia] O azulejo da cozinha
>
> Uma parede de um metro pode ter 100 azulejos grandes ou 900 pequenininhos. O desenho com os pequenos fica mais **detalhado**. E o azulejista cobra por peça: **nove vezes** mais trabalho na mesma parede.

```animacao
azulejo-da-cozinha-threejs
```

## Quanto custa cada razão

Uma tela de celular mede 390 por 844 no CSS:

```js conta.js
const largura = 390;
const altura = 844;

for (const razao of [1, 2, 3]) {
  const pixels = largura * razao * altura * razao;
  console.log(`razão ${razao}: ${pixels.toLocaleString("pt-BR")} pixels por quadro`);
}
```

```bash
node conta.js
```

```text saída
razão 1: 329.160 pixels por quadro
razão 2: 1.316.640 pixels por quadro
razão 3: 2.962.440 pixels por quadro
```

O celular de razão 3 pede quase tantos pixels quanto um monitor inteiro, com uma placa muito mais fraca.

## O que fazer

```js cena.js
import * as THREE from "three";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

const reais = renderer.getDrawingBufferSize(new THREE.Vector2());
console.log("razão da tela:", devicePixelRatio);
console.log("CSS:", innerWidth, "x", innerHeight);
console.log("pixels desenhados:", reais.x, "x", reais.y);
```

Em um navegador com razão 3 e janela de 390 por 844:

```text console
razão da tela: 3
CSS: 390 x 844
pixels desenhados: 780 x 1688
```

`Math.min(devicePixelRatio, 2)` escolhe o menor dos dois. Telas comuns ficam em 1, e as muito densas param em 2. A diferença entre 2 e 3 é difícil de ver a um braço de distância, e a economia passa da metade.

| Valor | Resultado |
| --- | --- |
| Sem `setPixelRatio` | Razão 1: rápido e borrado em telas densas |
| `devicePixelRatio` | O mais nítido e o mais caro |
| `Math.min(devicePixelRatio, 2)` | O equilíbrio de quase todo projeto |
| `Math.min(devicePixelRatio, 1.5)` | Para cenas pesadas no celular |

## Serrilhado não é a mesma coisa

Bordas em **degraus** têm outra cura, o `antialias: true`, que suaviza o contorno dos objetos. Ele só pode ser escolhido na criação do renderizador. Com razão 2 ou mais, os degraus já ficam bem pequenos.

```ramos
A imagem não está boa
Tudo borrado, como foto ampliada -> Pixel ratio baixo
Só os contornos em degraus -> Falta antialias
Textura borrada, contorno nítido -> A imagem é pequena ou está sem filtro
```

## A ordem das chamadas

`setSize` multiplica as medidas pela razão que estiver valendo. Se você mudar a razão depois, o próprio `setPixelRatio` refaz a conta. As duas ordens funcionam, mas definir a razão primeiro evita criar a imagem duas vezes.

> [!nao] Multiplicar à mão e usar `setPixelRatio` junto
>
> `setSize(innerWidth * devicePixelRatio, …)` com a razão também ligada multiplica **duas vezes**. Em um celular de razão 3, dá 9 na largura e 9 na altura: 81 vezes mais pixels do que com razão 1.

> [!atencao] O zoom do navegador muda a razão
>
> Ctrl e + aumentam o `devicePixelRatio`, que pode virar 1,25 ou 1,5. O mesmo acontece ao arrastar a janela para outro monitor. Leia o valor dentro da função de ajuste, e não uma vez só, no começo.
