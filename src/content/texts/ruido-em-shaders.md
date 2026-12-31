> [!definicao]
>
> **Ruído** (*noise*) é uma função que devolve um valor que **parece** sorteado, mas muda devagar de um lugar para o vizinho. É a matéria-prima de tudo o que é natural: nuvem, pedra, água, fogo, ferrugem.

> [!analogia] As dunas ao vento
>
> De longe, você vê os **morros** grandes de areia. Chegando perto, as costas deles têm **ondinhas**. De joelhos, os **grãos**. É o mesmo vento em três tamanhos, um por cima do outro. O ruído em camadas é essa paisagem.

```animacao
dunas-ao-vento-threejs
```

## Do chiado ao mármore

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const tempo = { value: 0 };
const RUIDO = `
  float sorteio(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 casa = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);                       // curva macia entre as casas
    return mix(
      mix(sorteio(casa), sorteio(casa + vec2(1, 0)), f.x),
      mix(sorteio(casa + vec2(0, 1)), sorteio(casa + vec2(1, 1)), f.x), f.y);
  }
  float camadas(vec2 p) {                               // o fbm
    float soma = 0.0, forca = 0.5;
    for (int i = 0; i < 5; i++) {
      soma += ruido(p) * forca;
      p = p * 2.0 + 17.0;                               // detalhe duas vezes menor
      forca *= 0.5;                                     // e com metade da força
    }
    return soma;
  }`;
const receitas = [
  "vec3(sorteio(floor(p * 40.0)))",
  "vec3(ruido(p * 6.0))",
  "vec3(camadas(p * 6.0))",
  "mix(vec3(0.25, 0.5, 0.85), vec3(1.0), smoothstep(0.4, 0.75, camadas(p * 4.0 + vec2(tempo * 0.15, 0.0))))", // nuvem
  "mix(vec3(0.92, 0.9, 0.86), vec3(0.2, 0.22, 0.28), pow(1.0 - abs(sin((p.x + camadas(p * 4.0) * 1.2) * 9.0)), 4.0))", // mármore
  "fogo(p)",
];
const forma = new THREE.PlaneGeometry(1.7, 1.7);
receitas.forEach((receita, i) => {
  const malha = new THREE.Mesh(forma, new THREE.ShaderMaterial({
    uniforms: { tempo },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform float tempo; varying vec2 vUv;
      ${RUIDO}
      vec3 fogo(vec2 p) {
        float n = camadas(vec2(p.x * 5.0, p.y * 3.0 - tempo * 1.5));                 // sobe
        float chama = smoothstep(0.0, 0.5, n * 1.3 - p.y - abs(p.x - 0.5) * 0.8 + 0.1); // afina em cima
        return mix(vec3(0.0), mix(vec3(0.9, 0.15, 0.0), vec3(1.0, 0.9, 0.3), chama), chama);
      }
      void main() {
        vec2 p = vUv;
        gl_FragColor = vec4(${receita}, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  malha.position.set((i % 3 - 1) * 2, i < 3 ? 1 : -1, 0);
  cena.add(malha);
});
camera.position.set(0, 0, 5);
aCadaQuadro((segundos) => { tempo.value = segundos; });
```

Em cima: o chiado de TV fora do ar, o ruído macio e o ruído em cinco camadas. Embaixo, as **mesmas funções** viram nuvem que anda, mármore com veios e uma chama.

## O ruído por dentro

1. Divida o espaço em casas. Sorteie um valor para cada **canto**.
2. Veja onde o pixel está dentro da casa.
3. Misture os quatro cantos, conforme a distância.

O sorteio usa um truque: o `sin` de um número enorme, sem a parte inteira, parece bagunçado. E é **sempre o mesmo** para o mesmo lugar. Se mudasse a cada quadro, a tela ferveria.

## As camadas

```js camadas.js
const forcas = [];
let forca = 0.5, tamanho = 1;
for (let i = 1; i <= 5; i++) {
  forcas.push(forca);
  console.log(`camada ${i} | detalhe ${String(tamanho).padStart(2)} vezes menor | força ${forca.toFixed(3)} | ${"#".repeat(forca * 40)}`);
  tamanho *= 2;
  forca /= 2;
}
console.log("soma máxima:", forcas.reduce((a, b) => a + b));
```

```bash
node camadas.js
```

```text saída
camada 1 | detalhe  1 vezes menor | força 0.500 | ####################
camada 2 | detalhe  2 vezes menor | força 0.250 | ##########
camada 3 | detalhe  4 vezes menor | força 0.125 | #####
camada 4 | detalhe  8 vezes menor | força 0.063 | ##
camada 5 | detalhe 16 vezes menor | força 0.031 | #
soma máxima: 0.96875
```

A soma se chama **fbm** (*fractal Brownian motion*). A primeira camada dá a forma, e as últimas, a aspereza. Da sexta em diante, o detalhe é menor que um pixel, e só o custo aparece.

## De ruído a matéria

| Quero | Faça com o ruído |
| --- | --- |
| Nuvem | Corte com `smoothstep` e mova devagar |
| Fogo | Estique para cima, suba depressa, apague com a altura |
| Mármore | Some à posição de uma listra: ela entorta |
| Madeira | Some à distância de um centro: anéis tortos |
| Dissolver | `if (camadas(p) < corte) discard;` e suba o `corte` |
| Mancha de ferrugem | Misture duas cores com ele |

## Em três dimensões

Em uma bola, a `uv` tem emenda e aperta nos polos. Use um ruído de **três** entradas e passe a posição do ponto. O desenho atravessa o objeto como veio de madeira, sem costura. Ruídos prontos e melhores, como o *simplex*, estão em bibliotecas livres de GLSL. Confira a licença antes de copiar.

> [!nao] O desenho vira listras com o tempo
>
> Com números muito grandes, o `sin` do sorteio perde precisão, sobretudo no celular. Mantenha as coordenadas pequenas: use o resto da divisão no tempo, e não deixe o `p` chegar aos milhares.

> [!atencao] Guarde em uma imagem
>
> Se o ruído não muda, calcule-o **uma vez** em uma textura e leia. Uma leitura custa menos que cinco camadas. É o que o céu do Three.js faz com as nuvens dele.
