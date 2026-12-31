> [!definicao]
>
> **Pós-processamento** é mexer na imagem **depois** de a cena ser desenhada. O **`EffectComposer`** organiza a fila: a cena é pintada em uma imagem escondida, passa por vários **passes** e só então aparece na tela.

> [!analogia] As lentes do oculista
>
> O oculista põe uma lente na sua frente. Depois outra, por cima. "Melhor assim, ou assim?" A parede com as letras não mudou. O que mudou é o que chega ao seu olho, e a **ordem** das lentes conta. Tirar uma não estraga as outras.

```animacao
lentes-do-oculista-threejs
```

## Uma cena de filme antigo

```js cena.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { FilmPass } from "three/addons/postprocessing/FilmPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { cena, camera, renderer, controles } from "./palco.js";

const cores = ["tomato", "gold", "teal"];
cores.forEach((cor, i) => {
  const peca = new THREE.Mesh(new THREE.TorusKnotGeometry(0.5, 0.17, 120, 16), new THREE.MeshStandardMaterial({ color: cor }));
  peca.position.x = (i - 1) * 1.9;
  cena.add(peca);
});
camera.position.set(0, 1, 5.5);

const compositor = new EffectComposer(renderer);
compositor.addPass(new RenderPass(cena, camera)); // 1. desenha a cena
compositor.addPass(new FilmPass(0.9, true));      // 2. grão, em preto e branco
compositor.addPass(new OutputPass());             // 3. acerta a cor para a tela

addEventListener("resize", () => compositor.setSize(innerWidth, innerHeight));

renderer.setAnimationLoop(() => {
  controles.update();
  compositor.render(); // no lugar de renderer.render(cena, camera)
});
```

Três nós em preto e branco, com o chuvisco de filme velho. Os materiais continuam coloridos: comente a linha do `FilmPass`, e as cores voltam.

## O caminho da imagem

**Um quadro com efeitos**

```fluxo
RenderPass -> a cena vira uma imagem escondida
Passes -> cada um lê uma imagem e escreve em outra
OutputPass -> tone mapping e cor da tela
Tela -> só o último passe aparece
```

O compositor guarda **duas** imagens do tamanho da tela e reveza: lê de uma, escreve na outra, troca. Ninguém lê e escreve na mesma.

## Por que o OutputPass

Durante os efeitos, a imagem fica em luz **linear**, com valores acima de 1. É assim que o brilho de uma lâmpada continua sendo mais forte que o papel branco. A tela não entende isso. O `OutputPass` faz o [tone mapping](/conceitos/tone-mapping) e a conversão de cor, uma vez só, no fim. Sem ele, tudo sai **escuro**.

## Os passes que vêm no pacote

| Passe | Efeito |
| --- | --- |
| `UnrealBloomPass` | Brilho que vaza |
| `BokehPass` | Fundo desfocado |
| `OutlinePass` | Contorno em objetos escolhidos |
| `SMAAPass`, `FXAAPass` | Bordas sem serrilhado |
| `FilmPass`, `GlitchPass`, `HalftonePass` | Filme, defeito de TV, pontinhos de jornal |
| `LUTPass` | Correção de cor pronta, de um arquivo |
| `RenderPixelatedPass` | Visual de jogo antigo |
| `AfterimagePass` | Rastro do que se mexe |
| `ShaderPass` | O **seu** efeito |

Os passes de sombra nos cantos e de reflexo na tela, para WebGL, foram **retirados** na versão r188. Tutoriais antigos com `SSAOPass`, `GTAOPass` ou `SSRPass` não funcionam mais.

## A ordem

- `RenderPass` primeiro, sempre.
- Bloom e desfoque **antes** do `OutputPass`: precisam da luz verdadeira.
- `SMAAPass` antes do `OutputPass`, e `FXAAPass` **depois**.
- Grão e vinheta por último, para não serem borrados.

## Sem compositor

Para um ou dois efeitos, a versão nova do renderizador tem um atalho. Ele cuida da conversão de cor por conta própria, e o `OutputPass` não entra:

```js trecho
import * as THREE from "three";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, outputBufferType: THREE.HalfFloatType });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.setEffects([new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.4, 1)]);
// daqui em diante, renderer.render(cena, camera) já sai com o efeito
```

O efeito é preso ao renderizador, e o seu laço de sempre continua valendo.

> [!nao] Coloquei efeitos e as bordas ficaram serrilhadas
>
> O `antialias: true` só vale para o que vai **direto** à tela. A imagem escondida não tem essa ajuda. Há três saídas, comparadas no artigo sobre [suavizar serrilhado](/conceitos/antialiasing-no-threejs).

> [!atencao] Conte a tela, e não os passes
>
> Um passe em um monitor 4K pinta oito milhões de pixels, haja o que houver na cena. `compositor.setPixelRatio(1)` costuma salvar mais que tirar um efeito.
