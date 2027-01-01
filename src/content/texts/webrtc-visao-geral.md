> [!definicao]
>
> **WebRTC** liga **dois navegadores diretamente**. Depois de conectados, voz, vídeo e dados vão de um para o outro, com pouco atraso e sempre cifrados.

> [!analogia] O amigo em comum
>
> O Léo e a Ana querem se telefonar, e um não tem o número do outro. Um **amigo em comum** passa os números. Feita a ligação, o amigo **sai da conversa**. Ele só serviu para apresentar. Esse papel se chama **sinalização**.

```animacao
amigo-em-comum-js
```

## Como acontece

**Da apresentação à conversa**

```fluxo
Oferta | A descreve o que consegue enviar e receber
Entrega | O seu servidor leva a oferta até B
Resposta | B devolve a descrição dele
Caminhos | Os dois trocam os endereços possíveis
Direto | A conversa passa a ir de um ao outro
```

O WebRTC **não diz** como levar a oferta. Costuma-se usar WebSocket.

## Os dois lados em uma página só

Para ver o mecanismo, as duas pontas ficam na mesma página, e as variáveis fazem o papel do amigo:

```html conversa.html
<script type="module">
  const ana = new RTCPeerConnection()
  const leo = new RTCPeerConnection()

  ana.onicecandidate = (e) => e.candidate && leo.addIceCandidate(e.candidate)
  leo.onicecandidate = (e) => e.candidate && ana.addIceCandidate(e.candidate)

  leo.ondatachannel = ({ channel }) => {
    channel.onmessage = (e) => {
      console.log('Léo recebeu:', e.data)
      channel.send('quero de coco')
    }
  }

  const canal = ana.createDataChannel('conversa')
  canal.onopen = () => canal.send('qual sabor?')
  canal.onmessage = (e) => console.log('Ana recebeu:', e.data)

  await ana.setLocalDescription(await ana.createOffer())
  await leo.setRemoteDescription(ana.localDescription)
  await leo.setLocalDescription(await leo.createAnswer())
  await ana.setRemoteDescription(leo.localDescription)
  console.log('apresentados')
</script>
```

```text saída
apresentados
Léo recebeu: qual sabor?
Ana recebeu: quero de coco
```

Para vídeo, em vez do canal de dados: `fluxo.getTracks().forEach((t) => ana.addTrack(t, fluxo))` de um lado, e `ontrack` do outro.

## Por que às vezes não conecta

Quase todo aparelho fica atrás de um roteador e não sabe o próprio endereço público.

| Peça | Papel | Custo |
| --- | --- | --- |
| Servidor **STUN** | Diz "você aparece na internet com este endereço" | Quase nada |
| Servidor **TURN** | Repassa tudo quando o caminho direto é impossível | Alto: o vídeo passa por ele |

Redes de empresa costumam exigir TURN. Sem ele, a chamada funciona na sua casa e falha no escritório do cliente.

## Um para um, ou muitos

Com cinco pessoas ligadas direto, cada uma **envia o seu vídeo quatro vezes**. A partir de umas quatro, usa-se um servidor de mídia (SFU), que recebe uma vez e distribui. LiveKit, mediasoup e Jitsi fazem isso.

> [!atencao] Não comece por aqui
>
> Para conversa de texto, notificações ou um painel ao vivo, WebSocket resolve com muito menos peças. WebRTC compensa quando o **atraso** importa: voz, vídeo, jogos.
