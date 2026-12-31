> [!definicao]
>
> O **`RenderPipeline`** é o pós-processamento do `WebGPURenderer`. A cena desenhada vira um **nó**, com `pass(cena, camera)`. Cada efeito é uma função da TSL. Você liga tudo e entrega o resultado em `outputNode`. Antes da versão r183, ele se chamava `PostProcessing`.

> [!analogia] A irrigação da horta
>
> Da caixa-d'água sai um cano. Ele se divide: um ramo vai direto para a horta, outro passa pelo filtro, outro leva adubo. Mais adiante, os ramos se **juntam** de novo. Não é uma fila de baldes, um depois do outro. É um encanamento, e você escolhe onde abrir cada registro.

```animacao
irrigacao-da-horta-threejs
```

## Três efeitos ligados

```js cena.js
import * as THREE from "three/webgpu";
import { pass, renderOutput, screenUV, smoothstep, uniform, vec2 } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { film } from "three/addons/tsl/display/FilmNode.js";
import { cena, camera, renderer, controles } from "./palco-gpu.js";

renderer.toneMapping = THREE.NeutralToneMapping;
const tinta = new THREE.MeshStandardMaterial({ color: "#222a3f", roughness: 0.5 });
const brasa = new THREE.MeshStandardMaterial({ color: "black", emissive: "orangered", emissiveIntensity: 6 });
const pecas = [];
for (let i = 0; i < 24; i++) {
  const peca = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), i % 5 === 0 ? brasa : tinta);
  peca.position.set(Math.cos(i * 0.26) * 2, Math.sin(i * 0.8) * 0.5, Math.sin(i * 0.26) * 2);
  cena.add(peca);
  pecas.push(peca);
}

const foto = pass(cena, camera);                 // a cena, como um nó
const forca = uniform(0.6);
const halo = bloom(foto, forca, 0.3, 1);         // só o brilho, separado
const longe = screenUV.sub(vec2(0.5)).length();
const vinheta = smoothstep(0.9, 0.35, longe);    // escurece os cantos

const efeitos = new THREE.RenderPipeline(renderer);
efeitos.outputColorTransform = false;            // eu digo onde converter a cor
efeitos.outputNode = film(renderOutput(foto.add(halo).mul(vinheta)), 0.4);

renderer.setAnimationLoop((ms) => {
  forca.value = 0.6 + Math.sin(ms / 400) * 0.3;
  pecas.forEach((p, i) => { p.rotation.set(ms / 1500 + i, ms / 1900, 0); });
  controles.update();
  efeitos.render(); // no lugar de renderer.render
});
```

Uma roda de cubos escuros, com alguns em brasa. O brilho pulsa, os cantos escurecem e há um grão leve por cima.

## Ler a linha principal

`foto.add(halo).mul(vinheta)` se lê como se fala: a foto, **mais** o halo, **vezes** a vinheta. O `bloom` devolve **só** o brilho, sem a cena, e somar é com você. Isso permite tingir o halo, ou somá-lo depois de outro efeito.

**O encanamento deste exemplo**

```fluxo
pass(cena, camera) -> a foto
bloom(foto) -> um ramo só com o brilho
add e mul -> os ramos se juntam
renderOutput -> tone mapping e cor da tela
film -> grão por cima de tudo
```

## Comparar com o compositor

| | `EffectComposer` | `RenderPipeline` |
| --- | --- | --- |
| Renderizador | WebGL | WebGPU, com plano B |
| Montagem | Fila de passes | Nós ligados |
| Efeitos pequenos | Um passe cada | Juntos em um shader só |
| Cor da tela | `OutputPass` no fim | Embutida |
| Tamanho da janela | `setSize` nos dois | Acompanha o renderizador |

A terceira linha é o ganho escondido. Vinheta, soma do halo e grão saem em **um** programa, que lê a tela uma vez. No compositor seriam três passes.

## Onde converter a cor

Por padrão, a pipeline faz o tone mapping e a conversão **no fim**, sozinha. Quase sempre é o que se quer, e aí basta escrever `efeitos.outputNode = foto.add(halo)`.

Alguns efeitos querem a imagem já convertida, como o grão e o `fxaa`. Nesse caso, desligue com `outputColorTransform = false` e chame `renderOutput(...)` no ponto certo, como no exemplo.

## O que há pronto

Os nós ficam em `three/addons/tsl/display/`, um arquivo para cada:

| Assunto | Nós |
| --- | --- |
| Luz | `bloom`, `godrays`, `lensflare` |
| Bordas | `fxaa`, `smaa`, `traa`, `ssaaPass` |
| Cantos e reflexos | `ssao`, `ao`, `ssr`, `ssgi`, `sss` |
| Lente | `dof`, `chromaticAberration`, `motionBlur` |
| Estilo | `film`, `dotScreen`, `rgbShift`, `pixelationPass`, `retroPass`, `outline`, `sobel` |
| Cor | `lut3D`, e da própria TSL: `saturation`, `hue`, `grayscale` |

## Trocar a saída com o programa rodando

```js trecho
import { grayscale, pass } from "three/tsl";

const foto = pass(cena, camera);
const efeitos = new THREE.RenderPipeline(renderer, foto);
function alternar(cinza) {
  efeitos.outputNode = cinza ? grayscale(foto.rgb) : foto;
  efeitos.needsUpdate = true; // sem isto, nada muda
}
alternar(true);
efeitos.render();
```

A troca compila um shader novo e pode dar um soluço. Para um efeito que vai e volta, prefira um `uniform` que o leve a **zero**.

> [!nao] Coloquei os efeitos e a tela não mudou
>
> O laço ainda chama `renderer.render(cena, camera)`, que pinta por cima ou no lugar. Com a pipeline, o quadro termina em `efeitos.render()`, e **só** nele.

> [!atencao] Dê nome aos ramos
>
> `foto`, `halo` e `vinheta` são linhas que se leem. Uma expressão só, com seis parênteses, ninguém conserta. E o `.toInspector("halo")` em um ramo mostra a imagem dele no [Inspector](/conceitos/inspector-do-threejs).
