> [!definicao]
>
> O **`ShaderMaterial`** é o material que usa os **seus** shaders. Você entrega dois textos e uma lista de valores. O **`RawShaderMaterial`** é igual, sem nenhuma ajuda: nem as matrizes vêm declaradas.

> [!analogia] O bolo de caixinha
>
> Na caixa já estão a farinha, o fermento e o açúcar medidos. Você põe os ovos e a sua ideia. Fazer **do zero** dá controle de tudo, e um esquecimento sola o bolo. O `ShaderMaterial` é a caixinha. O `Raw` é a farinha no saco.

```animacao
bolo-de-caixinha-threejs
```

## Os dois, lado a lado

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const listras = `
  void main() {
    float faixa = step(0.5, fract(lugar.y * 8.0 + lugar.x * 4.0));
    vec3 cor = mix(vec3(0.95, 0.3, 0.25), vec3(1.0, 0.9, 0.7), faixa);`;

const comAjuda = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec2 lugar;
    void main() {
      lugar = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    varying vec2 lugar;
    ${listras}
      gl_FragColor = vec4(cor, 1.0);
      #include <colorspace_fragment>
    }`,
});

const doZero = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3,
  vertexShader: `
    uniform mat4 projectionMatrix;
    uniform mat4 modelViewMatrix;
    in vec3 position;
    in vec2 uv;
    out vec2 lugar;
    void main() {
      lugar = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    precision highp float;
    in vec2 lugar;
    out vec4 saida;
    ${listras}
      saida = vec4(cor, 1.0);
    }`,
});

const forma = new THREE.SphereGeometry(1, 48, 32);
const [a, b] = [comAjuda, doZero].map((material, i) => {
  const bola = new THREE.Mesh(forma, material);
  bola.position.x = i * 2.6 - 1.3;
  cena.add(bola);
  return bola;
});
camera.position.set(0, 0.6, 5);
aCadaQuadro((segundos) => { a.rotation.y = b.rotation.y = segundos * 0.4; });
```

Duas bolas listradas em espiral, como balas de hortelã. A da direita está mais **escura**, e a explicação vem logo abaixo.

## O que a caixinha traz

| | `ShaderMaterial` | `RawShaderMaterial` |
| --- | --- | --- |
| `position`, `normal`, `uv` | Prontos | Você declara |
| Matrizes e `cameraPosition` | Prontas | Você declara |
| `#include <...>` | Funciona | Funciona, se você trouxer o que ele usa |
| Ajuste de cor | Um `#include` | Você escreve |
| Quando usar | Quase sempre | Código vindo de outro lugar, controle total |

Se você declarar `uniform mat4 projectionMatrix` em um `ShaderMaterial`, dá erro de nome repetido: ele já está lá.

## Por que uma ficou escura

As contas de cor são feitas em um espaço, e a tela espera outro. O material pronto converte no fim, e o seu shader não. A linha `#include <colorspace_fragment>` faz a conversão, e deve ser a **última** a mexer em `gl_FragColor`.

Se a cena usa [tone mapping](/conceitos/tone-mapping), some `#include <tonemapping_fragment>` antes dela. O assunto está em [cor e espaço de cor](/conceitos/cor-e-espaco-de-cor).

## As opções de sempre

O shader decide a cor. O resto continua no material:

```js trecho
const vidro = new THREE.ShaderMaterial({
  uniforms: { forca: { value: 0.5 } },
  vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform float forca; void main() { gl_FragColor = vec4(0.4, 0.8, 1.0, forca); }",
  transparent: true, // sem isto, a opacidade é ignorada
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
});
```

Luz, sombra e neblina **não** vêm de graça. Se você quer um material iluminado com uma mudança pequena, comece pelo [onBeforeCompile](/conceitos/onbeforecompile).

## Arquivos separados

Um shader de cem linhas dentro de aspas é ruim de ler. No Vite, ponha em `onda.frag.glsl` e importe como texto:

```js no Vite
import fragmentShader from "./onda.frag.glsl?raw";
```

O `?raw` diz "entregue o conteúdo, sem tentar entender". O pacote `vite-plugin-glsl` vai além: aceita `#include` entre os seus arquivos. No editor, uma extensão de GLSL pinta as palavras, e o comentário `/* glsl */` antes da crase faz o mesmo em textos dentro do JavaScript.

> [!nao] A tela ficou preta e o console, cheio de vermelho
>
> O shader não compilou. O Three.js imprime o erro da placa com o **número da linha** e o trecho. O mais comum é escrever `2` onde a placa quer `2.0`, ou esquecer um ponto e vírgula. Veja [depurar um shader](/conceitos/depurar-shader).

> [!atencao] Só no WebGLRenderer
>
> O `ShaderMaterial` com GLSL não funciona no `WebGPURenderer`, nem no plano B dele. Lá, os materiais são feitos de nós, com TSL. Se o projeto vai para WebGPU, separe o que é seu desde já.
