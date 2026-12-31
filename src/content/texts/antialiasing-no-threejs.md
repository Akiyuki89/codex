> [!definicao]
>
> **Antialiasing** é suavizar a **escadinha** que aparece nas bordas. Um pixel é todo de uma cor, e uma borda inclinada passa pelo meio dele. A saída é dar aos pixels da borda uma cor **intermediária**, na proporção certa.

> [!analogia] A arquibancada de longe
>
> De perto, a arquibancada é uma escada de degraus altos. Do outro lado do estádio, com tanta gente sentada entre um degrau e outro, parece uma **rampa** lisa. Ninguém lixou o concreto. Alguma coisa preencheu os cantos, e o olho fez o resto.

```animacao
arquibancada-de-longe-threejs
```

## Medir em vez de achar

Este programa desenha a mesma placa inclinada de cinco jeitos e conta quantos tons aparecem na borda. Com dois tons, é escada pura:

```js medir.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAARenderPass } from "three/addons/postprocessing/SSAARenderPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { FXAAPass } from "three/addons/postprocessing/FXAAPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const cena = new THREE.Scene();
cena.background = new THREE.Color("black");
const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: "white" }));
placa.rotation.z = 0.3;
cena.add(placa);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
camera.position.z = 1;
const renderer = new THREE.WebGLRenderer();
renderer.setSize(200, 200);

async function contar(nome, passes, amostras = 0) {
  const alvo = new THREE.WebGLRenderTarget(200, 200, { type: THREE.HalfFloatType, samples: amostras });
  const compositor = new EffectComposer(renderer, alvo);
  passes.forEach((passe) => compositor.addPass(passe));
  compositor.renderToScreen = false;
  for (let i = 0; i < 3; i++) { compositor.render(); await new Promise((r) => setTimeout(r, 60)); }
  const meios = new Uint16Array(200 * 200 * 4);
  renderer.readRenderTargetPixels(compositor.readBuffer, 0, 0, 200, 200, meios);
  const tons = new Set(meios.filter((_, i) => i % 4 === 0).map((v) => Math.round(THREE.DataUtils.fromHalfFloat(v) * 255)));
  console.log(nome.padEnd(22), String(tons.size).padStart(3), "tons");
}
const desenhar = () => new RenderPass(cena, camera);
await contar("sem nada", [desenhar(), new OutputPass()]);
await contar("MSAA, 4 amostras", [desenhar(), new OutputPass()], 4);
await contar("FXAA", [desenhar(), new OutputPass(), new FXAAPass()]);
await contar("SMAA", [desenhar(), new SMAAPass(), new OutputPass()]);
await contar("SSAA, 16 desenhos", [Object.assign(new SSAARenderPass(cena, camera), { sampleLevel: 4 }), new OutputPass()]);
```

O console mostra os tons encontrados:

```text console
sem nada                 2 tons
MSAA, 4 amostras         5 tons
FXAA                    13 tons
SMAA                    19 tons
SSAA, 16 desenhos       54 tons
```

Mais tons é borda mais macia. Mas não é nota de prova: FXAA inventa tons olhando a vizinhança, e MSAA **mede** a borda de verdade.

## Os quatro jeitos

| Nome | Como faz | Preço | Fraqueza |
| --- | --- | --- | --- |
| **MSAA** | Testa a borda em 4 pontos por pixel | Memória e placa | Só borda de geometria |
| **FXAA** | Procura contraste na foto e borra | Baixo | Texto e detalhe perdem nitidez |
| **SMAA** | Reconhece o desenho da borda | Médio | Três passes |
| **SSAA** | Desenha a cena várias vezes | Altíssimo | Só para foto parada |

Existe ainda o **TAA**, que mistura quadros vizinhos no tempo. No Three.js, ele está no [caminho do WebGPU](/conceitos/upscaling-no-threejs).

## Sem efeitos

```js trecho
import * as THREE from "three";

const renderer = new THREE.WebGLRenderer({ antialias: true }); // MSAA, feito pelo navegador
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
```

É a melhor relação entre qualidade e preço. Só dá para escolher ao **criar**: mudar depois pede outro renderizador.

## Com efeitos

A imagem escondida do compositor não herda o `antialias`. Peça as amostras nela:

```js trecho
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";

const tamanho = renderer.getDrawingBufferSize(new THREE.Vector2());
const alvo = new THREE.WebGLRenderTarget(tamanho.x, tamanho.y, { type: THREE.HalfFloatType, samples: 4 });
const compositor = new EffectComposer(renderer, alvo);
```

```ramos
Qual eu uso?
Cena sem efeitos -> antialias: true
Com efeitos, computador -> samples: 4 no compositor
Com efeitos, celular fraco -> FXAAPass, o último da fila
Efeito que escurece cantos ou lê profundidade -> SMAAPass
Foto para baixar -> SSAARenderPass, com calma
```

## O serrilhado que não é borda

Brilho que **cintila** em metal enrugado e textura que ferve ao longe não são bordas de triângulo. MSAA não ajuda. Para textura, use [mipmaps](/conceitos/filtros-e-mipmaps). Para o brilho, aumente a rugosidade ou suavize o mapa de normais.

> [!nao] Coloquei FXAA e a imagem ficou manchada
>
> Ele precisa da imagem já convertida para a tela, e por isso vem **depois** do `OutputPass`. O SMAA é o contrário: vem **antes**. Trocar os dois não dá erro, e é fácil passar batido.

> [!atencao] Em tela de celular, talvez nada
>
> Com três pixels por ponto, o degrau é pequeno demais para o olho. Um celular com `pixelRatio` 2 e sem suavização costuma parecer melhor, e rodar mais liso, que `pixelRatio` 1 com SMAA.
