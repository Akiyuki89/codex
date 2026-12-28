> [!definicao]
>
> **Enviar** (_upload_) é mandar um arquivo do aparelho ao servidor. **Baixar** (_download_) é o contrário. A diferença para um pedido comum é o tamanho: leva minutos, passa aos pedaços e quase sempre é **interrompida**.

> [!analogia] Encher a caixa-d'água
>
> A água vem pela **mangueira**, um pouco por vez. Ninguém a carrega toda em um copo. Uma **marca** do lado de fora mostra quanto já encheu. Se faltar água na rua com a caixa pela metade, a metade continua lá, e depois é só **completar**. E ninguém liga a caixa às torneiras antes de cheia e limpa.

```animacao
caixa-dagua-enchendo-fl
```

## Enviar a foto da capa

```dart enviar.dart
import 'package:dio/dio.dart';

Future<void> enviarCapa(
  Dio dio, {
  required int livro,
  required String caminho,
  void Function(double fracao)? aoAndar,
  CancelToken? cancelar,
}) async {
  final corpo = FormData.fromMap({
    'livro': livro,
    'capa': await MultipartFile.fromFile(
      caminho,
      filename: 'capa-$livro.jpg',
      contentType: DioMediaType('image', 'jpeg'),
    ),
  });
  await dio.post<void>(
    '/capas',
    data: corpo,
    cancelToken: cancelar,
    options: Options(sendTimeout: const Duration(minutes: 5)),
    onSendProgress: (enviados, total) => aoAndar?.call(enviados / total),
  );
}
```

- **`FormData`** é o formulário com arquivo da web, o _multipart_: campos e arquivos no mesmo corpo.
- **`fromFile`** lê do disco **enquanto envia**. O irmão `fromBytes` exige o arquivo inteiro na memória.
- **`CancelToken`** é o botão “cancelar”: `cancelar.cancel()` interrompe na hora.

Fotos de celular passam fácil de 5 MB. Reduza **antes** de mandar: o [`image_picker`](/conceitos/camera-e-galeria-no-flutter) aceita `maxWidth` e `imageQuality`. Ninguém vê capa com 4.000 pontos de largura.

## Baixar sem recomeçar do zero

O servidor informa, junto com o endereço, o **tamanho** e a **soma de verificação** do arquivo (_hash_), uma espécie de impressão digital do conteúdo:

```dart baixar.dart
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';

class ArquivoRemoto {
  const ArquivoRemoto(this.endereco, {required this.bytes, required this.soma});

  final String endereco;
  final int bytes;
  final String soma;
}

Future<File> baixar(
  Dio dio,
  ArquivoRemoto remoto,
  String destino, {
  void Function(double fracao)? aoAndar,
  CancelToken? cancelar,
}) async {
  final parcial = File('$destino.parcial');
  var tem = await parcial.exists() ? await parcial.length() : 0;
  if (tem > remoto.bytes) tem = 0;

  if (tem < remoto.bytes) {
    await dio.download(
      remoto.endereco,
      parcial.path,
      cancelToken: cancelar,
      deleteOnError: false,
      fileAccessMode: tem > 0 ? FileAccessMode.append : FileAccessMode.write,
      options: Options(
        headers: {if (tem > 0) 'Range': 'bytes=$tem-'},
        validateStatus: (numero) => numero == (tem > 0 ? 206 : 200),
      ),
      onReceiveProgress: (agora, _) => aoAndar?.call((tem + agora) / remoto.bytes),
    );
  }

  final soma = await sha256.bind(parcial.openRead()).first;
  if ('$soma' != remoto.soma) {
    await parcial.delete();
    throw const FormatException('O arquivo chegou diferente do original');
  }
  return parcial.rename(destino);
}
```

Leia como a caixa-d'água:

1. **Já tem alguma água?** O arquivo `.parcial` da vez passada diz quanto.
2. **Peça só o resto.** `Range: bytes=409600-` quer dizer “do byte 409.600 em diante”. O servidor que entende responde **206**. O que não entende responde 200 e manda **tudo**; colar isso no fim do pedaço estragaria o arquivo, e por isso o `validateStatus` recusa.
3. **`deleteOnError: false`**: por padrão, o Dio apaga o pedaço quando algo falha.
4. **Confira a soma** antes de ligar às torneiras. Só então ele ganha o nome definitivo. Quem procura `livro.epub` ou acha inteiro, ou não acha.

Um arquivo de 1 MB, cancelado no meio e retomado:

```text
Primeira vez:  cancel no meio, livro.epub existe: não
Pedaço salvo:  sim
Segunda vez:   progresso começou do meio e terminou em 100%
Pedidos:       arquivo inteiro, depois só o que faltava
Arquivo final: 1048576 bytes, soma conferida
Soma errada:   O arquivo chegou diferente do original. Sobrou algo: não
Envio:         100%, servidor recebeu multipart/form-data, com o arquivo
```

## Mostrar o andamento

`onReceiveProgress` é chamado muitas vezes por segundo. Não chame `setState` da tela inteira. Ponha a fração em um [`ValueNotifier`](/conceitos/setstate-e-valuenotifier-no-flutter) e escute só na barra:

```dart barra.dart
import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

class Barra extends StatelessWidget {
  const Barra({super.key, required this.andamento});

  final ValueListenable<double?> andamento;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: andamento,
    builder: (_, fracao, _) => LinearProgressIndicator(value: fracao),
  );
}
```

Com `null`, a barra corre sem fim. Use quando o servidor não disser o tamanho: nesse caso, o `total` do Dio vem `-1`, e uma conta distraída mostraria uma porcentagem negativa.

## Quando a pessoa sai do aplicativo

Tudo acima roda dentro do seu programa. A pessoa troca de aplicativo, o sistema o congela, e a transferência para. Para terminar, é preciso entregar o serviço **ao sistema**. O pacote **`background_downloader`** faz isso nos dois celulares, com a mesma chamada:

```dart fundo.dart
import 'dart:io';

import 'package:background_downloader/background_downloader.dart';

Future<File> baixarComOSistema(String endereco) async {
  final tarefa = DownloadTask(
    url: endereco,
    filename: 'livro.epub',
    transferHints: {TransferHint.userInitiated, TransferHint.largeFile},
  );
  final transferencia = await FileDownloader().transfers.start(tarefa);
  return transferencia.file;
}
```

Por trás, ele usa o serviço de transferências do iPhone e o agendador do Android. No Android, uma tarefa comum em segundo plano tem cerca de nove minutos, e a opção `largeFile` permite continuar em outra rodada. Isto foi conferido pela documentação do pacote, porque só um aparelho de verdade mostra o comportamento.

| Situação | Use |
| --- | --- |
| Foto de poucos segundos, com a tela aberta | Dio |
| Arquivo de minutos, que não pode parar | `background_downloader` |
| Vídeo para **assistir** | Nenhum: [toque aos pedaços](/conceitos/audio-e-video-no-flutter) |

> [!sim] Pergunte antes de gastar o plano
>
> Acima de algumas dezenas de megabytes, ofereça “só no Wi-Fi”. E mostre o tamanho no botão: “Baixar (48 MB)”.

> [!nao] Ler o arquivo inteiro com readAsBytes
>
> Um vídeo de 800 MB pede 800 MB de memória, e o sistema fecha o aplicativo. Todo caminho aqui passa os dados aos pedaços.

> [!atencao] Envio grande também se retoma
>
> Um vídeo de 500 MB que cai em 90% e recomeça é cruel. Se o servidor for seu, aceite o envio **em partes**: cada pedaço com o seu número, e uma chamada final que junta tudo. Serviços de armazenamento já oferecem isso com o nome de _multipart_ ou _resumable upload_.
