> [!definicao]
>
> **MRT** (*multiple render targets*) é escrever em **várias imagens** no mesmo desenho. A placa já calculou o triângulo, a direção e a distância para achar a cor. Em vez de jogar fora, ela guarda cada um em uma imagem. O efeito seguinte lê tudo pronto.

> [!analogia] O papel carbono
>
> O vendedor preenche a nota **uma vez** e aperta a caneta. Embaixo, o carbono faz mais duas vias: uma fica com você, outra vai para o caixa, outra para o estoque. A alternativa era escrever a mesma nota três vezes. O trabalho é escrever; as cópias saem quase de graça.

```animacao
papel-carbono-threejs
```

## Quatro imagens de um desenho

```js cena.js
import * as THREE from "three/webgpu";
import { Fn, emissive, float, mix, mrt, normalView, output, packNormalToRGB, pass, screenUV, step, vec4 } from "three/tsl";
import { cena, camera, renderer, controles, aCadaQuadro } from "./palco-gpu.js";

for (let i = 0; i < 5; i++) {
  const brilha = i % 2 === 0;
  const peca = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.45, 0.16, 120, 20),
    new THREE.MeshStandardMaterial({ color: ["tomato", "gold", "teal", "plum", "orange"][i], emissive: brilha ? "purple" : "black" }),
  );
  peca.position.x = (i - 2) * 1.35;
  cena.add(peca);
}
camera.position.set(0, 0, 5);

const foto = pass(cena, camera);
foto.setMRT(mrt({
  output,                                 // a cor de sempre
  normal: packNormalToRGB(normalView),    // para onde a superfície aponta
  emissivo: emissive,                     // só a luz própria
}));
const profundidade = foto.getLinearDepthNode(); // essa vem de brinde

const efeitos = new THREE.RenderPipeline(renderer);
efeitos.outputNode = Fn(() => { // cada quarto da tela mostra uma imagem
  const cor = foto.getTextureNode("output");
  const normal = foto.getTextureNode("normal");
  const luz = foto.getTextureNode("emissivo");
  const x = screenUV.x;
  const a = mix(cor, normal, step(0.25, x));
  const b = mix(a, luz, step(0.5, x));
  return mix(b, vec4(float(1).sub(profundidade.mul(12)).toVec3(), 1), step(0.75, x));
})();

renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

A mesma fila de nós aparece em quatro faixas: colorida; em tons de roxo, verde e azul, que são as **direções**; preta com a luz própria; e em cinza, com a **distância**. A cena foi desenhada uma vez.

## Quem precisa do quê

| Efeito | Lê além da cor |
| --- | --- |
| Oclusão ambiente | Direção e profundidade |
| Reflexo na tela | Direção, profundidade, metal e rugosidade |
| Profundidade de campo | Profundidade |
| Suavização no tempo, borrão de movimento | Velocidade |
| Bloom só da luz própria | Emissivo |

A **profundidade** não precisa ser pedida: todo desenho já a produz. Para o borrão de movimento, a TSL oferece o nó `velocity`, que diz quanto cada pixel andou desde o quadro anterior.

## Bloom seletivo, de verdade

Aqui, cada material escreve se quer brilhar ou não. O valor vai para uma imagem à parte, e multiplica a cor antes do bloom:

```js seletivo.js
import * as THREE from "three/webgpu";
import { float, mrt, output, pass, uniform } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { cena, camera, renderer, controles } from "./palco-gpu.js";

cena.background = new THREE.Color("#0b0d14");
const bolas = [];
for (let i = 0; i < 6; i++) {
  const material = new THREE.MeshBasicNodeMaterial({ color: "gold" }); // todas com a mesma cor
  material.mrtNode = mrt({ brilha: uniform(i % 2) });                   // só estas vazam
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 24), material);
  bola.position.x = (i - 2.5) * 1.1;
  bolas.push(bola);
  cena.add(bola);
}
camera.position.set(0, 0, 5.5);

const foto = pass(cena, camera);
foto.setMRT(mrt({ output, brilha: float(0) })); // o padrão é não brilhar
const cor = foto.getTextureNode("output");
const halo = bloom(cor.mul(foto.getTextureNode("brilha").r), 1.2, 0.4, 0);

const efeitos = new THREE.RenderPipeline(renderer, cor.add(halo));
renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

Seis bolas da mesma cor, e só três com halo. Pelo [limite de claridade](/conceitos/bloom) isso seria impossível, porque as seis têm o mesmo brilho.

## A conta da memória

Cada imagem extra ocupa a tela inteira. Em 1920 × 1080, uma imagem comum de quatro canais pesa 8 MB; com meia precisão, 16 MB.

- Peça só o que algum efeito **lê**.
- Direção cabe em 8 bits, como faz o `packNormalToRGB`: `foto.getTexture("normal").type = THREE.UnsignedByteType`.
- O padrão dos aparelhos garante **oito** imagens, com um limite de bytes por pixel. Quatro já é muito.

No celular, cada imagem a mais custa também **bateria**: é memória escrita sessenta vezes por segundo.

> [!nao] `getTextureNode("normal")` devolve tudo preto
>
> O nome precisa ser igual ao do `mrt({...})`. E a imagem `output` não é opcional: se você só listar a normal, a cor da cena não vai para lugar nenhum.

> [!atencao] Dois passes às vezes ganham
>
> Quando a oclusão ou o reflexo entram **na luz** da cena, a direção precisa existir antes. Aí se faz um passe barato só com direção e profundidade, e depois o bonito, como no artigo de [oclusão ambiente](/conceitos/oclusao-ambiente-no-threejs).
