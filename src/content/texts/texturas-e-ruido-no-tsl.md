> [!definicao]
>
> Na TSL, **`texture(imagem, endereço)`** devolve a cor de um ponto da imagem, e as funções **`mx_...`** devolvem **ruído**: números que variam aos poucos, sem se repetir. Juntos, eles quebram a cara de "azulejo repetido" que toda textura tem.

> [!analogia] A colcha de retalhos
>
> A costureira tem dois tecidos, um molde e a tesoura. O molde diz **onde** vai cada pano. Com molde de quadrados, a colcha parece tabuleiro. Com um molde rasgado à mão, de borda torta, parece que os panos cresceram ali. O ruído é o molde rasgado.

```animacao
colcha-de-retalhos-threejs
```

## Musgo na parede

```js cena.js
import * as THREE from "three/webgpu";
import {
  color, float, mix, mx_fractal_noise_float, mx_noise_float, normalMap,
  positionWorld, smoothstep, texture, uv,
} from "three/tsl";
import { cena, camera, sol } from "./palco-gpu.js";

const carregador = new THREE.TextureLoader();
const abrir = async (nome, ehCor) => {
  const imagem = await carregador.loadAsync(nome);
  imagem.wrapS = imagem.wrapT = THREE.RepeatWrapping;
  if (ehCor) imagem.colorSpace = THREE.SRGBColorSpace;
  return imagem;
};
const tijolo = await abrir("/tijolo/cor.jpg", true);
const relevo = await abrir("/tijolo/normal.jpg");

const lugar = uv().mul(2);                                              // repete 2 vezes
const manchas = mx_fractal_noise_float(positionWorld.mul(1.3), 4);      // grandes, com detalhe
const embaixo = positionWorld.y.mul(-0.45);                             // mais musgo perto do chão
const musgo = smoothstep(0.0, 0.25, manchas.add(embaixo));

const verde = mix(color("#24401b"), color("#6f9a3a"), mx_noise_float(positionWorld.mul(18)).add(0.5));
const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = mix(texture(tijolo, lugar), verde, musgo);
material.roughnessNode = mix(float(0.8), float(1), musgo);
material.normalNode = normalMap(texture(relevo, lugar), musgo.oneMinus()); // o musgo tapa o relevo

cena.add(new THREE.Mesh(new THREE.PlaneGeometry(5, 3.4), material));
camera.position.set(0, 0, 4.2);
sol.position.set(-3, 3, 2);
```

Uma parede de tijolos com manchas verdes de contorno irregular, que crescem de baixo para cima. As imagens são a mesma pasta `tijolo` do artigo sobre [mapas de cor, normal e metal](/conceitos/mapas-de-cor-normal-e-metal). O musgo não é imagem: é conta.

## Brincar com o endereço

| Quero | Endereço |
| --- | --- |
| Repetir 4 vezes | `uv().mul(4)` |
| Correr para o lado | `uv().add(vec2(time.mul(0.1), 0))` |
| Girar em volta do meio | `rotateUV(uv(), angulo, vec2(0.5))` |
| Entortar como água | `uv().add(mx_noise_vec3(positionWorld).xy.mul(0.03))` |
| Usar o lugar no mundo | `positionWorld.xz.mul(0.5)` |

O último resolve um chão feito de várias peças: a textura **continua** de uma para a outra, porque o endereço não é mais de cada peça.

## Os ruídos que já vêm

| Função | Aparência | Bom para |
| --- | --- | --- |
| `mx_noise_float(p)` | Manchas suaves, de -1 a 1 | Nuvem, variação de cor |
| `mx_fractal_noise_float(p, 5)` | Manchas com detalhe fino | Relevo, mármore, ferrugem |
| `mx_worley_noise_float(p)` | Células, distância até um ponto | Pedra, escama, água no fundo |
| `mx_cell_noise_float(p)` | Quadrados, cada um com seu valor | Azulejo, pixel, mosaico |
| `triNoise3D(p, velocidade, time)` | Ondas ligeiras e baratas | Fogo, fumaça |
| `hash(numero)` | Sorteio puro | Um valor por objeto |

O `mx_` vem de **MaterialX**, um padrão do cinema para descrever materiais. Todos aceitam ponto 2D ou 3D. Prefira o **3D** com `positionLocal`: o desenho atravessa o objeto e não mostra emenda.

## Quatro ruídos lado a lado

```js ruidos.js
import * as THREE from "three/webgpu";
import {
  mx_cell_noise_float, mx_fractal_noise_float, mx_noise_float, mx_worley_noise_float, positionLocal, vec3,
} from "three/tsl";
import { cena, camera } from "./palco-gpu.js";

const p = positionLocal.mul(5);
const tipos = [
  mx_noise_float(p).mul(0.5).add(0.5),
  mx_fractal_noise_float(p, 5).mul(0.5).add(0.5),
  mx_worley_noise_float(p),
  mx_cell_noise_float(p),
];
tipos.forEach((ruido, i) => {
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = vec3(ruido);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.7, 48, 32), material);
  bola.position.x = (i - 1.5) * 1.6;
  cena.add(bola);
});
camera.position.set(0, 0, 5);
```

Quatro bolas cinzentas: nuvem, nuvem com grão, bolhas de contorno claro e um mosaico de cubos. Guarde esta cena como cartela de consulta.

## Vestir o que não tem UV

Terreno esticado, pedra importada, forma cortada: o endereço da imagem é ruim ou não existe. O **triplanar** projeta a textura por três lados, como três projetores, e mistura nas quinas:

```js pedra.js
import * as THREE from "three/webgpu";
import { float, texture, triplanarTexture } from "three/tsl";
import { cena } from "./palco-gpu.js";

const tijolo = await new THREE.TextureLoader().loadAsync("/tijolo/cor.jpg");
tijolo.wrapS = tijolo.wrapT = THREE.RepeatWrapping;
tijolo.colorSpace = THREE.SRGBColorSpace;

const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = triplanarTexture(texture(tijolo), null, null, float(0.5));
cena.add(new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.4, 128, 32), material));
```

O nó inteiro ganha tijolos do mesmo tamanho, sem esticar. O preço é ler a imagem **três vezes** por pixel.

> [!nao] A textura ficou lavada ou escura demais
>
> Cor pede `colorSpace = THREE.SRGBColorSpace`. Normal, rugosidade e altura **não** pedem: são números, e não cor. A regra é a mesma do material comum.

> [!atencao] Máscara combina com tudo
>
> A mesma variável `musgo` mudou cor, brilho e relevo. Sempre que duas coisas se misturam, misture **todas** as propriedades com a mesma máscara. Só a cor trocando parece pintura; tudo junto parece matéria.
