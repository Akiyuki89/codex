> [!definicao]
>
> Converter é reescrever um shader em **GLSL** como nós da **TSL**. O Three.js traz um **transpiler**, um tradutor de código para código. Ele resolve as contas. O que fala com o Three.js, como a posição, a câmera e a cor de saída, vira **encaixe do material**.

> [!analogia] As xícaras em gramas
>
> Uma receita americana pede "duas xícaras" e "350 °F". Você converte cada medida em uma tabela, e isso até um programa faz. Mas "asse na grade do meio" depende do **seu** forno. A conta é automática. O encaixe na sua cozinha, não. E ninguém serve o bolo sem provar.

```animacao
xicaras-em-gramas-threejs
```

## Traduzir uma função

```js traduzir.js
import Transpiler from "three/addons/transpiler/Transpiler.js";
import GLSLDecoder from "three/addons/transpiler/GLSLDecoder.js";
import TSLEncoder from "three/addons/transpiler/TSLEncoder.js";

const glsl = `
uniform float tempo;
vec3 pintar(vec2 lugar) {
  float soma = 0.0;
  for (int i = 0; i < 3; i++) {
    soma += sin(lugar.x * float(i + 2) * 4.0 + tempo);
  }
  if (soma > 1.5) { return vec3(1.0, 0.8, 0.2); }
  return mix(vec3(0.1, 0.2, 0.6), vec3(0.9), soma / 3.0);
}`;
console.log(new Transpiler(new GLSLDecoder(), new TSLEncoder()).parse(glsl));
```

```bash
node traduzir.js > pintar.js && cat pintar.js
```

```text saída
// Three.js Transpiler r188

import { uniform, float, sin, Loop, vec3, If, mix, Fn } from 'three/tsl';

const tempo = uniform( 'float' );

export const pintar = /*@__PURE__*/ Fn( ( [ lugar ] ) => {

	const soma = float( 0.0 );

	Loop( 3, ( { i } ) => {

		soma.addAssign( sin( lugar.x.mul( float( i.add( 2 ) ) ).mul( 4.0 ).add( tempo ) ) );

	} );

	If( soma.greaterThan( 1.5 ), () => {

		return vec3( 1.0, 0.8, 0.2 );

	} );

	return mix( vec3( 0.1, 0.2, 0.6 ), vec3( 0.9 ), soma.div( 3.0 ) );

}, { lugar: 'vec2', return: 'vec3' } );
```

O `for` virou `Loop`, o `if` virou `If`, e cada sinal virou palavra. O `export` já deixa a função pronta para ser usada por outro arquivo. Só o `tempo` ficou preso lá dentro: exporte também, ou troque por `time`.

## Usar o resultado

```js cena.js
import * as THREE from "three/webgpu";
import { uv } from "three/tsl";
import { pintar } from "./pintar.js";
import { cena, camera } from "./palco-gpu.js";

const material = new THREE.MeshBasicNodeMaterial();
material.colorNode = pintar(uv()); // o encaixe: foi feito à mão
cena.add(new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), material));
camera.position.set(0, 0, 4);
```

Uma placa com faixas azuis, brancas e amarelas, igual à do shader original.

## O que vira encaixe

| No `ShaderMaterial` | Em TSL |
| --- | --- |
| `gl_FragColor = vec4(cor, 1.0)` | `material.colorNode = cor`, ou `fragmentNode` sem luz |
| `gl_Position = projectionMatrix * ...` | `material.positionNode = lugar` |
| `varying vec2 vUv` | `uv()` direto |
| `varying vec3 vNormal` | `normalWorld` ou `normalView` |
| `uniform float tempo` | `time`, ou `uniform(0)` |
| `cameraPosition` | `cameraPosition` |
| `texture2D(mapa, vUv)` | `texture(mapa, uv())` |
| `gl_FragCoord.xy` | `screenCoordinate` |
| `discard` | `Discard()` ou `material.maskNode` |
| `#include <colorspace_fragment>` | Nada: a conversão é automática |

Muito shader **encolhe** na troca. As linhas de matriz, luz e varying, que eram metade do arquivo, o material com nós já faz.

## Shaders do Shadertoy

Há um segundo leitor, o `ShaderToyDecoder`, que entende `iTime`, `iResolution` e `mainImage`. Antes de usar, veja a **licença**: no Shadertoy, sem aviso do autor, vale uma licença que proíbe uso comercial.

## Quando não dá para traduzir

```ramos
O que fazer com este shader?
Função de conta pura -> tradutor
Ruído conhecido, como simplex ou worley -> jogue fora e use mx_noise_float e família
Código que só vai rodar no plano B -> glslFn aceita o texto original
Código em WGSL, só para WebGPU -> wgslFn
Remendo com onBeforeCompile -> reescrever com os encaixes
```

`glslFn` e `wgslFn` funcionam em **um** motor só cada. Usar um deles sem o par quebra o site em metade dos navegadores.

## Conferir

**Prova dos nove**

```fluxo
Foto do original -> mesma câmera, mesma hora
Foto da tradução -> no mesmo tamanho
Comparar -> lado a lado, ou por programa
Diferença só de brilho? -> conversão de cor feita duas vezes
```

> [!nao] `lugar.x.mul(2).add(1).mul(3)` não é o que eu escrevi
>
> À mão, a **ordem** é o erro número um. `x * 2.0 + 1.0 * 3.0` vira `x.mul(2).add(float(1).mul(3))`. O tradutor acerta isso sempre. Use-o até para trechos de três linhas, e copie dele.

> [!atencao] Traduza de baixo para cima
>
> Comece pelas funções pequenas que não chamam ninguém. Teste cada uma pintando o valor na tela. Quando chegar ao `main`, sobram três ou quatro encaixes, e qualquer erro só pode estar neles.
