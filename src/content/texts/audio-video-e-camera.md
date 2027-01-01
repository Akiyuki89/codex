> [!definicao]
>
> As etiquetas **`<audio>`** e **`<video>`** têm métodos para tocar, pausar e avançar. **`getUserMedia`** pede a câmera e o microfone e devolve um fluxo ao vivo, um **MediaStream**.

> [!analogia] O rádio e a visita com filmadora
>
> Ligar um rádio alto na casa dos outros sem pedir é falta de educação: o navegador **não deixa**. E quem vem filmar **toca a campainha**, explica o motivo e, ao terminar, **desliga a câmera na sua frente**.

```animacao
visita-com-filmadora-js
```

## Tocar

```js
botao.addEventListener('click', async () => {
  try {
    await video.play()
  } catch (erro) {
    if (erro.name === 'NotAllowedError') mostrarBotaoDeTocar()
  }
})
```

Sem um clique antes, `play()` com som é **recusado**. Sem som (`muted`), costuma ser aceito, e por isso os vídeos de fundo são mudos.

| Propriedade | Para quê |
| --- | --- |
| `currentTime` | Segundo atual; dá para escrever |
| `duration`, `paused`, `ended` | Situação |
| `volume`, `muted`, `playbackRate` | Som e velocidade |
| Eventos `timeupdate`, `ended`, `waiting` | Barra de progresso, próximo vídeo, carregando |

## Câmera

```html camera.html
<video id="v" autoplay muted playsinline></video>
<script type="module">
  try {
    const fluxo = await navigator.mediaDevices.getUserMedia({ video: { width: 640 }, audio: true })
    v.srcObject = fluxo
    await new Promise((ok) => (v.onloadeddata = ok))

    console.log(fluxo.getTracks().map((t) => `${t.kind}: ${t.readyState}`).join(' | '))
    console.log('imagem de', v.videoWidth, 'x', v.videoHeight)

    fluxo.getTracks().forEach((t) => t.stop())
    console.log(fluxo.getTracks().map((t) => `${t.kind}: ${t.readyState}`).join(' | '))
  } catch (erro) {
    console.log('não deu:', erro.name)
  }
</script>
```

Com uma câmera de mentira, que o próprio navegador oferece para testes:

```text saída
audio: live | video: live
imagem de 640 x 480
audio: ended | video: ended
```

O `stop()` em **cada trilha** apaga a luz da câmera. Só tirar o vídeo da tela não a desliga.

Sem câmera ou sem permissão:

```text saída
não deu: NotFoundError
```

| Erro | Quer dizer |
| --- | --- |
| `NotAllowedError` | A pessoa ou o sistema negou |
| `NotFoundError` | Não há câmera ou microfone |
| `NotReadableError` | Outro programa está usando |

## Tirar uma foto e gravar

Uma foto é pintar o vídeo em um canvas: `ctx.drawImage(video, 0, 0)` e depois `canvas.toBlob(...)`. Para gravar, `new MediaRecorder(fluxo)` entrega pedaços no evento `dataavailable`.

> [!atencao] Câmera pede https
>
> Em `http://` comum, `navigator.mediaDevices` é `undefined`, e o erro parece outro. No seu computador, `localhost` é aceito. Ao testar no celular pelo número da rede, não funciona.
