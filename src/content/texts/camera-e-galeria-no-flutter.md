> [!definicao]
>
> Há dois caminhos para uma foto entrar no aplicativo. Com o **`image_picker`**, abrimos a câmera ou o seletor de fotos **do sistema**, e ele devolve o arquivo. Com o **`camera`**, a imagem ao vivo aparece **dentro da nossa tela**, com os nossos botões. O primeiro resolve quase tudo.

> [!analogia] O fotógrafo contratado ou a câmera na mão
>
> Você pode **contratar um fotógrafo**: explica o que quer, ele cuida da luz, do foco e da lente, e entrega a foto. Ou pode **pegar a câmera na mão**: decide o ângulo e o momento, mas carrega o equipamento, troca a bateria e guarda tudo na volta. Para uma foto do bolo da festa, o fotógrafo é até exagero de tão cômodo. Para um ensaio com regras suas, só a câmera na mão serve, e o cuidado com ela é seu.

```animacao
fotografo-ou-camera-fl
```

## O caminho curto: image_picker

No Sebinho, quem doa um livro manda uma foto da capa:

```dart fotos.dart
import 'package:image_picker/image_picker.dart';

class Fotos {
  Fotos([ImagePicker? seletor]) : _seletor = seletor ?? ImagePicker();

  final ImagePicker _seletor;

  /// Devolve `null` quando a pessoa desiste.
  Future<XFile?> fotografar() => _pegar(ImageSource.camera);

  Future<XFile?> escolher() => _pegar(ImageSource.gallery);

  Future<XFile?> _pegar(ImageSource origem) => _seletor.pickImage(
    source: origem,
    maxWidth: 1600,
    maxHeight: 1600,
    imageQuality: 85,
    requestFullMetadata: false,
  );
}
```

- **`maxWidth` e `maxHeight`**: a foto chega já reduzida, sem perder a proporção. Um celular atual gera imagens de 12 megapixels ou mais. Para uma capa, 1.600 pontos sobram, e o [envio](/conceitos/envio-e-download-de-arquivos-no-flutter) fica rápido.
- **`imageQuality`**: a compressão, de 0 a 100. Em torno de 85 a diferença não se nota.
- **`requestFullMetadata: false`**: não pede os dados extras da foto, como o lugar em que foi tirada. No iPhone, isso dispensa a pergunta de acesso às fotos.
- O resultado é um **`XFile`**: um caminho no aparelho, com `readAsBytes()`, `length()` e `saveTo()`.

Há ainda `pickVideo`, `pickMultiImage(limit: 5)` e `pickMultipleMedia`, para vídeo, várias fotos e mistura.

### O que declarar

No **Android**, nada. A câmera é a do sistema, e a galeria é o **seletor de fotos**, que entrega só o que a pessoa escolheu.

> Há uma exceção. Se o seu projeto, ou outro pacote dele, declarar a permissão `CAMERA` no manifesto, o Android passa a exigir que ela seja concedida **até para abrir a câmera do sistema**. O `image_picker` percebe e faz o pedido sozinho. Quem negar cai em uma `PlatformException` de código `camera_access_denied`, que a tela precisa tratar.

No **iPhone**, duas frases, e uma terceira se houver vídeo com som:

```xml ios/Runner/Info.plist
<key>NSCameraUsageDescription</key>
<string>Para fotografar a capa do livro que você vai doar.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Para escolher uma foto da capa que você já tirou.</string>
```

A segunda é cobrada pela App Store mesmo que a pergunta nunca apareça.

## Guardar o arquivo

A foto escolhida fica em uma **pasta temporária**, que o sistema pode limpar. Se ela vai ficar, copie para a [pasta do aplicativo](/conceitos/arquivos-e-pastas-no-flutter), com um nome seu:

```dart estante_de_fotos.dart
import 'dart:io';

import 'package:image_picker/image_picker.dart';
import 'package:path/path.dart' as p;

class EstanteDeFotos {
  EstanteDeFotos(this.raiz);

  /// A pasta de documentos, dada pelo path_provider.
  final Directory raiz;

  Future<String> guardar(XFile foto, {required String livro}) async {
    final pasta = await Directory(p.join(raiz.path, 'capas')).create(recursive: true);
    final nome = '$livro${p.extension(foto.path)}';
    await foto.saveTo(p.join(pasta.path, nome));
    // Guarde só o final do caminho: no iPhone, o começo muda.
    return p.join('capas', nome);
  }
}
```

```dart
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:image_picker/image_picker.dart';

import 'estante_de_fotos.dart';

void main() {
  test('a cópia sobrevive à limpeza da pasta temporária', () async {
    final raiz = await Directory.systemTemp.createTemp('sebinho');
    addTearDown(() => raiz.delete(recursive: true));
    final temporaria = File('${raiz.path}/scaled_4821.jpg')..writeAsBytesSync([1, 2, 3]);

    final guardada = await EstanteDeFotos(raiz).guardar(XFile(temporaria.path), livro: 'livro-17');
    await temporaria.delete();

    print(guardada);
    print('ainda existe: ${File('${raiz.path}/$guardada').existsSync()}');
  });
}
```

```text
capas/livro-17.jpg
ainda existe: true
```

## A foto que se perdeu

Enquanto a câmera está aberta, **o nosso aplicativo fica em segundo plano**. Em um Android com pouca memória, o sistema pode encerrá-lo nesse intervalo. A pessoa tira a foto, volta, e encontra o Sebinho começando do zero. A foto existe, mas quem a esperava não.

O pacote guarda essa foto. Na abertura, pergunte por ela:

```dart recuperar.dart
import 'package:image_picker/image_picker.dart';

Future<List<XFile>> fotosPerdidas(ImagePicker seletor) async {
  final perdidas = await seletor.retrieveLostData();
  if (perdidas.isEmpty) return const [];
  return perdidas.files ?? const [];
}
```

O método só existe para o Android. No iPhone, ele lança `UnimplementedError`: cheque a [plataforma](/conceitos/codigo-por-plataforma-no-flutter) antes. Para testar, ligue **Não manter atividades** nas opções do desenvolvedor do aparelho.

## O caminho longo: camera

Use o pacote `camera` quando a câmera **faz parte da tela**: uma moldura para alinhar a capa, várias fotos seguidas, um filtro ao vivo. Com ele, quatro tarefas passam a ser nossas: escolher a lente, abrir, mostrar e **soltar**.

```dart camera_da_capa.dart
import 'dart:async';

import 'package:camera/camera.dart';
import 'package:material_ui/material_ui.dart';

class CameraDaCapa extends StatefulWidget {
  const CameraDaCapa({super.key, required this.lente});

  /// Vem de `await availableCameras()`, chamado antes de abrir a tela.
  final CameraDescription lente;

  @override
  State<CameraDaCapa> createState() => _CameraDaCapaState();
}

class _CameraDaCapaState extends State<CameraDaCapa> {
  CameraController? _camera;
  String? _erro;
  late final AppLifecycleListener _vida;

  @override
  void initState() {
    super.initState();
    _vida = AppLifecycleListener(onInactive: _soltar, onResume: _abrir);
    unawaited(_abrir());
  }

  Future<void> _abrir() async {
    if (_camera != null) return;
    final camera = CameraController(
      widget.lente,
      ResolutionPreset.high,
      enableAudio: false,
    );
    _camera = camera;
    try {
      await camera.initialize();
      _erro = null;
    } on CameraException catch (e) {
      _erro = e.code == 'CameraAccessDenied' || e.code == 'CameraAccessDeniedWithoutPrompt'
          ? 'Sem acesso à câmera.'
          : 'A câmera não abriu.';
      _camera = null;
      await camera.dispose();
    }
    if (mounted) setState(() {});
  }

  /// Outro aplicativo pode precisar da câmera: ao sair, ela é devolvida.
  void _soltar() {
    final camera = _camera;
    if (camera == null || !camera.value.isInitialized) return;
    setState(() => _camera = null);
    unawaited(camera.dispose());
  }

  Future<void> _fotografar() async {
    final foto = await _camera!.takePicture();
    if (mounted) Navigator.pop(context, foto);
  }

  @override
  void dispose() {
    _vida.dispose();
    unawaited(_camera?.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final camera = _camera;
    final pronta = camera != null && camera.value.isInitialized;
    return Scaffold(
      appBar: AppBar(title: const Text('Capa do livro')),
      body: Center(
        child: _erro != null
            ? Text(_erro!)
            : pronta
            ? CameraPreview(camera, child: const _Moldura())
            : const CircularProgressIndicator(),
      ),
      floatingActionButton: FloatingActionButton(
        tooltip: 'Fotografar',
        onPressed: pronta ? _fotografar : null,
        child: const Icon(Icons.photo_camera),
      ),
    );
  }
}

class _Moldura extends StatelessWidget {
  const _Moldura();

  @override
  Widget build(BuildContext context) => FractionallySizedBox(
    widthFactor: .7,
    heightFactor: .7,
    child: DecoratedBox(
      decoration: BoxDecoration(
        border: Border.all(color: Colors.white, width: 3),
        borderRadius: BorderRadius.circular(8),
      ),
    ),
  );
}
```

- **`enableAudio: false`**: sem isso, o pacote pede também o **microfone**, mesmo para quem só quer foto.
- **`_soltar` e `_abrir`**: o pacote não acompanha as idas e voltas do aplicativo. Se a câmera ficar presa, ela volta congelada ou não abre.
- **`CameraPreview`** já respeita a proporção da imagem. O `child` fica por cima dela.

## Mandar para a galeria

Para a foto aparecer no aplicativo de fotos da pessoa, use o pacote **`gal`**. Do Android 10 em diante, salvar não pede permissão. No iPhone, exige a frase `NSPhotoLibraryAddUsageDescription`, que autoriza **só acrescentar**.

```dart salvar.dart
import 'package:gal/gal.dart';

Future<String> salvarComprovante(String caminho) async {
  try {
    await Gal.putImage(caminho);
    return 'Comprovante salvo nas suas fotos.';
  } on GalException catch (e) {
    return switch (e.type) {
      GalExceptionType.permissionDenied => 'Precisamos da sua permissão para salvar.',
      GalExceptionType.notEnoughSpace => 'Falta espaço no aparelho.',
      GalExceptionType.notSupportedFormat ||
      GalExceptionType.unexpected => 'Não foi possível salvar.',
    };
  }
}
```

## Cuidados

- **A tela não vê o tamanho do arquivo.** Para mostrar a foto em uma miniatura, [reduza também na leitura](/conceitos/imagens-no-tamanho-certo-no-flutter), com `cacheWidth`.
- **O emulador engana.** Ele traz uma câmera de mentira. Foco, luz e rotação só se conferem [em aparelho](/conceitos/emulador-simulador-e-celular-de-verdade-no-flutter).
- **A foto carrega o endereço.** Fotos podem trazer a posição de onde foram tiradas. Antes de publicar, limpe no servidor também: o cliente pode ser antigo.

> [!sim] Começar pelo seletor do sistema
>
> Uma linha, sem permissão no Android, com foco, flash e zoom que a pessoa já conhece.

> [!nao] Câmera própria sem devolver
>
> Abrir o controlador e nunca chamar `dispose`. A luz da câmera fica acesa, a bateria cai, e o próximo aplicativo não consegue usá-la.

> [!atencao] A foto deitada
>
> Celulares gravam a foto como o sensor vê e anotam ao lado quanto girar. O `Image` do Flutter respeita a anotação. Alguns servidores ignoram, e a capa aparece de lado só no site.
