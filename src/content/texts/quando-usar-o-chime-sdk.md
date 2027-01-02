> [!definicao]
>
> O **Chime SDK** é para quem quer a chamada **dentro** do próprio aplicativo. Ele não é um programa de reunião. O **Amazon Chime**, esse sim um aplicativo de reuniões, foi encerrado em 20 de fevereiro de 2026. O SDK é outro produto e continua.

> [!analogia] Cozinha própria ou marmita
>
> A Jandira quer servir almoço. Pode **encomendar marmita**: chega pronta, todo mundo gosta, e o cardápio é o do outro. Pode **montar a cozinha**: escolhe cada prato, e cuida do fogão, da limpeza e da fiscalização. Quem serve dez almoços por semana não monta cozinha. Quem vive de almoço, monta.

```animacao
cozinha-ou-marmita-aws
```

## Comece pela pergunta

```ramos
O que você precisa de verdade?
Conversar com alguém de vez em quando -> link do Meet, Zoom ou Teams
Chamada no meio da tela do seu produto -> Chime SDK
Um apresenta e milhares assistem -> Amazon IVS
O cliente liga e um atendente responde -> Amazon Connect
Uma câmera de segurança manda imagem -> Kinesis Video Streams
```

## Bons casos

- **Consulta**: médico, nutricionista, advogado. A sala abre junto do prontuário, e só os dois entram.
- **Aula particular**, com quadro e exercício ao lado do vídeo.
- **Vistoria**: o cliente mostra a geladeira com defeito, e o técnico tira a foto na própria chamada.
- **Compra assistida**: a Jandira mostra as mangas antes de o cliente fechar a cesta.

Em todos, sair do aplicativo para abrir um link **quebra** o serviço. É o sinal a procurar.

## Maus casos

- A reunião da equipe às segundas.
- Um evento por ano.
- Um aplicativo que ainda não tem cliente. Comece com um link e veja se alguém usa o vídeo.

## A conta

Cobra-se por **pessoa conectada** e por **minuto**. Uma hora com quatro pessoas são 240 minutos, e não 60:

```py minutos.py
def minutos(chamadas, pessoas, duracao):
    return chamadas * pessoas * duracao

casos = [
    ("consultas, 20 por dia útil", 20 * 22, 2, 30),
    ("aula em grupo, 1 por dia útil", 22, 30, 60),
    ("evento único com 200 pessoas", 1, 200, 90),
]
for nome, *dados in casos:
    total = f"{minutos(*dados):,}".replace(",", ".")
    print(f"{nome:<32}{total:>7} minutos de participante por mês")
```

O resultado:

```text saída
consultas, 20 por dia útil       26.400 minutos de participante por mês
aula em grupo, 1 por dia útil    39.600 minutos de participante por mês
evento único com 200 pessoas     18.000 minutos de participante por mês
```

As 22 aulas do mês, com 30 pessoas cada, gastam mais do que as 440 consultas. Multiplique pelo valor da página de preços do Chime SDK. Uma sala em Full HD ou 4K entra na tarifa de alta definição: mais cara **por pessoa**, e com uma parcela pela sala. Gravação, transcrição e telefone são cobrados à parte.

Compare com o preço de uma assinatura pronta. E some o que a fatura não mostra: as semanas de trabalho na tela, nos testes e no suporte a "não estou te ouvindo".

## Chime SDK ou IVS

- **Chime SDK**: todo mundo fala com todo mundo. Até 250 pessoas por sala.
- **IVS em tempo real**: até 12 no palco, e a plateia passa de 25 mil.

A pergunta é quantos **falam**. Uma live de receitas com chat é IVS. Uma roda de conversa com vinte vizinhas é Chime SDK.

## Chime SDK ou Connect

O Connect já traz fila, painel do atendente, relatório e também vídeo. Se alguém vai **atender** quem chega, use o [Connect](/conceitos/amazon-connect). Se as duas pessoas já têm hora marcada, a fila não serve para nada, e o SDK é mais leve.

## Direto entre navegadores

O [WebRTC](/conceitos/webrtc-visao-geral) puro liga dois navegadores sem serviço no meio. Para dois, funciona. Aí vem a quarta pessoa:

```py malha.py
print("pessoas  direto  com servidor")
for n in (2, 4, 8):
    print(f"{n:>7}{n - 1:>8}{1:>14}")
```

O resultado:

```text saída
pessoas  direto  com servidor
      2       1             1
      4       3             1
      8       7             1
```

São os vídeos que **cada um** precisa enviar. Direto, com oito pessoas, o seu celular manda sete cópias. Com um servidor no meio, manda uma, e ele reparte. Além disso, algumas redes de empresa bloqueiam a ligação direta, e você acaba precisando de um servidor de passagem.

## Antes de decidir

**Um mês de teste**

```fluxo
Semana 1 | ofereça um link pronto dentro do aplicativo
Semana 2 | conte quantas pessoas clicam e quantas desistem
Semana 3 | pergunte o que faltou na conversa
Semana 4 | se faltou estar junto da tela, monte com o SDK
```

> [!nao] Há outros fornecedores
>
> Daily, Twilio, Agora e LiveKit vendem a mesma ideia, e o LiveKit pode rodar no seu servidor. O Chime SDK ganha quando o resto já está na AWS: permissões, registros e fatura no mesmo lugar. Compare a qualidade com gente na **sua** cidade.

> [!atencao] O nome confunde
>
> Ao pesquisar "Chime", metade dos textos fala do aplicativo que acabou, ou de uma versão antiga dos comandos. Na hora de programar, use o grupo `chime-sdk-meetings`. O antigo, chamado só `chime`, é de outra época e não recebe novidades.
