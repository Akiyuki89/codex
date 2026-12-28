> [!definicao]
>
> **Permissão** é a autorização que a pessoa dá para o aplicativo usar algo que é dela: a câmera, o microfone, a localização, os avisos na tela. Quem guarda a resposta é **o sistema do celular**, não o aplicativo. Ele mostra a pergunta, anota o sim ou o não, e a pessoa pode mudar de ideia quando quiser.

> [!analogia] O vizinho que pede a escada emprestada
>
> O vizinho toca a campainha e diz: “Vou trocar uma lâmpada, me empresta a escada?”. Você entende **para quê**, e empresta. Agora imagine alguém que se muda hoje e, antes do bom-dia, pede a escada, a chave do carro e a senha da internet. Você nega tudo, e com razão. A resposta depende **da hora do pedido e do motivo**. E há um detalhe: depois de dois nãos, insistir na campainha não adianta. Só resta você, um dia, ir até ele.

```animacao
vizinho-da-escada-fl
```

## Os dois lugares

Uma permissão precisa estar **declarada** no projeto e ser **pedida** com o aplicativo aberto. A declaração é diferente em cada sistema.

No Android, ela fica no manifesto:

```xml android/app/src/main/AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application>
        <!-- o resto do arquivo não muda -->
    </application>
</manifest>
```

No iPhone, fica no `Info.plist`, e leva **uma frase escrita por você**. É ela que aparece dentro da pergunta do sistema:

```xml ios/Runner/Info.plist
<key>NSCameraUsageDescription</key>
<string>Para fotografar a capa do livro que você vai doar.</string>
```

> Sem essa frase, o iPhone **fecha o aplicativo** no momento do pedido. E frase vaga, como “precisamos da câmera”, costuma voltar da [revisão da loja](/conceitos/google-play-e-app-store-no-flutter).

## As respostas possíveis

O pacote **`permission_handler`** faz a mesma pergunta nos dois sistemas e devolve uma destas respostas:

| Resposta | O que houve |
| --- | --- |
| `granted` | Pode usar |
| `denied` | Ainda não pode: nunca foi pedida, ou foi negada |
| `permanentlyDenied` | O sistema não pergunta mais. Só nos Ajustes |
| `restricted` | Bloqueada por outra regra, como o controle dos pais (iPhone) |
| `limited` | Pode em parte: algumas fotos, por exemplo |
| `provisional` | Avisos entregues em silêncio, sem perguntar (iPhone) |

### O sistema tem memória

- No **iPhone**, a pergunta aparece **uma vez**. Depois do “Não permitir”, novos pedidos nem mostram a janela.
- No **Android 11 em diante**, a pessoa que toca em “Não permitir” **mais de uma vez** não vê a pergunta de novo.
- Também no Android 11 em diante, câmera, microfone e localização têm o botão **“Só desta vez”**. A permissão vence pouco depois de a pessoa sair, e o aplicativo precisa pedir outra vez.

Por isso não se guarda a resposta em um `bool` no banco. Pergunta-se ao sistema a cada uso.

## Um porteiro para todas

No Sebinho, quem doa um livro pode fotografar a capa. O pedido passa por uma classe só, e ela responde com as **três saídas** que a tela precisa desenhar:

```dart porteiro.dart
import 'package:permission_handler/permission_handler.dart';

enum Entrada { liberada, negadaAgora, soNosAjustes }

class Porteiro {
  const Porteiro();

  Future<Entrada> pedir(Permission permissao) async {
    // Pede sempre: se já foi dada, o sistema responde sem mostrar nada.
    final resposta = await permissao.request();
    return switch (resposta) {
      PermissionStatus.granted ||
      PermissionStatus.limited ||
      PermissionStatus.provisional => Entrada.liberada,
      PermissionStatus.denied => Entrada.negadaAgora,
      PermissionStatus.permanentlyDenied ||
      PermissionStatus.restricted => Entrada.soNosAjustes,
    };
  }

  Future<void> abrirAjustes() => openAppSettings();
}
```

O `switch` sem `default` ajuda: se o pacote ganhar uma sétima resposta, o código [para de compilar](/conceitos/enums-em-dart) até alguém decidir o que fazer com ela.

> **`status` não basta no Android.** O sistema não conta se a negação é definitiva. Por isso `Permission.camera.status` responde `denied` até para quem negou para sempre. Só o resultado de **`request()`** pode dizer `permanentlyDenied`, e nesse caso ele responde na hora, sem abrir janela.

Veja isso em um teste. Trocamos o celular por um dublê que se comporta como o Android:

```dart porteiro_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:permission_handler_platform_interface/permission_handler_platform_interface.dart';

import 'porteiro.dart';

/// Nega duas vezes e, da terceira em diante, nem mostra a pergunta.
class AndroidDeMentira extends PermissionHandlerPlatform {
  var janelas = 0;

  @override
  Future<PermissionStatus> checkPermissionStatus(Permission permission) async =>
      PermissionStatus.denied;

  @override
  Future<Map<Permission, PermissionStatus>> requestPermissions(
    List<Permission> permissions,
  ) async {
    if (janelas < 2) janelas++;
    final negouDeVez = janelas == 2;
    return {
      for (final p in permissions)
        p: negouDeVez ? PermissionStatus.permanentlyDenied : PermissionStatus.denied,
    };
  }
}

void main() {
  test('depois do segundo não, só nos ajustes', () async {
    final android = AndroidDeMentira();
    PermissionHandlerPlatform.instance = android;

    for (var vez = 1; vez <= 3; vez++) {
      final entrada = await const Porteiro().pedir(Permission.camera);
      final status = await Permission.camera.status;
      print('$vezª tentativa: ${entrada.name}, status ${status.name}, '
          'janelas abertas: ${android.janelas}');
    }
  });
}
```

```text
1ª tentativa: negadaAgora, status denied, janelas abertas: 1
2ª tentativa: soNosAjustes, status denied, janelas abertas: 2
3ª tentativa: soNosAjustes, status denied, janelas abertas: 2
```

Na terceira tentativa não houve janela nova, e o `status` continuou em `denied`. Um código que só olhasse para ele mostraria um botão “Permitir” que não faz nada.

## A tela

O pedido nasce do toque. Se a pessoa negar, o caminho continua: aqui, doar sem foto.

```dart foto_da_doacao.dart
import 'package:material_ui/material_ui.dart';
import 'package:permission_handler/permission_handler.dart';

import 'porteiro.dart';

class FotoDaDoacao extends StatefulWidget {
  const FotoDaDoacao({super.key, required this.aoFotografar, this.porteiro = const Porteiro()});

  final VoidCallback aoFotografar;
  final Porteiro porteiro;

  @override
  State<FotoDaDoacao> createState() => _FotoDaDoacaoState();
}

class _FotoDaDoacaoState extends State<FotoDaDoacao> {
  Entrada? _entrada;

  Future<void> _fotografar() async {
    final entrada = await widget.porteiro.pedir(Permission.camera);
    if (!mounted) return;
    setState(() => _entrada = entrada);
    if (entrada == Entrada.liberada) widget.aoFotografar();
  }

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      FilledButton.icon(
        onPressed: _entrada == Entrada.soNosAjustes
            ? widget.porteiro.abrirAjustes
            : _fotografar,
        icon: const Icon(Icons.photo_camera),
        label: Text(
          _entrada == Entrada.soNosAjustes ? 'Abrir os Ajustes' : 'Fotografar a capa',
        ),
      ),
      if (_entrada case Entrada.negadaAgora || Entrada.soNosAjustes)
        const Padding(
          padding: EdgeInsets.only(top: 8),
          child: Text('Sem problema: você pode doar sem foto.'),
        ),
    ],
  );
}
```

Quem volta dos Ajustes pode ter mudado a resposta. Para a tela se atualizar, escute o retorno com um [`AppLifecycleListener`](/conceitos/ciclo-de-vida-do-state-no-flutter) e consulte de novo.

## Quando nem precisa pedir

A melhor permissão é a que não existe. Vários recursos já vêm com **uma tela do próprio sistema**, e a escolha da pessoa vale como autorização:

| Para… | Em vez de pedir… | Use |
| --- | --- | --- |
| Escolher uma foto | Acesso a todas as fotos | O [seletor de fotos](/conceitos/camera-e-galeria-no-flutter) do sistema |
| Escolher um arquivo | Acesso aos arquivos | O [seletor de arquivos](/conceitos/escolhas-datas-e-arquivos-no-flutter) |
| Mandar um texto | Acesso aos contatos | A [folha de compartilhar](/conceitos/compartilhar-com-outros-aplicativos-no-flutter) |

No Android isso é também regra: a Google Play só aceita `READ_MEDIA_IMAGES` e `READ_MEDIA_VIDEO` em aplicativos cuja função central é cuidar das fotos da pessoa, como uma galeria. E `Permission.storage`, dos tutoriais antigos, responde sempre `denied` do Android 13 em diante.

## Cuidados

- **Uma de cada vez.** Uma lista de cinco perguntas seguidas recebe cinco nãos.
- **Explique antes, quando não for óbvio.** Câmera em “Fotografar a capa” se explica sozinha. Localização, não: uma frase na sua tela, antes da janela do sistema, evita gastar a única chance do iPhone.
- **Pacotes também declaram.** Ao juntar os manifestos, o Android soma as permissões que os pacotes trazem. Confira o resultado depois de instalar algum.
- **iPhone e o pacote.** Com o Swift Package Manager, o `permission_handler` liga sozinho as permissões que têm frase no `Info.plist`. Em projeto com CocoaPods, é preciso ligar uma a uma no `Podfile`. Sem isso, a resposta é sempre `denied`.

> [!sim] Pedir no toque, com motivo
>
> A pessoa tocou em “Fotografar a capa”, a pergunta da câmera aparece em seguida, e quem nega segue para “Doar sem foto”.

> [!nao] Pedir tudo na abertura
>
> Câmera, localização e avisos antes da primeira tela. Sem saber o motivo, a pessoa nega, e no iPhone não há segunda pergunta.

> [!atencao] Permissão que some
>
> O Android devolve ao estado inicial as permissões de aplicativos parados há meses, e “Só desta vez” vence em pouco tempo. Trate cada uso como se fosse o primeiro: peça, e siga a resposta.
