> [!definicao]
>
> **Gaussian splatting** representa um lugar com milhões de **manchas** elípticas, transparentes nas bordas. Um programa olha fotos de vários ângulos e ajusta cada mancha até que a soma delas se pareça com as fotos.

> [!analogia] A aquarela
>
> De perto, são só **borrões** molhados, um por cima do outro, sem linha nenhuma. Dê três passos para trás, e aparece um jardim com luz de fim de tarde. Nenhum borrão é uma folha. Juntos, eles **parecem** folhas.

```animacao
aquarela-de-manchas-threejs
```

## Da filmagem à página

**O caminho**

```fluxo
Filmar dando a volta -> achar de onde cada quadro foi tirado -> treinar as manchas -> limpar as sobras -> publicar
```

A segunda e a terceira etapas são feitas por aplicativos de celular ou por programas em um computador com boa placa de vídeo. Há vários, e mudam depressa. A limpeza se faz em editores como o **SuperSplat**, que é aberto e roda no navegador.

## Fazer manchas à mão

Para ver a ideia sem câmera nenhuma, este programa cria uma flor com manchas, no formato `.splat`. Cada uma ocupa 32 bytes:

```js flor.js
import { writeFileSync } from "node:fs";

const total = 6000;
const dados = Buffer.alloc(total * 32);
for (let i = 0; i < total; i++) {
  const angulo = Math.random() * Math.PI * 2;
  const petala = Math.abs(Math.cos(angulo * 2.5)); // cinco pétalas
  const raio = Math.sqrt(Math.random()) * (0.3 + petala);
  const miolo = raio < 0.28;
  const lugar = [Math.cos(angulo) * raio, Math.sin(angulo) * raio, 0.35 * raio * raio + Math.random() * 0.05];
  const tamanho = miolo ? [0.03, 0.03, 0.03] : [0.07, 0.025, 0.008]; // comprida, estreita e fina
  const cor = miolo ? [240, 190, 40, 230] : [225, 70 + raio * 90, 130 + raio * 60, 130];
  const giro = [Math.cos(angulo / 2), 0, 0, Math.sin(angulo / 2)]; // aponta para fora

  [...lugar, ...tamanho].forEach((n, j) => dados.writeFloatLE(n, i * 32 + j * 4));
  dados.set(cor, i * 32 + 24);
  dados.set(giro.map((n) => Math.max(0, Math.min(255, Math.round(n * 128 + 128)))), i * 32 + 28);
}
writeFileSync("public/flor.splat", dados);
console.log(total, "manchas,", dados.length / 1024, "kB");
```

```bash
node flor.js
```

```text saída
6000 manchas, 187.5 kB
```

Lugar, tamanho, cor com transparência e giro: é tudo o que uma mancha tem.

## Mostrar no Three.js

A classe `GaussianSplat` é recente nos addons e só funciona com o `WebGPURenderer`. Onde não há WebGPU, ele usa WebGL 2 sozinho. Repare que o `three` vem de `three/webgpu`:

```js cena.js
import * as THREE from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { SPLATLoader } from "three/addons/loaders/SPLATLoader.js";
import { GaussianSplat } from "three/addons/objects/GaussianSplat.js";

const cena = new THREE.Scene();
cena.background = new THREE.Color("#101418");
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 50);
camera.position.set(0.8, 0.6, 2.8);

const renderer = new THREE.WebGPURenderer({ antialias: false }); // manchas não precisam
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
await renderer.init();

const manchas = await new SPLATLoader().loadAsync("/flor.splat");
cena.add(new GaussianSplat(manchas));

const controles = new OrbitControls(camera, renderer.domElement);
renderer.setAnimationLoop(() => {
  controles.update();
  renderer.render(cena, camera);
});
```

Aparece uma flor rosada de miolo amarelo, com jeito de pincel molhado.

## Os formatos

| Arquivo | Carregador | Observação |
| --- | --- | --- |
| `.ply` | `GaussianSplatPLYLoader` | O original dos programas de treino, enorme |
| `.splat` | `SPLATLoader` | Menor, sem os reflexos que mudam com o ângulo |
| `.ksplat`, `.spz` | `KSPLATLoader`, `SPZLoader` | Comprimidos, melhores para a web |

Cuidado com o `.ply`: é a mesma extensão das [nuvens de pontos](/conceitos/nuvens-de-pontos), com outro conteúdo. O `PLYLoader` comum abre e mostra só pontinhos.

## Por que pesa

As manchas são **transparentes**, e transparência exige ordem: as de trás primeiro. A cada giro da câmera, milhões precisam ser ordenadas de novo. E muitas cobrem o mesmo pixel, que é pintado dezenas de vezes.

Para celular, fique abaixo de meio milhão de manchas e limite a densidade de pixels.

## Bom e ruim

| Combina | Não combina |
| --- | --- |
| Lugares reais, passeios, memória de um ambiente | Produto que troca de cor |
| Plantas, cabelo, tecido, reflexo | Peças que se abrem e se mexem |
| Fundo realista para objetos comuns | Luz que muda com a hora |

A luz do dia da filmagem está **gravada** nas manchas. Um objeto 3D posto ali não projeta sombra nelas, e uma lâmpada nova não ilumina o chão.

> [!nao] Tela sem nada com o `WebGLRenderer`
>
> Esta classe não funciona com ele. Para um projeto que não pode trocar de renderizador, há bibliotecas da comunidade feitas para WebGL, como a Spark.

> [!atencao] A captura decide tudo
>
> Ande devagar, dê três voltas em alturas diferentes, com luz de dia nublado e sem ninguém passando. Vidro, espelho e parede branca lisa enganam o programa. Nenhum ajuste depois conserta um vídeo tremido.
