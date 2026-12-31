> [!definicao]
>
> O canvas é uma imagem, e o navegador sabe salvá-lo com **`toBlob`**. O detalhe é o **momento**: depois de mostrar o quadro na tela, o WebGL pode apagar a memória dele. A foto precisa ser tirada **logo depois** do desenho, na mesma função.

> [!analogia] A cabine de fotos
>
> Você senta, a luz acende e a máquina dispara. Naquele instante. Se o disparo atrasasse dois segundos, a foto sairia da **cadeira vazia**. A máquina não procura você: fotografa o que está ali na hora. O programa também precisa segurar a pose até o clique.

```animacao
cabine-de-fotos-threejs
```

## O botão de baixar

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 160, 24), new THREE.MeshStandardMaterial({ color: "gold", roughness: 0.3, metalness: 0.3 }));
cena.add(no);
aCadaQuadro((segundos) => { no.rotation.y = segundos * 0.4; });

export async function fotografar(largura, altura) {
  const antes = renderer.getSize(new THREE.Vector2());
  const razao = renderer.getPixelRatio(), aspecto = camera.aspect;

  renderer.setPixelRatio(1);
  renderer.setSize(largura, altura, false); // false: não mexe no tamanho em tela
  camera.aspect = largura / altura;
  camera.updateProjectionMatrix();
  renderer.render(cena, camera); // a pose
  const foto = new Promise((pronto) => renderer.domElement.toBlob(pronto, "image/png")); // o clique, já

  renderer.setPixelRatio(razao); // tudo como estava
  renderer.setSize(antes.x, antes.y, false);
  camera.aspect = aspecto;
  camera.updateProjectionMatrix();
  return foto;
}

const botao = document.createElement("button");
botao.textContent = "Baixar foto";
botao.style.cssText = "position:fixed; left:16px; bottom:16px; padding:10px 16px; font-size:16px";
botao.onclick = async () => {
  const arquivo = await fotografar(1920, 1080);
  const medida = await createImageBitmap(arquivo);
  console.log(`${arquivo.type}, ${medida.width} × ${medida.height}, ${Math.round(arquivo.size / 1000)} kB`);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = "cena.png";
  link.click();
  URL.revokeObjectURL(link.href);
};
document.body.append(botao);
```

Com a janela em 640 × 400, um clique no botão escreve no console:

```text console
image/png, 1920 × 1080, 364 kB
baixou: cena.png
```

A foto saiu em **Full HD**, bem maior que a janela, e a cena na tela nem piscou. As duas últimas linhas da função devolvem tudo antes que o navegador mostre o próximo quadro.

## A prova da foto preta

```js preta.js
import * as THREE from "three";

const renderer = new THREE.WebGLRenderer();
renderer.setSize(64, 64);
document.body.append(renderer.domElement);
const cena = new THREE.Scene();
cena.background = new THREE.Color("white");
const camera = new THREE.PerspectiveCamera();

async function claridade() {
  const imagem = await createImageBitmap(await (await fetch(renderer.domElement.toDataURL())).blob());
  const quadro = new OffscreenCanvas(64, 64).getContext("2d");
  quadro.drawImage(imagem, 0, 0);
  return quadro.getImageData(32, 32, 1, 1).data[0];
}
renderer.render(cena, camera);
console.log("na mesma hora:", await claridade());

renderer.render(cena, camera);
await new Promise((pronto) => setTimeout(pronto, 300));
console.log("um pouco depois:", await claridade());
```

O console mostra a claridade do ponto do meio, de 0 a 255:

```text console
na mesma hora: 255
um pouco depois: 0
```

Mesma cena branca, dois resultados. A opção `preserveDrawingBuffer: true` guarda o quadro para sempre e resolve também, mas deixa **todos** os quadros mais lentos. Desenhar de novo, só na hora da foto, sai melhor.

## Escolher o formato

| Quero | Peça |
| --- | --- |
| Qualidade total, ou fundo transparente | `toBlob(f, "image/png")` |
| Arquivo pequeno, para a internet | `toBlob(f, "image/webp", 0.85)` |
| E-mail e sistemas antigos | `toBlob(f, "image/jpeg", 0.9)` |
| Um texto, para pôr em um `src` | `toDataURL()`: um terço maior |

Para fundo transparente, crie o renderizador com `alpha: true` e deixe `cena.background` vazio.

## Com efeitos, e com WebGPU

- **EffectComposer:** troque `renderer.render` por `compositor.render()`, e lembre do `compositor.setSize` na ida e na volta.
- **WebGPURenderer:** a regra é a mesma. Desenhe e chame `toBlob` em seguida, sem `await` no meio.

## Cartaz gigante

Há um teto: `renderer.capabilities.maxTextureSize`, em geral 8.192 ou 16.384 pixels. Para passar dele, fotografe em **pedaços**. O método `camera.setViewOffset(total, total, x, y, l, a)` desenha só um retângulo da imagem inteira, e depois você cola tudo em um canvas 2D.

> [!nao] "Tainted canvases may not be exported"
>
> Uma textura veio de outro site sem autorização. O navegador deixa **mostrar**, mas não deixa copiar. O servidor da imagem precisa enviar o cabeçalho de CORS, ou a imagem precisa morar no seu site.

> [!atencao] Esconda o andaime
>
> Grades, eixos e painéis entram na foto. Ponha todos em uma camada só deles, com `layers.set(1)`, e desligue-a na câmera antes do clique. É mais seguro que lembrar de cada um.
