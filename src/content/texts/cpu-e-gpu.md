> [!definicao]
>
> A **CPU** é o processador geral do computador, que executa o seu JavaScript. A **GPU** é o processador da placa de vídeo, feito para repetir a mesma conta em milhares de dados ao mesmo tempo.

> [!analogia] A professora e a turma do mosaico
>
> A professora decide o desenho e distribui as peças. Trinta alunos colam **ao mesmo tempo**, cada um no seu quadradinho. Ela sozinha levaria o dia. Mas, se ela chamar um aluno por vez para dar uma peça, a turma fica **parada, esperando**.

```animacao
professora-e-mosaico-threejs
```

## Por que uma só não basta

Uma tela comum, a 60 quadros por segundo:

```js conta.js
const pixels = 1920 * 1080;
const porSegundo = pixels * 60;
console.log(pixels.toLocaleString("pt-BR"), "pixels por quadro");
console.log(porSegundo.toLocaleString("pt-BR"), "pixels por segundo");
```

```bash
node conta.js
```

```text saída
2.073.600 pixels por quadro
124.416.000 pixels por segundo
```

E cada pixel pode pedir dezenas de contas de luz. Uma CPU faz poucas coisas por vez, muito depressa e de tipos variados. A GPU faz milhares por vez, todas do mesmo tipo.

## A divisão do trabalho

| CPU, no seu JavaScript | GPU |
| --- | --- |
| Ler mouse, teclado e rede | Projetar cada ponto na tela |
| Mover e girar objetos | Descobrir quais pixels pintar |
| Regras do jogo e física | Calcular cor, luz e sombra |
| Escolher o que está visível | Misturar transparências |
| Enviar os pedidos de desenho | Entregar a imagem pronta |

## A conversa entre as duas

Para cada objeto, a CPU envia um recado: "desenhe esta forma, com este material, nesta posição". O recado se chama ***draw call***, ou chamada de desenho.

```js cena.js
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

const forma = new THREE.BoxGeometry(0.3, 0.3, 0.3);
const tinta = new THREE.MeshStandardMaterial({ color: "tomato" });

for (let i = 0; i < 100; i++) {
  const cubo = new THREE.Mesh(forma, tinta);
  cubo.position.set((i % 10) * 0.4 - 1.8, Math.floor(i / 10) * 0.4 - 1.8, 0);
  cena.add(cubo);
}

setTimeout(() => {
  const { calls, triangles } = renderer.info.render;
  console.log("pedidos de desenho:", calls);
  console.log("triângulos:", triangles);
}, 300);
```

No console do navegador (tecla F12):

```text console
pedidos de desenho: 100
triângulos: 1200
```

Cem cubos, cem recados. São só 1.200 triângulos, um passeio para a GPU. O que pesa é a **conversa**. O arquivo `palco.js` tem a câmera, a luz e o renderizador, e é montado em [Three.js com Vite](/conceitos/threejs-com-vite).

Os cem cubos usam **a mesma** `forma` e **a mesma** `tinta`. Os dados foram enviados uma vez para a memória da placa e reaproveitados.

## Descobrir quem está cansada

```ramos
A cena está lenta. Diminua a janela do navegador
Ficou rápida -> A GPU sofria com os pixels: baixe a resolução, a luz ou as sombras
Continuou lenta -> A CPU sofre: há objetos demais ou contas demais no JavaScript
```

O teste funciona porque uma janela menor tem menos pixels e exatamente os mesmos objetos.

> [!nao] Trazer dados de volta da GPU a cada quadro
>
> Ler um pixel com `readRenderTargetPixels` faz a CPU parar e esperar a GPU terminar. De vez em quando, tudo bem. Sessenta vezes por segundo, trava.

> [!atencao] Celular também tem GPU
>
> Ela divide a memória e a bateria com o resto do aparelho, e esquenta. Uma cena que voa no computador pode cair pela metade depois de dois minutos na mão. Teste em um aparelho de verdade, e por alguns minutos.
