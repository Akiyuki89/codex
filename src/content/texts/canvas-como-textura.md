> [!definicao]
>
> **`CanvasTexture`** transforma um `<canvas>` comum em textura. O que você desenhar com as funções 2D do navegador aparece na superfície do objeto 3D.

> [!analogia] A lousa da cantina
>
> O preço muda todo dia. O dono não troca a lousa: apaga e escreve de novo no **mesmo quadro**. Quem passa sempre vê o valor atual. Só é preciso avisar os clientes de que a lousa mudou.

```animacao
lousa-da-cantina-threejs
```

## Um placar que conta

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const tela = document.createElement("canvas"); // nem precisa entrar na página
tela.width = 512;
tela.height = 256;
const ctx = tela.getContext("2d");

const imagem = new THREE.CanvasTexture(tela);
imagem.colorSpace = THREE.SRGBColorSpace;

function escrever(pontos) {
  ctx.fillStyle = "#14532d";
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "bold 40px sans-serif";
  ctx.fillText("PONTOS", 256, 70);
  ctx.font = "bold 130px sans-serif";
  ctx.fillText(pontos, 256, 200);
  imagem.needsUpdate = true; // envie o desenho novo à placa
}

const placar = new THREE.Mesh(
  new THREE.BoxGeometry(2.4, 1.2, 0.15),
  new THREE.MeshStandardMaterial({ map: imagem }),
);
cena.add(placar);

let ultimo = -1;
aCadaQuadro((segundos) => {
  const pontos = Math.floor(segundos);
  if (pontos === ultimo) return; // nada mudou: não redesenha
  ultimo = pontos;
  escrever(pontos);
});
```

Aparece uma placa verde com a palavra PONTOS e um número que sobe a cada segundo. A caixa repete a imagem nas seis faces; para escrever só na frente, use uma lista de seis materiais.

Repare no `if`. Sem ele, o canvas seria pintado e enviado à placa 60 vezes por segundo para mostrar o mesmo número.

## O tamanho certo

O canvas tem o tamanho em **pixels**, e a peça, em unidades. Os dois não se conhecem. Duas regras:

1. **Mesma proporção.** Um canvas de 512 por 256 pede uma peça de 2 por 1. Fora disso, as letras engordam.
2. **Pixels de sobra.** Se a placa ocupa 400 pixels da tela, desenhe com 800. Com menos, o texto borra.

```js proporcao.js
const placa = { largura: 2.4, altura: 1.2 };
const pixelsPorUnidade = 256;

const largura = Math.round(placa.largura * pixelsPorUnidade);
const altura = Math.round(placa.altura * pixelsPorUnidade);
console.log("canvas:", largura, "x", altura);
console.log("memória:", ((largura * altura * 4 * 4) / 3 / 1024 ** 2).toFixed(1), "MB");
```

```bash
node proporcao.js
```

```text saída
canvas: 614 x 307
memória: 1.0 MB
```

Escolher um valor de pixels por unidade e usá-lo em todas as placas deixa a nitidez igual na cena inteira.

## Texto em português

O canvas usa as fontes da página, com **todos os acentos**. É a grande vantagem sobre o [texto 3D](/conceitos/texto-3d). Se a fonte vem da internet, espere por ela, ou a primeira pintura sai com a letra padrão:

```js trecho
await document.fonts.load("bold 40px 'Minha Fonte'");
escrever(0);
```

O canvas não quebra linha sozinho. Para um parágrafo, meça cada palavra com `ctx.measureText(palavra).width` e pule de linha quando passar da largura.

## Quando usar outra coisa

| Preciso de | Melhor |
| --- | --- |
| Placa, etiqueta, placar, gráfico | Canvas |
| Texto que o usuário seleciona ou copia | [HTML por cima](/conceitos/css2drenderer) |
| Letra com volume | [`TextGeometry`](/conceitos/texto-3d) |
| Imagem que nunca muda | Um arquivo PNG ou JPG |

Existe ainda a `HTMLTexture`, que pinta um pedaço de HTML na superfície. Ela depende de um recurso do navegador que está em testes, e em dezembro de 2026 não serve para um site público.

> [!nao] Mudar `tela.width` depois de pronto
>
> Mudar o tamanho apaga o desenho, e a placa já reservou espaço para o tamanho antigo. Chame `imagem.dispose()` e desenhe de novo. Melhor ainda: escolha o tamanho uma vez.

> [!atencao] O canvas também faz textura
>
> Um degradê, listras, pontinhos ou uma mancha redonda cabem em cinco linhas e não baixam nada. Muitos exemplos desta trilha usam isso para dispensar arquivos.
