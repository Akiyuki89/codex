> [!definicao]
>
> Um **render target** é uma imagem na placa de vídeo em que você pode **desenhar**. Você aponta o renderizador para ela, desenha uma cena, aponta de volta para a tela e usa a imagem como textura. É a base de espelhos, efeitos, sombras e telas dentro da cena.

> [!analogia] O guardanapo do bar
>
> A ideia surge na mesa. Você desenha no **guardanapo**, e não na parede. Pronto, dá para colar na geladeira, tirar foto, mostrar a alguém ou jogar fora. A parede ninguém riscou. Desenhar em outro lugar primeiro é o que permite **usar** o desenho.

```animacao
guardanapo-do-bar-threejs
```

## Uma televisão de verdade

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

// o programa: outra cena, outra câmera
const estudio = new THREE.Scene();
estudio.background = new THREE.Color("midnightblue");
const ator = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.24, 120, 16), new THREE.MeshNormalMaterial());
estudio.add(ator);
const filmadora = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 10);
filmadora.position.z = 3.2;

const guardanapo = new THREE.WebGLRenderTarget(512, 288, { samples: 4 });

// a sala
const caixa = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2, 0.3), new THREE.MeshStandardMaterial({ color: "#20232c" }));
const vidro = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.69), new THREE.MeshBasicMaterial({ map: guardanapo.texture }));
vidro.position.z = 0.16;
const mesa = new THREE.Mesh(new THREE.BoxGeometry(4, 0.15, 1.4), new THREE.MeshStandardMaterial({ color: "peru" }));
mesa.position.y = -1.08;
cena.add(caixa, vidro, mesa);
camera.position.set(1.4, 0.8, 4.4);

aCadaQuadro((segundos) => {
  ator.rotation.set(segundos * 0.5, segundos, 0);
  renderer.setRenderTarget(guardanapo); // agora o desenho vai para lá
  renderer.render(estudio, filmadora);
  renderer.setRenderTarget(null);       // de volta para a tela
});
```

Uma televisão sobre a mesa mostra um nó colorido que gira ao vivo. É outra cena, com outra câmera. O `palco.js` desenha a sala em seguida, com a textura já atualizada.

## As opções do alvo

| Opção | Padrão | Mude quando |
| --- | --- | --- |
| Tamanho | O que você der | Metade basta para coisas borradas |
| `samples` | 0 | 4, para bordas lisas |
| `type` | `UnsignedByteType` | `HalfFloatType`, para guardar luz acima de 1 |
| `depthBuffer` | `true` | `false`, se for só um retângulo |
| `depthTexture` | Nada | Uma `DepthTexture`, para ler a distância |
| `generateMipmaps` | `false` | `true`, se a textura aparece pequena |

Com `WebGPURenderer`, a classe se chama `RenderTarget`, e o uso é o mesmo.

## Ler os pixels de volta

A imagem mora na placa, mas dá para trazer um pedaço. Aqui, a cor média de uma cena, sem mostrar nada:

```js media.js
import * as THREE from "three";

const cena = new THREE.Scene();
cena.background = new THREE.Color("white");
const placa = new THREE.Mesh(new THREE.PlaneGeometry(1, 2), new THREE.MeshBasicMaterial({ color: "red" }));
placa.position.x = -0.5; // cobre a metade esquerda
cena.add(placa);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
camera.position.z = 1;

const renderer = new THREE.WebGLRenderer();
const alvo = new THREE.WebGLRenderTarget(8, 8);
renderer.setRenderTarget(alvo);
renderer.render(cena, camera);

const pixels = new Uint8Array(8 * 8 * 4);
await renderer.readRenderTargetPixelsAsync(alvo, 0, 0, 8, 8, pixels);
const media = [0, 1, 2].map((canal) => pixels.filter((_, i) => i % 4 === canal).reduce((a, b) => a + b) / 64);
console.log("média (vermelho, verde, azul):", media.join(", "));
```

No console:

```text console
média (vermelho, verde, azul): 255, 127.5, 127.5
```

Vermelho em tudo, e verde e azul só na metade branca. A versão `Async` não trava a página enquanto a placa responde.

## Para que mais serve

**Um desenho escondido vira o quê?**

```fluxo
Textura -> TV, câmera de segurança, espelho
Entrada de efeito -> bloom, desfoque, contorno
Memória -> pintura com o mouse, água, rastro
Dado -> clicar em milhões de objetos
```

O último é o [picking na GPU](/conceitos/picking-na-gpu): cada objeto pintado com uma cor que é o número dele.

## Quanto custa

Um desenho inteiro a mais por quadro, com todos os objetos daquela cena. Três televisões são quatro cenas por quadro. Economize no tamanho, no número de objetos e na **frequência**: uma câmera de segurança a dez quadros por segundo até parece mais real.

Terminou de usar? `guardanapo.dispose()`. A imagem não sai da memória sozinha.

> [!nao] A tela principal ficou preta, e nada aparece
>
> Faltou o `setRenderTarget(null)`. O desenho seguinte também foi para o guardanapo. Se a função pode ser chamada de qualquer lugar, guarde o alvo atual com `getRenderTarget()` e devolva **o mesmo** no fim.

> [!atencao] Desenhe uma vez só, quando puder
>
> Miniaturas de um catálogo não mudam. Desenhe cada produto em um alvo **uma vez**, e use as imagens dali em diante. Vinte modelos na página passam a custar vinte retângulos.
