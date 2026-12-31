> [!definicao]
>
> O **fundo** é o que aparece onde não há objeto nenhum. A propriedade **`cena.background`** aceita uma cor ou uma textura. **Skybox** é o fundo que envolve a cena por todos os lados.

> [!analogia] O painel atrás do aquário
>
> O peixe nada em um palmo de água. Atrás do vidro, alguém colou uma foto de recife, e o aquário parece o mar. O painel **não molha** e o peixe nunca chega nele. Trocar o painel muda tudo, sem mexer no peixe.

```animacao
painel-do-aquario-threejs
```

## Quatro fundos

```js cena.js
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { cena, sol } from "./palco.js";

const foto = await new HDRLoader().loadAsync("/por-do-sol.hdr");
foto.mapping = THREE.EquirectangularReflectionMapping;

cena.background = foto;          // o que se vê
cena.backgroundBlurriness = 0.15; // 0 nítido, 1 só manchas
cena.backgroundIntensity = 0.7;   // mais escuro que a luz
cena.environment = foto;         // o que ilumina
sol.intensity = 0;

cena.add(new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.7, 0.25, 128, 32),
  new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1 }),
));
```

Aparece um nó de metal com uma praça desfocada atrás. O desfoque ajuda duas vezes: esconde que a foto tem só 1024 pixels e separa o objeto do cenário, como na foto de retrato.

| Fundo | Código |
| --- | --- |
| Cor | `cena.background = new THREE.Color("#1a1d29")` |
| Imagem parada, colada na tela | `cena.background = await carregador.loadAsync("/fundo.jpg")` |
| Foto em 360 graus | A mesma textura, com `mapping` equiretangular |
| Seis fotos, uma por lado | `CubeTextureLoader` |

A imagem parada não gira com a câmera, e estica com a janela. Serve para papel de parede, e não para cenário.

## Seis fotos

O **cubo** é o jeito dos jogos antigos: seis imagens quadradas que se emendam.

```js trecho
const ceu = await new THREE.CubeTextureLoader()
  .setPath("/ceu/")
  .loadAsync(["direita.jpg", "esquerda.jpg", "cima.jpg", "baixo.jpg", "frente.jpg", "tras.jpg"]);
cena.background = ceu;
```

A ordem é sempre X positivo, X negativo, Y positivo, Y negativo, Z positivo, Z negativo. Se as bordas não casam, duas fotos estão trocadas.

## Um degradê sem arquivo

Um canvas estreito basta, porque a cor só muda na vertical:

```js degrade.js
import * as THREE from "three";
import { cena } from "./palco.js";

const tela = document.createElement("canvas");
tela.width = 2;
tela.height = 256;
const ctx = tela.getContext("2d");
const cores = ctx.createLinearGradient(0, 0, 0, 256);
cores.addColorStop(0, "#1e3a8a");
cores.addColorStop(0.6, "#f59e0b");
cores.addColorStop(1, "#7c2d12");
ctx.fillStyle = cores;
ctx.fillRect(0, 0, 2, 256);

const fundo = new THREE.CanvasTexture(tela);
fundo.colorSpace = THREE.SRGBColorSpace;
cena.background = fundo;

cena.add(new THREE.Mesh(
  new THREE.IcosahedronGeometry(1),
  new THREE.MeshStandardMaterial({ color: "#111827", flatShading: true }),
));
```

Aparece um entardecer do azul ao marrom, com uma pedra escura na frente. Por ser uma imagem colada na tela, o degradê não se move quando você gira a cena.

## Fundo nenhum

Para a cena flutuar sobre o conteúdo da página, peça transparência ao criar o renderizador e deixe o fundo em branco:

```js trecho
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
cena.background = null;
```

A cor da página, a foto ou o vídeo que estiver atrás do canvas aparece. O uso completo está em [cena como fundo da página](/conceitos/cena-como-fundo-da-pagina).

## Fundo e luz são separados

Você pode iluminar com uma foto e mostrar uma cor lisa. É o arranjo comum de vitrine: `environment` com o estúdio e `background` cinza-claro. Quem vê só nota que o produto está bonito.

Se girar um, gire o outro: `backgroundRotation` e `environmentRotation` são independentes. Com valores diferentes, o sol do fundo está de um lado e o brilho, do outro.

> [!nao] O chão que não encosta no fundo
>
> A foto em 360 graus não tem chão de verdade, e o objeto parece voar. Ponha um plano que recebe sombra, ou use o `GroundedSkybox` dos addons, que achata a parte de baixo da foto e cria um piso.

> [!atencao] O fundo escolhe o clima
>
> Troque a cor do fundo antes de mexer nas luzes. Um cinza escuro levemente azulado valoriza quase todo objeto claro, e um bege claro faz o mesmo pelos escuros. Preto puro e branco puro cansam.
