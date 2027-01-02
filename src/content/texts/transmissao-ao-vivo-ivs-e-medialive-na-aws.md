> [!definicao]
>
> Transmitir **ao vivo** é converter e entregar o vídeo enquanto ele acontece. A AWS tem dois caminhos. O **Amazon IVS** (*Interactive Video Service*) é pronto: uma chave de transmissão de um lado, um tocador do outro. O **AWS Elemental MediaLive** é o estúdio desmontado, em que você liga cada peça.

> [!analogia] O videokê e a emissora
>
> No **videokê** do bar, você pega o microfone e canta. Alguém já cuidou do som, da tela e do cabo. Uma **emissora** tem mesa de corte, gerador e dois de cada equipamento, porque sair do ar no meio do jogo custa caro. Ninguém monta emissora para cantar no aniversário.

```animacao
videoke-e-emissora-aws
```

## De onde vem o atraso

Você grita "gol", e o vizinho grita dez segundos antes. Esse atraso se chama **latência**. No vídeo em pedaços, ele tem três partes: fazer o pedaço, levar até você e a fila que o tocador guarda para não travar.

```py atraso.py
def atraso(nome, pedaco, guardados, resto):
    total = pedaco + pedaco * guardados + resto
    print(f"{nome:34} {total:>5.1f} s")

atraso("pedaços de 10 s, 3 na fila", 10, 3, 2)
atraso("pedaços de 6 s, 3 na fila", 6, 3, 2)
atraso("pedaços de 2 s, 3 na fila", 2, 3, 2)
atraso("pedaços de 1 s, 2 na fila", 1, 2, 1)
```

```text conta aproximada, com a rede em 1 ou 2 segundos
pedaços de 10 s, 3 na fila          42.0 s
pedaços de 6 s, 3 na fila           26.0 s
pedaços de 2 s, 3 na fila           10.0 s
pedaços de 1 s, 2 na fila            4.0 s
```

Pedaço menor atrasa menos e trava mais, porque a fila é curta. Para conversar de verdade, é preciso abandonar os pedaços e usar outra técnica, o **WebRTC**, a mesma das chamadas de vídeo.

| O que você precisa | Atraso que serve | Caminho |
|---|---|---|
| Aula, missa, evento | até 30 s | MediaLive, ou IVS |
| Live de vendas com chat | menos de 5 s | IVS, canal de baixa latência |
| Várias pessoas no palco, leilão | menos de 0,3 s | IVS em tempo real (*stages*) |

## IVS: o caminho curto

**A live de sexta da Jandira**

```fluxo
Criar um canal | a AWS devolve um endereço e uma chave
Pôr os dois no aplicativo de transmissão | OBS, ou a biblioteca no celular
Começar a falar | a AWS gera os degraus de qualidade sozinha
Abrir o tocador no site | com o endereço de reprodução
Mandar "cesta a 30 reais" junto do vídeo | metadado na hora certa
```

O último passo é o que o torna bom para vendas: o botão de comprar aparece **no instante** em que o produto é mostrado, e não cinco segundos depois. Há também um chat pronto.

```bash exemplo para a sua conta
aws ivs create-channel --region us-east-1 --name quitanda-live \
  --latency-mode LOW --type STANDARD
```

Repare no `--region`. O IVS **não é oferecido em São Paulo** em janeiro de 2027: o canal é criado em uma de sete regiões. A documentação separa o controle, que é regional, da entrega, que é global. Dá para transmitir e assistir do Brasil normalmente.

A **chave de transmissão** é uma senha. Quem a tiver entra no ar no seu lugar. Não a mostre na tela durante a live.

## MediaLive: o estúdio

**Uma live com duas de cada peça**

```fluxo
Câmera e mesa de corte | o codificador do evento
MediaConnect, ou uma entrada direta | leva o sinal até a AWS
MediaLive | gera os degraus, em dois lugares ao mesmo tempo
MediaPackage | empacota para cada tipo de aparelho e guarda as últimas horas
CloudFront | entrega
```

Aqui você escolhe codec, legenda, marcação de comercial e proteção contra cópia. No canal **STANDARD**, duas linhas idênticas rodam em zonas diferentes. Se uma morre, a outra segue. O canal **SINGLE_PIPELINE** tem uma linha só e custa menos.

O MediaLive e o MediaPackage existem em São Paulo. O **MediaStore**, que aparecia nesse desenho, foi encerrado em novembro de 2025; no lugar dele ficam o S3 ou o MediaPackage.

## Comparando a conta

Uma live de duas horas, com 800 pessoas assistindo do começo ao fim em HD (3 Mbps), no Brasil. Os preços vêm da lista pública da AWS, em janeiro de 2027:

```py conta.py
horas, pessoas, mbps = 2, 800, 3
assistidas = horas * pessoas

ivs = horas * 2.00 + assistidas * 0.084                       # entrada padrão; saída HD, América do Sul

gb = assistidas * 3600 * mbps / 8 / 1000
entrada, hd, sd = 0.3780, 1.1304, 0.5652                      # MediaLive, uma linha só, dois degraus
medialive = horas * (entrada + hd + sd)
# o CloudFront busca no MediaPackage uma vez e repete para todos
empacotar = horas * 3600 * (mbps + 1.2) / 8 / 1000 * (0.064 + 0.10)
entregar = gb * 0.11

print(f"IVS:        US$ {ivs:7.2f}")
print(f"MediaLive:  US$ {medialive + empacotar + entregar:7.2f}   (converter {medialive:.2f}, empacotar {empacotar:.2f}, entregar {entregar:.2f})")
print(f"MediaLive esquecido ligado por um mês: US$ {730 * (entrada + hd + sd):.2f}")
```

```text uma live
IVS:        US$  138.40
MediaLive:  US$  242.37   (converter 4.15, empacotar 0.62, entregar 237.60)
MediaLive esquecido ligado por um mês: US$ 1513.73
```

Nos dois, a entrega domina. O MediaLive converte barato, e você paga o [CloudFront](/conceitos/amazon-cloudfront) por gigabyte. O IVS cobra por **hora assistida**, com a entrega dentro. Com vídeo mais leve ou com um plano fixo do CloudFront, a ordem pode virar. Refaça a conta com os seus números.

## Qual escolher

```ramos
Quem está transmitindo?
Uma pessoa com celular ou OBS, dentro do seu aplicativo -> IVS
Várias pessoas conversando, com plateia -> IVS em tempo real
Sinal de TV, legenda, comercial, dois equipamentos -> MediaLive com MediaPackage
Uma live por mês, aberta para todos -> YouTube, e o link no site
```

## Antes do dia

- **Limites**: uma conta nova do IVS aceita 100 transmissões e 15 mil pessoas ao mesmo tempo por região. Para mais, [peça antes](/conceitos/pedir-aumento-de-limite-na-aws), com semanas de folga.
- **A internet do local**: o elo mais fraco é a subida do vídeo. Teste no lugar e no horário. Leve um chip de outra operadora.
- **Gravação**: o IVS grava no S3 se você ligar isso **antes**. Depois da live, não há o que recuperar.

> [!atencao] O canal esquecido
>
> O canal do MediaLive cobra enquanto está **rodando**, mesmo sem câmera e sem plateia. Parado, ainda há uma taxa pequena pelos recursos ociosos. Crie um agendamento que pare o canal no fim do evento e um [alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets) no dia seguinte.
