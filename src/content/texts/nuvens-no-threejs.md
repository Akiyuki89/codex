> [!definicao]
>
> Uma **nuvem** não tem superfície: é gotinha de água solta no ar. Em 3D, a gente **finge**. Há quatro fingimentos, do mais leve ao mais pesado, e a escolha depende de quão perto a câmera chega.

> [!analogia] O algodão-doce
>
> De longe, é uma bola fofa e inteira. De perto, só fios e ar. Ninguém desenha fio por fio para mostrar um algodão-doce na vitrine: basta o **contorno fofo**. Só quem vai enfiar o rosto nele precisa dos fios.

```animacao
algodao-doce-threejs
```

## Nuvem de bolinhas

```js cena.js
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cena, camera, controles, sol, aCadaQuadro } from "./palco.js";

const { randFloat, randFloatSpread } = THREE.MathUtils;

function novaNuvem() {
  const bolas = [];
  for (let i = 0; i < 7; i++) {
    const meio = 1 - Math.abs(i - 3) / 4; // as do centro são maiores
    bolas.push(new THREE.IcosahedronGeometry(0.35 + meio * 0.45, 3)
      .translate((i - 3) * 0.45, meio * 0.25 + randFloatSpread(0.15), randFloatSpread(0.5)));
  }
  const forma = mergeGeometries(bolas); // sete bolas, uma malha
  const p = forma.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -0.25)); // barriga chata
  forma.computeVertexNormals();
  return forma;
}

const branco = new THREE.MeshStandardMaterial({ color: "white", roughness: 1 });
const moldes = [novaNuvem(), novaNuvem(), novaNuvem()]; // três formas bastam
const nuvens = Array.from({ length: 16 }, (_, i) => {
  const nuvem = new THREE.Mesh(moldes[i % 3], branco);
  nuvem.position.set(randFloatSpread(24), randFloat(1.5, 4.5), randFloat(-12, 0));
  nuvem.scale.setScalar(randFloat(0.6, 1.4));
  nuvem.rotation.y = randFloatSpread(0.6);
  nuvem.userData.pressa = randFloat(0.15, 0.4);
  cena.add(nuvem);
  return nuvem;
});

aCadaQuadro((segundos, delta) => {
  for (const nuvem of nuvens) {
    nuvem.position.x += nuvem.userData.pressa * delta;
    if (nuvem.position.x > 13) nuvem.position.x = -13; // saiu por um lado, entra pelo outro
  }
});
cena.add(new THREE.HemisphereLight("white", "lightskyblue", 2)); // o céu clareia a sombra
cena.background = new THREE.Color("#7cc4ee");
sol.intensity = 2;
camera.position.set(0, 1, 9);
controles.target.set(0, 2.5, 0);
```

Dezesseis nuvens brancas de barriga chata passam devagar. São três formas só, com giro e tamanho diferentes, e ninguém nota.

A barriga chata não é capricho. No céu de verdade, a nuvem começa toda na **mesma altura**, onde o ar esfria o bastante. É o detalhe que tira a cara de bola de neve.

## As nuvens que já vêm no céu

O [Sky](/conceitos/ceu-e-sol) da versão 188 traz uma camada de nuvens:

```js ceu.js
import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { cena, camera, controles, renderer, aCadaQuadro } from "./palco.js";

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.5;
const ceu = new Sky();
ceu.scale.setScalar(1000);
const { cloudCoverage, cloudDensity, cloudElevation, cloudSpeed, time, sunPosition } = ceu.material.uniforms;
cloudCoverage.value = 0.45;  // quanto do céu elas tomam
cloudDensity.value = 0.6;    // ralas ou cheias
cloudElevation.value = 0.5;  // perto ou longe do chão
cloudSpeed.value = 0.00005;  // o vento
sunPosition.value.setFromSphericalCoords(1, 1, 0.8); // atrás da câmera
cena.add(ceu);
camera.position.set(0, 1, 6);
controles.target.set(0, 3, 0);

aCadaQuadro((segundos) => { time.value = segundos; }); // sem isto, ficam paradas
```

Um céu azul com nuvens esgarçadas, que andam e mudam de forma. Não há objeto nenhum além do céu: a nuvem é uma **pintura calculada**. A câmera nunca chega até ela, e não faz falta.

## Os quatro jeitos

| Jeito | Aparência | Custo | A câmera pode entrar? |
| --- | --- | --- | --- |
| Bolinhas | Desenho animado | Baixo | Não: aparece o oco |
| Manchas (sprites) | Macia | Médio | De raspão |
| No céu (`Sky`) | Realista ao longe | Baixo | Nunca chega lá |
| Volume | Realista em tudo | Muito alto | Sim |

As **manchas** são a [fumaça da fogueira](/conceitos/fogo-e-fumaca) em branco e sem pressa: trinta sprites macios, com vida bem longa, amontoados em um lugar.

O **volume** guarda a densidade do ar em uma textura de três dimensões, `Data3DTexture`. Para cada ponto da tela, o shader caminha para dentro da nuvem em passos e soma o que encontra. São dezenas de leituras por pixel. O exemplo oficial se chama `webgl_volume_cloud`.

## Escolher

```ramos
O que a câmera faz?
Fica no chão e olha para cima -> nuvens do Sky, ou uma foto
Mundo de blocos ou desenho -> bolinhas
Voa entre as nuvens, sem pressa -> manchas
O jogo é um simulador de voo -> volume, e só em placa boa
```

> [!nao] A nuvem de bolinhas parece uma pedra cinza
>
> A parte de baixo está no escuro. Nuvem espalha luz por dentro, e quase não tem lado preto. Ponha uma `HemisphereLight` com o chão claro, ou some um pouco de `emissive`.

> [!atencao] A sombra vale mais que a nuvem
>
> Uma mancha escura que passa pelo gramado diz "há nuvens lá em cima" sem desenhar nenhuma. Em uma câmera que olha para baixo, é tudo de que você precisa.
