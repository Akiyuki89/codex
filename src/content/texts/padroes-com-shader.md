> [!definicao]
>
> Um **padrão** em shader é uma pergunta sobre o lugar do pixel. "Estou a menos de 0,3 do centro?" dá um círculo. "Estou em uma casa par?" dá um xadrez. A resposta vira cor.

> [!analogia] Papel dobrado e tesoura
>
> Dobre a folha várias vezes, recorte **um** coração e abra. Saem dezesseis, todos iguais. Você cortou uma vez. No shader, quem dobra o papel é o `fract`: ele faz todos os lugares caírem no **mesmo** quadradinho, e o desenho se repete.

```animacao
papel-dobrado-e-tesoura-threejs
```

## Seis estampas

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const tempo = { value: 0 };
const estampas = {
  circulo: "1.0 - smoothstep(0.30, 0.31, distance(uv, vec2(0.5)))",
  anel: "smoothstep(0.03, 0.02, abs(distance(uv, vec2(0.5)) - 0.3))",
  bolinhas: "1.0 - smoothstep(0.30, 0.34, distance(fract(uv * 6.0), vec2(0.5)))",
  xadrez: "mod(floor(uv.x * 6.0) + floor(uv.y * 6.0), 2.0)",
  tijolos: "tijolos(uv * vec2(4.0, 8.0))",
  raios: "step(0.5, fract(atan(uv.y - 0.5, uv.x - 0.5) / 6.2832 * 12.0 + tempo * 0.2))",
};
const forma = new THREE.PlaneGeometry(1.7, 1.7);
Object.values(estampas).forEach((conta, i) => {
  const malha = new THREE.Mesh(forma, new THREE.ShaderMaterial({
    uniforms: { tempo },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform float tempo;
      varying vec2 vUv;
      float tijolos(vec2 p) {
        p.x += step(1.0, mod(p.y, 2.0)) * 0.5;              // uma fileira sim, outra não, anda meio tijolo
        vec2 dentro = fract(p);
        vec2 massa = step(vec2(0.05, 0.1), dentro);         // 0 na borda, 1 no tijolo
        return massa.x * massa.y;
      }
      void main() {
        vec2 uv = vUv;
        float n = ${conta};
        gl_FragColor = vec4(mix(vec3(0.12, 0.2, 0.35), vec3(1.0, 0.75, 0.4), n), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  malha.position.set((i % 3 - 1) * 2, i < 3 ? 1 : -1, 0);
  cena.add(malha);
});
camera.position.set(0, 0, 5);
aCadaQuadro((segundos) => { tempo.value = segundos; });
```

Em cima: um círculo, um anel e bolinhas. Embaixo: um xadrez, uma parede de tijolos e raios de circo que giram. Seis linhas de conta, nenhuma imagem.

## Como o xadrez aparece

```js xadrez.js
const casas = 6;
for (let y = casas - 1; y >= 0; y--) {
  let linha = "";
  for (let x = 0; x < casas; x++) linha += (x + y) % 2 === 1 ? "██" : "··";
  console.log(linha);
}
```

```bash
node xadrez.js
```

```text saída
██··██··██··
··██··██··██
██··██··██··
··██··██··██
██··██··██··
··██··██··██
```

`floor(uv.x * 6.0)` é o número da **coluna**, e `floor(uv.y * 6.0)`, o da linha. Some os dois. Par é uma cor, ímpar é a outra.

## Os dois pedaços de um número

Multiplique a uv por 6 e separe:

| | Pedaço | Diz |
| --- | --- | --- |
| `floor(uv * 6.0)` | A parte inteira | **Qual** casa: 0, 1, 2... |
| `fract(uv * 6.0)` | A parte quebrada | **Onde** dentro da casa: 0 a 1 |

O `fract` faz a cópia, e o `floor` deixa cada cópia ser **diferente**. Um sorteio feito com o número da casa muda a cor ou o tamanho de cada bolinha.

## A borda

`step` corta seco, e a borda sai serrilhada. `smoothstep(0.30, 0.31, d)` deixa um centésimo de rampa. De longe, porém, essa rampa fica menor que um pixel, e o serrilhado volta. A placa sabe quanto o valor muda de um pixel ao vizinho, e o `fwidth` conta:

```c
float d = distance(vUv, vec2(0.5));
float rampa = fwidth(d);                            // o tamanho de um pixel, nesta distância
float n = 1.0 - smoothstep(0.3 - rampa, 0.3 + rampa, d);
```

A borda fica sempre com um ou dois pixels, de perto ou de longe.

## Juntar formas

- **As duas:** `max(a, b)`.
- **Só onde se cruzam:** `a * b`.
- **Uma menos a outra:** `a * (1.0 - b)`.
- **Mover:** some na `uv` antes de tudo: `uv + vec2(0.1, 0.0)`.
- **Girar:** multiplique por `mat2(cos(a), -sin(a), sin(a), cos(a))`.

## Conta ou imagem?

Estampa por conta não ocupa memória, não perde nitidez e muda de cor ao vivo. Uma imagem ganha quando o desenho é complicado: um logotipo, uma foto, madeira de verdade.

> [!nao] O círculo saiu oval
>
> A `uv` vai de 0 a 1 nos dois lados, mesmo em uma placa larga. Acerte a proporção antes: `vec2 p = (vUv - 0.5) * vec2(largura / altura, 1.0);`, e meça a distância a partir de `p`.

> [!atencao] Um padrão de longe vira chuvisco
>
> Quando a casa do xadrez fica menor que o pixel, a imagem ferve. A textura resolve com [mipmaps](/conceitos/filtros-e-mipmaps), e a conta, não. Misture para a cor média quando `fwidth(uv.x * 6.0)` passar de meio.
