> [!definicao]
>
> O **Amazon Chime SDK** é um conjunto de peças para pôr voz, vídeo e tela compartilhada **dentro do seu aplicativo**. Você faz a tela; ele faz o transporte. Por baixo, é [WebRTC](/conceitos/webrtc-visao-geral), a técnica de chamada que já vem nos navegadores.

> [!analogia] A sala de reunião do coworking
>
> A Jandira quer conversar com um fornecedor. A **recepção** do coworking abre uma **sala** e imprime dois **crachás**, um para cada um. Cada crachá serve para uma pessoa e uma sala. Os convidados não pegam a chave na parede, e a recepção **fecha a sala** no fim, porque o relógio corre enquanto ela está aberta.

```animacao
sala-do-coworking-aws
```

## As peças

- **Meeting**: a sala. Nasce no servidor.
- **Attendee**: a pessoa, com um crachá secreto chamado `JoinToken`.
- **Biblioteca do cliente**: para navegador, React, iOS e Android.
- **Tile**: cada quadradinho de vídeo na tela.

**Como a chamada começa**

```fluxo
Navegador | "quero entrar na consulta 88"
Sua API | confere o login e se a pessoa é dessa consulta
Chime SDK | cria a sala e os crachás
Navegador | recebe sala e crachá, e liga câmera e microfone
Servidor de mídia | recebe o vídeo de cada um e reparte
```

O vídeo **não** passa pela sua API. Ela só abre a porta.

## O lado do servidor

O laboratório desta trilha não tem o Chime. Usamos o *Stubber*, o dublê da biblioteca da AWS, que confere cada campo do pedido e devolve a resposta que escrevemos:

```py sala.py
import boto3

chime = boto3.client("chime-sdk-meetings", region_name="us-east-1")

def entrar(consulta, usuario):
    if usuario not in consulta["pessoas"]:
        raise PermissionError("essa consulta não é sua")
    sala = chime.create_meeting(
        ClientRequestToken=f"consulta-{consulta['id']}",
        ExternalMeetingId=f"consulta-{consulta['id']}",
        MediaRegion="sa-east-1",
        MeetingFeatures={
            "Audio": {"EchoReduction": "AVAILABLE"},
            "Video": {"MaxResolution": "HD"},
            "Attendee": {"MaxCount": 2},
        },
    )["Meeting"]
    cracha = chime.create_attendee(MeetingId=sala["MeetingId"], ExternalUserId=usuario)["Attendee"]
    return {"Meeting": sala, "Attendee": cracha}
```

```py ensaio.py
from botocore.stub import Stubber
from botocore.exceptions import ParamValidationError
from sala import chime, entrar

SALA = "11111111-2222-3333-4444-555555555555"
consulta = {"id": "88", "pessoas": ["cliente-ana", "nutri-rosa"]}

with Stubber(chime) as duble:
    duble.add_response("create_meeting", {"Meeting": {"MeetingId": SALA, "MediaRegion": "sa-east-1"}})
    duble.add_response("create_attendee", {"Attendee": {"AttendeeId": "a1", "ExternalUserId": "cliente-ana", "JoinToken": "segredo"}})
    r = entrar(consulta, "cliente-ana")
    print("sala em", r["Meeting"]["MediaRegion"], "para", r["Attendee"]["ExternalUserId"])
    try:
        entrar(consulta, "cliente-beto")
    except PermissionError as e:
        print("recusado:", e)

try:
    chime.create_meeting(ExternalMeetingId="consulta-88", ClientRequestToken="consulta-88")
except ParamValidationError as e:
    print(e)
```

O resultado:

```text saída
sala em sa-east-1 para cliente-ana
recusado: essa consulta não é sua
Parameter validation failed:
Missing required parameter in input: "MediaRegion"
```

As duas primeiras linhas mostram o nosso código. O erro do fim é da biblioteca: faltou dizer a região da mídia.

- **`ClientRequestToken`** igual devolve a mesma sala. Os dois entram na mesma, e não cada um na sua.
- **`MediaRegion`** é onde o vídeo passa. São Paulo serve de região de **mídia**, e não de controle: o comando vai para `us-east-1`, e a conversa fica perto.
- **`MaxCount: 2`** impede um terceiro de entrar na consulta.
- **`ExternalUserId`** é um código seu. Não ponha nome nem CPF: ele aparece para os outros e em registros.

## O lado do navegador

Este trecho segue a documentação da biblioteca `amazon-chime-sdk-js`. Não foi executado, porque precisa de uma sala real:

```js
import {
  ConsoleLogger, DefaultDeviceController, DefaultMeetingSession,
  LogLevel, MeetingSessionConfiguration,
} from "amazon-chime-sdk-js";

const resposta = await fetch("/api/consultas/88/entrar", { method: "POST" });
const { Meeting, Attendee } = await resposta.json();

const registro = new ConsoleLogger("consulta", LogLevel.WARN);
const sessao = new DefaultMeetingSession(
  new MeetingSessionConfiguration(Meeting, Attendee),
  registro,
  new DefaultDeviceController(registro),
);
const av = sessao.audioVideo;

const [microfone] = await av.listAudioInputDevices();
const [camera] = await av.listVideoInputDevices();
await av.startAudioInput(microfone.deviceId);
await av.startVideoInput(camera.deviceId);

av.bindAudioElement(document.querySelector("audio"));
av.addObserver({
  videoTileDidUpdate(tile) {
    const video = document.querySelector(tile.localTile ? "#eu" : "#outro");
    av.bindVideoElement(tile.tileId, video);
  },
});
av.start();
av.startLocalVideoTile();
```

Ao sair, pare tudo. Senão a luz da câmera fica acesa, e a pessoa se assusta com razão:

```js
await av.stopVideoInput();
await av.stopAudioInput();
av.stop();
```

## Feche a sala

`av.stop()` tira **uma** pessoa. A sala só acaba com `delete_meeting`, no servidor. Sem isso, ela termina sozinha depois de 5 minutos sem ninguém conectado, ou ao completar 24 horas. Uma aba esquecida aberta segura a sala até lá.

## Os limites

- **250 pessoas** por sala, e **25 vídeos** abertos ao mesmo tempo.
- **250 salas** ao mesmo tempo na conta, e dá para pedir mais.
- **10 criações por segundo**. Mil consultas marcadas para as 9h em ponto precisam de fila ou de salas abertas antes.

## Gravar, transcrever

A gravação é feita por um *media capture pipeline*, que deixa os arquivos no S3. A transcrição ao vivo usa o Transcribe. As duas exigem aviso claro e concordância. Em consulta de saúde, decida **antes** quem pode ver, por quanto tempo e onde fica.

> [!nao] Teste com internet ruim
>
> No escritório tudo funciona. O paciente está no ônibus. Limite a rede no navegador e veja o que acontece: o vídeo pode cair, a **voz não**. Mostre uma tela de teste de microfone e câmera antes da chamada, porque metade dos problemas está ali.

> [!atencao] O crachá é uma chave
>
> Quem tem o `JoinToken` entra na sala como aquela pessoa. Não escreva a resposta inteira no log, não ponha na URL e não mande por mensagem. Entregue só pelo HTTPS, depois do login, a quem é dono dele.
