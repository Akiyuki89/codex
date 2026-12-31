> [!definicao]
>
> **Oclusão ambiente** (AO) é o escurinho dos **cantos**. A luz do ambiente chega de todos os lados, e em uma fresta metade dos lados está tapada. **SSAO** é calcular isso pela **tela**: para cada pixel, olhar a profundidade em volta e ver quanto está fechado.

> [!analogia] A poeira nos cantos
>
> Varra a sala com pressa. O meio fica limpo, e a poeira sobra nos cantos, atrás do pé da mesa, no encontro com o rodapé. A vassoura não **alcança** ali. A luz também não. Quem desenha uma sala sem esse escurinho faz uma sala de plástico.

```animacao
poeira-nos-cantos-threejs
```

## Com WebGPURenderer

```js cena.js
import * as THREE from "three/webgpu";
import { builtinAOContext, mrt, normalView, packNormalToRGB, pass, sample, screenUV, unpackRGBToNormal, vec3, vec4 } from "three/tsl";
import { ssao } from "three/addons/tsl/display/SSAONode.js";
import { cena, camera, renderer, controles, sol } from "./palco-gpu.js";

sol.intensity = 0.8;
cena.add(new THREE.AmbientLight("white", 2)); // é nela que o efeito age
const gesso = new THREE.MeshStandardMaterial({ color: "#e8e2d6" });
const caixa = (l, a, p, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, a, p), gesso);
  m.position.set(x, y, z);
  cena.add(m);
};
caixa(6, 0.2, 6, 0, -0.1, 0);
caixa(6, 3, 0.2, 0, 1.5, -2);
for (let i = 0; i < 5; i++) caixa(0.8, 0.3 + i * 0.3, 0.8, i * 0.8 - 1.6, 0.15 + i * 0.15, -1.5);
for (let i = 0; i < 6; i++) {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), gesso);
  bola.position.set(i * 0.62 - 1.5, 0.3, 0.2);
  cena.add(bola);
}
camera.position.set(0.5, 2.6, 4.6);
controles.target.set(0, 0.5, -0.5);

// 1. um desenho barato, só com a direção das superfícies e a profundidade
const antes = pass(cena, camera);
antes.setMRT(mrt({ output: packNormalToRGB(normalView) }));
const fundura = antes.getTextureNode("depth");
const normal = sample((uv) => unpackRGBToNormal(antes.getTextureNode().sample(uv)));

// 2. a conta dos cantos
const cantos = ssao(fundura, normal, camera);
cantos.radius.value = 0.7;
cantos.intensity.value = 2;
const escuro = cantos.getTextureNode().sample(screenUV).r; // 1 é aberto, 0 é tapado

// 3. a cena de verdade, que recebe o escurinho na luz ambiente
const bonito = pass(cena, camera);
bonito.contextNode = builtinAOContext(escuro);

const efeitos = new THREE.RenderPipeline(renderer);
const soCantos = new URLSearchParams(location.search).has("cantos");
efeitos.outputNode = soCantos ? vec4(vec3(escuro), 1) : bonito;
renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

Degraus e bolas de gesso, com um escurinho macio embaixo de cada bola e nos encontros. Abra com `?cantos` no endereço para ver só o efeito: uma imagem branca, com cinza nos cantos.

Há um irmão mais fiel e mais caro, o `ao`, de `GTAONode`. Ele deixa um chuvisco na imagem e conta com a suavização no tempo (TRAA) para limpar. O `ssao` já sai limpo.

O `RenderPipeline` é o compositor do WebGPU, explicado [neste módulo](/conceitos/renderpipeline).

## Com WebGLRenderer

Os passes `SSAOPass`, `GTAOPass` e `SAOPass` foram **retirados** do pacote na versão r188. A biblioteca `n8ao` ocupa o lugar e entra no `EffectComposer`:

```js webgl.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { N8AOPass } from "n8ao";
import { cena, camera, renderer, controles } from "./palco.js";

const gesso = new THREE.MeshStandardMaterial({ color: "#e8e2d6" });
const chao = new THREE.Mesh(new THREE.BoxGeometry(6, 0.2, 6), gesso);
chao.position.y = -0.1;
cena.add(chao);
for (let i = 0; i < 24; i++) {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), gesso);
  bola.position.set((i % 6) * 0.62 - 1.5, 0.3, Math.floor(i / 6) * 0.62 - 1.2);
  cena.add(bola);
}
camera.position.set(0.5, 2.6, 4.6);

const compositor = new EffectComposer(renderer);
const cantos = new N8AOPass(cena, camera, innerWidth, innerHeight); // já desenha a cena: ocupa o lugar do RenderPass
cantos.configuration.aoRadius = 0.7;
cantos.configuration.intensity = 4;
cantos.configuration.gammaCorrection = false; // quem converte a cor é o OutputPass
compositor.addPass(cantos);
compositor.addPass(new SMAAPass());
compositor.addPass(new OutputPass());
renderer.setAnimationLoop(() => { controles.update(); compositor.render(); });
```

Vinte e quatro bolas encostadas, com sombra suave entre elas. Instale com `npm install n8ao postprocessing`: a segunda é exigida pela primeira.

## Os botões

| Botão | O que muda |
| --- | --- |
| Raio | Até onde procura parede, em metros. Combine com o tamanho dos objetos |
| Intensidade (`scale`, `intensity`) | Quão escuro fica |
| Resolução (`resolutionScale`) | 0,5 calcula em metade do tamanho: quase igual, bem mais leve |
| Amostras | Menos chuvisco, mais custo |

## Precisa ser ao vivo?

```ramos
De onde tiro o escurinho?
O objeto não muda, e fiz o modelo -> asse no Blender, em uma textura
A sala é fixa e os móveis andam -> assado na sala, e sombra falsa nos móveis
Tudo se mexe ou é montado na hora -> SSAO na tela
É celular -> quase sempre, assado
```

O assado é o [mapa de oclusão](/conceitos/oclusao-relevo-e-deslocamento). Custa quase nada ao desenhar.

> [!nao] Aparece um halo escuro em volta das pessoas
>
> O raio está grande demais: um objeto da frente "tampa" a parede três metros atrás. Diminua o raio até o halo sumir. SSAO só conhece a **tela**, e não sabe o que há atrás de ninguém.

> [!atencao] Se você notou, está forte
>
> AO boa ninguém vê: a cena só parece mais "assentada". Regule com o efeito isolado na tela, volte para a imagem normal e então corte a intensidade pela metade.
