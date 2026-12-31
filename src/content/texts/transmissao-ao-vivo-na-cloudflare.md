> [!definicao]
>
> O **Stream Live** é a parte do Stream que **distribui vídeo ao vivo**. Você manda **um** sinal, do seu computador, e a Cloudflare o repete para todos que assistem. A sua internet só precisa aguentar o envio, com dez ou dez mil pessoas do outro lado.

> [!analogia] A torre da rádio
>
> O locutor fala num microfone, num estúdio pequeno. Quem leva a voz até a cidade inteira é a **torre**. Mais ouvintes não deixam o locutor mais cansado. A Cloudflare é a torre; o seu computador é o estúdio.

```animacao
torre-da-radio-cloudflare
```

## As três peças

**Do estúdio à sala**

```fluxo
A câmera entra no OBS, um programa grátis de transmissão
O OBS envia para a entrada ao vivo (live input)
O Stream corta em pedaços e cria as qualidades
Cada pessoa assiste pelo player
```

A **entrada ao vivo** nasce no painel (**Stream**, **Live inputs**) ou pela API. Ela devolve um endereço e uma chave:

```json trecho da resposta, segundo a documentação
{
  "uid": "ID_DA_ENTRADA",
  "rtmps": {
    "url": "rtmps://live.cloudflare.com:443/live/",
    "streamKey": "CHAVE_SECRETA"
  },
  "recording": { "mode": "automatic" }
}
```

No OBS, em **Configurações**, **Transmissão**, escolha "Personalizado" e cole os dois.

> [!nao] A chave é a sua voz
>
> Quem tem a **chave de transmissão** entra no ar no seu lugar. Não mostre a tela de configuração durante a live. Vazou? Gere outra chave na entrada ao vivo.

## Por que existe atraso

O vídeo ao vivo também viaja em pedaços. O pedaço só pode sair quando estiver **completo**, e o player guarda alguns antes de começar. Veja num **modelo**, com pedaços de 4 segundos e o player juntando 3:

```js atraso.mjs
function atraso({ pedaco, guarda, viagem }) {
  const pronto = pedaco;            // espera o pedaço fechar
  const reserva = pedaco * guarda;  // o player junta alguns
  return pronto + reserva + viagem;
}
for (const pedaco of [2, 4, 8]) {
  const s = atraso({ pedaco, guarda: 3, viagem: 1 });
  console.log(`pedaço de ${pedaco}s -> uns ${s}s atrás do estúdio`);
}
```

```text modelo do atraso
pedaço de 2s -> uns 9s atrás do estúdio
pedaço de 4s -> uns 17s atrás do estúdio
pedaço de 8s -> uns 33s atrás do estúdio
```

Os números reais variam; o desenho é este. Pedaço curto diminui o atraso e deixa menos reserva para uma internet que oscila.

O tamanho do pedaço vem do **quadro-chave**, a foto completa que o OBS manda de tempos em tempos. A documentação pede **intervalo fixo, entre 2 e 8 segundos**, e sugere começar com **4**. "Automático" é causa comum de player parado em "a transmissão ainda não começou".

## Quando cada segundo conta

Leilão, aula com perguntas, placar de jogo: nesses casos, dez segundos de atraso estragam tudo. O Stream também aceita **WebRTC**, com menos de um segundo de atraso, e dá para transmitir direto do navegador, sem o OBS.

| | Comum (HLS) | WebRTC |
| --- | --- | --- |
| Atraso | vários segundos | menos de um segundo |
| Gravação | sim | não, em dezembro de 2026 |
| Voltar no tempo | sim, com `dvrEnabled=true` | não |
| Bom para | show, palestra, culto | leilão, pergunta e resposta |

## Qual código usar na página

- **ID da entrada**: mostra sempre o que estiver no ar. Bom para a página fixa "ao vivo".
- **ID do vídeo**: aponta para **uma** transmissão e vira a gravação dela depois.

Página do evento de sábado? Use o ID do vídeo. Canal da rádio? Use o da entrada.

## Preço

O mesmo do vídeo comum, em dezembro de 2026: US$ 1 por mil minutos assistidos, mais o espaço das gravações. Uma live de 90 minutos com 200 pessoas até o fim soma 18.000 minutos, ou US$ 18.

## Antes de entrar no ar

1. Faça uma live de teste de cinco minutos, no mesmo lugar e na mesma rede.
2. Ligue o computador no cabo. Wi-Fi é o vilão mais comum.
3. Confira o som em AAC e o quadro-chave fixo.
4. Abra a página no celular, fora do Wi-Fi, e veja como o público vê.

> [!atencao] Um sinal só
>
> Você transmite uma vez; a rede repete. Cuide da sua internet de envio, da chave e do quadro-chave.
