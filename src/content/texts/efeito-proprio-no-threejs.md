> [!definicao]
>
> O **`ShaderPass`** transforma um shader **seu** em um passe do `EffectComposer`. O Three.js estica um retângulo sobre a tela e entrega a imagem do passe anterior como textura, no uniform **`tDiffuse`**. Você decide a cor de cada pixel.

> [!analogia] O vidro do banheiro
>
> Pela janela de vidro canelado dá para ver que há alguém, mas em listras tortas. A pessoa é a mesma. Cada risco do vidro só faz você enxergar um **pouquinho ao lado** de onde está olhando. Quase todo efeito de distorção é isso: olhar no endereço errado, de propósito.

```animacao
vidro-do-banheiro-threejs
```

## O vidro canelado

```js cena.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { cena, camera, renderer, controles } from "./palco.js";

const vidro = {
  uniforms: {
    tDiffuse: { value: null }, // o ShaderPass preenche: é a imagem anterior
    corte: { value: 0.5 },     // até onde vai o vidro
    forca: { value: 0.035 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float corte, forca;
    varying vec2 vUv;
    void main() {
      float risco = fract(vUv.x * 28.0) - 0.5;          // em cada risco, de -0.5 a 0.5
      float noVidro = step(vUv.x, corte);
      vec2 torto = vUv + vec2(risco * forca * 2.0 * noVidro, 0.0); // olhar ao lado

      vec3 cor;
      float separa = 0.004 * noVidro;                    // o vidro também separa as cores
      cor.r = texture2D(tDiffuse, torto + vec2(separa, 0.0)).r;
      cor.g = texture2D(tDiffuse, torto).g;
      cor.b = texture2D(tDiffuse, torto - vec2(separa, 0.0)).b;

      cor += noVidro * 0.05 * (0.5 + risco);             // luz no canto do risco
      float longe = distance(vUv, vec2(0.5));
      cor *= 1.0 - smoothstep(0.45, 0.85, longe) * 0.7;  // vinheta: cantos escuros
      gl_FragColor = vec4(cor, 1.0);
    }`,
};

const cores = ["tomato", "gold", "mediumseagreen"];
const pecas = cores.map((cor, i) => {
  const peca = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), new THREE.MeshStandardMaterial({ color: cor, flatShading: true }));
  peca.position.x = (i - 1) * 1.7;
  cena.add(peca);
  return peca;
});
cena.background = new THREE.Color("#35507a");
camera.position.set(0, 0.6, 5);

const compositor = new EffectComposer(renderer);
compositor.addPass(new RenderPass(cena, camera));
const passe = new ShaderPass(vidro);
compositor.addPass(passe);
compositor.addPass(new OutputPass());

addEventListener("pointermove", (evento) => { passe.uniforms.corte.value = evento.clientX / innerWidth; });
renderer.setAnimationLoop((ms) => {
  pecas.forEach((p) => { p.rotation.y = ms / 1500; });
  controles.update();
  compositor.render();
});
```

À esquerda do mouse, um vidro canelado parte as formas em listras, com as beiradas avermelhadas e azuladas. À direita, a cena limpa. Mova o mouse para correr o vidro.

## O molde de qualquer efeito

| Peça | Papel |
| --- | --- |
| `tDiffuse` | A imagem que chegou. O nome é obrigatório |
| `vUv` | O lugar na tela, de 0 a 1 |
| `texture2D(tDiffuse, vUv)` | A cor que já estava ali |
| `gl_FragColor` | A cor que você devolve |

Um detalhe que pega: o `ShaderPass` **copia** os uniforms. Para mudar o valor depois, use `passe.uniforms`, e não o objeto `vidro` que você escreveu.

## Duas famílias

**O que dá para fazer com um pixel**

```fluxo
Mudar o endereço -> ondas, zoom, espelho, vidro, tremor
Mudar a cor -> preto e branco, tinta, contraste, vinheta
Somar vizinhos -> desfoque, nitidez, contorno
```

As receitas de cor, para copiar no lugar certo:

| Efeito | Conta |
| --- | --- |
| Preto e branco | `vec3(dot(cor, vec3(0.2126, 0.7152, 0.0722)))` |
| Mais contraste | `(cor - 0.18) * 1.3 + 0.18` |
| Tom quente | `cor * vec3(1.08, 1.0, 0.9)` |
| Negativo | `1.0 - cor`, só depois do `OutputPass` |

## Um passe, vários efeitos

O exemplo faz distorção, separação de cor e vinheta no **mesmo** shader. Em três passes, a placa leria e escreveria a tela inteira três vezes. Em um só, lê três pontos e escreve uma. Junte o que puder. O que não junta é o desfoque: ele precisa da imagem **já pronta** dos vizinhos.

Nesses textos longos, erro de digitação aparece no console com o número da linha, como em [depurar shader](/conceitos/depurar-shader).

> [!nao] A tela ficou preta sem erro nenhum
>
> Quase sempre é o `tDiffuse` escrito de outro jeito, como `tdiffuse` ou `uTextura`. O passe não acha onde pôr a imagem, e o shader lê preto. O segundo argumento do `ShaderPass` permite outro nome, se você precisar.

> [!atencao] Comece pelo shader que não faz nada
>
> `gl_FragColor = texture2D(tDiffuse, vUv);` e só. A cena apareceu igual? O encanamento está certo. Daí em diante, qualquer estrago é da última linha que você mudou.
