> [!definicao]
>
> **`VideoTexture`** usa um elemento `<video>` como imagem. O navegador toca o vídeo, e a cada quadro novo a textura é trocada na placa.

> [!analogia] A televisão da vitrine
>
> A loja deixa uma TV ligada. A caixa da TV não muda; só a tela mostra coisas novas. O som fica **desligado**, para não incomodar quem passa. Se alguém entra e pede, o vendedor aumenta.

```animacao
televisao-da-vitrine-threejs
```

## Uma TV na cena

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const video = document.createElement("video");
video.src = "/bola.webm";
video.loop = true;
video.muted = true;       // sem som, pode começar sozinho
video.playsInline = true; // no iPhone, não abre em tela cheia
await video.play();

const imagem = new THREE.VideoTexture(video);
imagem.colorSpace = THREE.SRGBColorSpace;

const tv = new THREE.Group();
const caixa = new THREE.Mesh(
  new THREE.BoxGeometry(3.4, 2, 0.2),
  new THREE.MeshStandardMaterial({ color: "#222" }),
);
const tela = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 1.8), // 16 por 9, como o vídeo
  new THREE.MeshBasicMaterial({ map: imagem, toneMapped: false }),
);
tela.position.z = 0.11;
tv.add(caixa, tela);
cena.add(tv);

console.log("vídeo:", video.videoWidth, "x", video.videoHeight, "| tocando:", !video.paused);
```

O console mostra:

```text saída
vídeo: 320 x 180 | tocando: true
```

Aparece uma TV com uma bola branca girando em um fundo que muda de cor. O `MeshBasicMaterial` faz a tela brilhar por conta própria, sem depender das luzes da cena.

Para o seu arquivo, use **MP4 com H.264**, que toca em todo lugar. O WebM é menor, e quase todos os navegadores atuais o aceitam.

## Por que o vídeo não começa

Os navegadores proíbem som sem que a pessoa tenha tocado na página. Se o vídeo tem áudio, o `play()` é recusado:

```js recusado.js
import * as THREE from "three";
import { cena } from "./palco.js";

const video = document.createElement("video");
video.src = "/bola.webm";
video.playsInline = true;

const botao = document.createElement("button");
botao.textContent = "Tocar com som";
botao.style.cssText = "position:fixed;left:16px;top:16px;padding:10px 16px";
botao.addEventListener("click", async () => {
  await video.play(); // dentro do clique, é permitido
  botao.remove();
});
document.body.append(botao);

cena.add(new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 1.8),
  new THREE.MeshBasicMaterial({ map: new THREE.VideoTexture(video) }),
));
```

A tela fica preta até o clique. O botão resolve a regra e ainda deixa a escolha com a pessoa.

| Quero | Receita |
| --- | --- |
| Fundo animado | `muted`, `loop`, `playsInline` e `play()` |
| Vídeo com som | Um botão |
| Liberar o som depois | Comece mudo e faça `video.muted = false` em um clique |

## A webcam

```js trecho
const camera = await navigator.mediaDevices.getUserMedia({ video: true });
video.srcObject = camera;
await video.play();
```

O navegador pede licença, e isso só funciona em `https` ou em `localhost`. Ao terminar, desligue a câmera: `camera.getTracks().forEach((faixa) => faixa.stop())`. A luzinha acesa sem motivo assusta, com razão.

## Quanto pesa

Cada quadro do vídeo é enviado à placa. Um vídeo em 720p numa TV pequena é desperdício; 480p basta. Dois ou três vídeos ao mesmo tempo já pesam em celular.

O vídeo continua tocando com a peça fora da tela. Pause-o:

```js trecho
document.addEventListener("visibilitychange", () => {
  document.hidden ? video.pause() : video.play();
});
```

> [!nao] A imagem não aparece com um vídeo de outro site
>
> O navegador bloqueia por segurança. O outro site precisa autorizar, e você precisa de `video.crossOrigin = "anonymous"` **antes** do `src`. O mais seguro é hospedar o arquivo junto do projeto.

> [!atencao] Movimento incomoda algumas pessoas
>
> Um vídeo em repetição perto de um texto atrapalha a leitura. Ofereça um botão de pausa, e comece parado para quem pediu menos movimento no sistema.
