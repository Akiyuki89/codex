> [!definicao]
>
> **SSR** (*screen space reflections*) acha o reflexo andando pela **imagem**: para cada pixel do chão, segue o raio e vê em que ponto da tela ele bate. **SSGI** (*global illumination*) usa a mesma ideia para a luz que **rebate**: a parede vermelha manda um pouco de vermelho para o chão branco.

> [!analogia] A vizinha na janela
>
> Ela sabe quem saiu, quem chegou e que carro passou. Pergunte sobre a rua, e a resposta vem na hora. Mas do que aconteceu **atrás** da casa, ela não faz ideia. SSR é essa vizinha: rápido e certeiro com o que passa na frente da janela, e mudo sobre todo o resto.

```animacao
vizinha-na-janela-threejs
```

## Um piso molhado

```js cena.js
import * as THREE from "three/webgpu";
import {
  builtinIndirectSpecularContext, metalness, mrt, normalView, packNormalToRGB, pass,
  sample, screenUV, unpackRGBToNormal, vec2, vec3, velocity, velocityViewZ,
} from "three/tsl";
import { ssr } from "three/addons/tsl/display/SSRNode.js";
import { reprojectedBeauty } from "three/addons/tsl/display/ReprojectedBeautyNode.js";
import { cena, camera, renderer, controles } from "./palco-gpu.js";

const piso = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: "#8a93a8", metalness: 1, roughness: 0.1 }),
);
cena.add(piso);
["tomato", "gold", "mediumseagreen", "deepskyblue"].forEach((cor, i) => {
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1 + i * 0.4, 40), new THREE.MeshStandardMaterial({ color: cor }));
  torre.position.set((i - 1.5) * 1.3, 0.5 + i * 0.2, 0);
  cena.add(torre);
});
camera.position.set(0, 1.4, 5);
controles.target.set(0, 0.5, 0);

// 1. direção, metal, profundidade e velocidade
const antes = pass(cena, camera, { samples: 0 }); // sem MSAA: o ssr não lê imagem com amostras
antes.transparent = false;
antes.setMRT(mrt({
  output: packNormalToRGB(normalView),
  metal: vec2(metalness, 0),
  velocity: vec3(velocity, velocityViewZ),
}));
const normal = sample((uv) => unpackRGBToNormal(antes.getTextureNode().sample(uv)));

// 2. a cena bonita, e o reflexo que lê o quadro anterior dela
const bonito = pass(cena, camera, { samples: 0 });
const reflexo = ssr(reprojectedBeauty(bonito, antes), antes.getTextureNode("depth"), normal, {
  camera,
  metalnessNode: antes.getTextureNode("metal").r,
});
reflexo.maxDistance.value = 4;

// 3. o reflexo entra na conta da luz do material
bonito.contextNode = builtinIndirectSpecularContext(reflexo.getTextureNode().sample(screenUV));

const efeitos = new THREE.RenderPipeline(renderer, bonito);
renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

Quatro torres coloridas sobre um piso de metal, cada uma com a sua imagem invertida embaixo. Aproxime a câmera até cortar o alto da maior: o reflexo do pedaço cortado **some** junto.

## Quando a vizinha não viu

| Situação | O que acontece |
| --- | --- |
| Objeto saiu da tela | O reflexo dele é cortado |
| A parte de baixo de uma mesa | Não reflete: a câmera não a vê |
| Um objeto na frente do outro | O que está atrás falta no reflexo |
| Câmera olhando reto para o chão | Quase nada aproveitável |

Onde falta informação, entra o **mapa de ambiente** da cena. Com um HDRI parecido com o lugar, o olho aceita. Sem ele, ficam buracos escuros. Veja [reflexos no Three.js](/conceitos/reflexos-no-threejs) para os outros caminhos.

## A luz que rebate

O `ssgi` segue o mesmo roteiro de três passos, com outra ponta: entrega a luz rebatida para `builtinIndirectDiffuseContext`, e de brinde traz a oclusão dos cantos.

```js rebate.js
import * as THREE from "three/webgpu";
import {
  builtinIndirectDiffuseContext, mrt, normalView, packNormalToRGB, pass, rtt, sample,
  screenUV, unpackRGBToNormal, vec3, vec4, velocity, velocityViewZ,
} from "three/tsl";
import { ssgi } from "three/addons/tsl/display/SSGINode.js";
import { traa } from "three/addons/tsl/display/TRAANode.js";
import { reprojectedBeauty } from "three/addons/tsl/display/ReprojectedBeautyNode.js";
import { cena, camera, renderer, controles, sol } from "./palco-gpu.js";

sol.position.set(0, 5, 3);
sol.intensity = 1.6;
const caixa = (cor, l, a, p, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, a, p), new THREE.MeshStandardMaterial({ color: cor }));
  m.position.set(x, y, z);
  cena.add(m);
};
caixa("white", 4, 0.1, 4, 0, 0, 0);
caixa("red", 0.1, 3, 4, -2, 1.5, 0);
caixa("lime", 0.1, 3, 4, 2, 1.5, 0);
caixa("white", 4, 3, 0.1, 0, 1.5, -2);
caixa("white", 1, 1.4, 1, -0.6, 0.7, -0.4);
camera.position.set(0, 1.6, 6);
controles.target.set(0, 1.3, 0);

const antes = pass(cena, camera, { samples: 0 });
antes.setMRT(mrt({ output: packNormalToRGB(normalView), velocity: vec3(velocity, velocityViewZ) }));
const fundura = antes.getTextureNode("depth");
const normal = sample((uv) => unpackRGBToNormal(antes.getTextureNode().sample(uv)));
const bonito = pass(cena, camera, { samples: 0 });

const rebate = ssgi(rtt(reprojectedBeauty(bonito, antes)), fundura, normal, camera);
rebate.giIntensity.value = 4;
const cor = rebate.getGINode().sample(screenUV).rgb.mul(Math.PI);
const aberto = rebate.getAONode().sample(screenUV).r;
bonito.contextNode = builtinIndirectDiffuseContext(vec4(cor, aberto.oneMinus()));

const efeitos = new THREE.RenderPipeline(renderer);
efeitos.outputNode = traa(bonito, fundura, antes.getTextureNode("velocity"), camera); // limpa no tempo
renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

Uma sala branca com uma parede vermelha e outra verde. A parede do fundo, que é branca, fica **rosada** de um lado e **esverdeada** do outro. O SSGI sai cheio de chuvisco, e depende da suavização no tempo (`traa`) para ficar limpo.

## O preço, e as alternativas

```ramos
Preciso mesmo calcular na tela?
Chão plano e liso, um só -> reflector: mais exato, e desenha a cena de novo
Objeto cromado -> mapa de ambiente, e pronto
Sala parada -> luz assada em textura, inclusive a rebatida
Vários pisos, água e metal, cena mudando -> SSR
Luz que muda e cor que rebate, em computador bom -> SSGI
Celular -> nenhum dos dois
```

Se for usar, comece com `reflexo.resolutionScale = 0.5`. O reflexo é borrado por natureza, e um quarto dos pixels costuma bastar.

## O que mudou no r188

- `SSRPass`, do `EffectComposer`, foi **retirado**. No WebGL, sobram as alternativas do quadro.
- O `ssr` deixou de ser somado por cima da imagem. Agora entra pelo `builtinIndirectSpecularContext`, e cada material o usa conforme o seu metal e a sua rugosidade.

Tutorial que soma `ssr` com `add` ou `blendColor` é de versão anterior.

> [!nao] "Binding multisampled flag doesn't match"
>
> O `antialias: true` do renderizador faz cada `pass` nascer com quatro amostras, e estes efeitos leem imagens comuns. Passe `{ samples: 0 }`, como no exemplo, e suavize as bordas no fim, com `smaa` ou `traa`. Se o erro é de imagem, com listras no reflexo: o raio anda aos pulos. Diminua `maxDistance` para o tamanho da sua cena, aumente `quality` e ajuste `thickness`, que diz quão grosso se imagina cada objeto.

> [!atencao] Molhe só um pedaço
>
> Uma poça de borda irregular, feita com ruído na `roughnessNode`, convence mais que o chão inteiro espelhado. E o olho perdoa muito erro em um reflexo pequeno.
