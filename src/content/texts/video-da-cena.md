> [!definicao]
>
> Há dois jeitos de gravar. **Ao vivo**: o `MediaRecorder` filma o que passa no canvas, em tempo real. **Quadro a quadro**: o programa desenha o instante 0,000, depois o 0,033, e assim por diante, salvando cada um. Demora, e sai perfeito.

> [!analogia] A filmagem do casamento
>
> O cinegrafista ao vivo pega tudo de primeira. Se alguém passa na frente, ficou. Já o desenho animado é feito **parado**: uma pose, uma foto, a próxima pose. Uma hora de trabalho para um minuto de filme. Um registra o que houve, e o outro escolhe cada instante.

```animacao
filmagem-do-casamento-threejs
```

## Gravar ao vivo

```js cena.js
import * as THREE from "three";
import { cena, renderer, aCadaQuadro } from "./palco.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 160, 24), new THREE.MeshStandardMaterial({ color: "mediumseagreen" }));
cena.add(no);
aCadaQuadro((segundos) => { no.rotation.y = segundos * 1.5; });

const formatos = ["video/mp4;codecs=avc1.42E01F", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
const formato = formatos.find((f) => MediaRecorder.isTypeSupported(f));

function gravar(segundos) {
  const filme = renderer.domElement.captureStream(30); // até 30 quadros por segundo
  const gravador = new MediaRecorder(filme, { mimeType: formato, videoBitsPerSecond: 8_000_000 });
  const pedacos = [];
  gravador.ondataavailable = (evento) => pedacos.push(evento.data);
  return new Promise((pronto) => {
    gravador.onstop = () => pronto(new Blob(pedacos, { type: formato }));
    gravador.start();
    setTimeout(() => gravador.stop(), segundos * 1000);
  });
}

const botao = document.createElement("button");
botao.textContent = "Gravar 2 segundos";
botao.style.cssText = "position:fixed; left:16px; bottom:16px; padding:10px 16px; font-size:16px";
botao.onclick = async () => {
  botao.disabled = true;
  const video = await gravar(2);
  console.log("formato:", formato, "| tem conteúdo:", video.size > 1000);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(video);
  link.download = formato.includes("mp4") ? "cena.mp4" : "cena.webm";
  link.click();
  botao.disabled = false;
};
document.body.append(botao);
```

Depois de um clique, o console mostra o formato que este navegador aceitou:

```text console
formato: video/mp4;codecs=avc1.42E01F | tem conteúdo: true
baixou: cena.mp4
```

A lista `formatos` vai do mais aceito para o menos. O Safari e o Chrome recente gravam MP4, e outros ficam com WebM. Perguntar com `isTypeSupported` evita um erro na frente do visitante.

## O que ele não faz

O gravador filma o **relógio**. Se um quadro demorou o triplo, o vídeo engasga ali para sempre. E o tamanho é o do canvas na tela, naquela hora.

| | Ao vivo | Quadro a quadro |
| --- | --- | --- |
| Tempo para um vídeo de 10 s | 10 s | O que precisar |
| Engasgos | Entram no vídeo | Não existem |
| Tamanho 4K em máquina modesta | Impraticável | Só demora mais |
| Som | Junto, se quiser | Colado depois |
| Serve para | Partilhar uma jogada | Anúncio, portfólio |

## Quadro a quadro

O segredo é a cena obedecer a um tempo que **você** dá, e não ao relógio:

```js quadros.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const bola = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), new THREE.MeshStandardMaterial({ color: "tomato" }));
cena.add(bola);
const posar = (segundos) => { bola.position.y = Math.abs(Math.sin(segundos * Math.PI)) * 1.5 - 0.5; };

const porSegundo = 30, duracao = 0.2;
renderer.setAnimationLoop(null); // o relógio sai de cena
for (let quadro = 0; quadro < porSegundo * duracao; quadro++) {
  const instante = quadro / porSegundo;
  posar(instante);
  renderer.render(cena, camera);
  const foto = await new Promise((pronto) => renderer.domElement.toBlob(pronto, "image/png"));
  const nome = `quadro-${String(quadro).padStart(4, "0")}.png`;
  console.log(nome, "| instante", instante.toFixed(3), "| altura", bola.position.y.toFixed(3), "|", foto.type);
}
```

No console, os instantes são exatos, demore o quanto demorar:

```text console
quadro-0000.png | instante 0.000 | altura -0.500 | image/png
quadro-0001.png | instante 0.033 | altura -0.343 | image/png
quadro-0002.png | instante 0.067 | altura -0.188 | image/png
quadro-0003.png | instante 0.100 | altura -0.036 | image/png
quadro-0004.png | instante 0.133 | altura 0.110 | image/png
quadro-0005.png | instante 0.167 | altura 0.250 | image/png
```

Com as fotos numeradas em uma pasta, o programa **FFmpeg** monta o vídeo no computador:

```bash no terminal
ffmpeg -framerate 30 -i quadro-%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 cena.mp4
```

O `yuv420p` faz o arquivo abrir em qualquer aparelho, e o `crf` é a qualidade: quanto **menor**, melhor e maior. Para fazer tudo dentro do navegador, existe a **WebCodecs**, uma interface mais nova que recebe os quadros um a um; bibliotecas como a `mediabunny` cuidam do arquivo final.

## Com som

O som da cena sai do Web Audio, e não do canvas. Crie uma saída de gravação e junte as duas trilhas:

```js trecho
import * as THREE from "three";

const ouvinte = new THREE.AudioListener();
const saida = ouvinte.context.createMediaStreamDestination();
ouvinte.gain.connect(saida); // uma cópia do som vai para a gravação
const filme = renderer.domElement.captureStream(30);
filme.addTrack(saida.stream.getAudioTracks()[0]);
```

> [!nao] O vídeo tem a duração certa e uma imagem parada
>
> A aba ficou em **segundo plano**. O navegador pausa o desenho das abas escondidas, e o gravador filma o mesmo quadro. Avise a pessoa para não trocar de aba, ou use o modo quadro a quadro.

> [!atencao] Grave a volta inteira
>
> Um vídeo de vitrine que recomeça sem emenda parece infinito. Faça o objeto girar exatamente `2 * Math.PI` na duração escolhida, e deixe de fora o último quadro, que é igual ao primeiro.
