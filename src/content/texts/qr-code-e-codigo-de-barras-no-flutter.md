> [!definicao]
>
> **Código de barras** e **QR code** são textos desenhados para uma câmera ler. O de barras guarda pouco, em geral um número, como o do livro. O QR guarda mais, e serve para endereços e senhas de Wi-Fi. O pacote **`mobile_scanner`** abre a câmera, encontra o desenho e devolve o texto.

> [!analogia] O caixa do supermercado
>
> A moça do caixa passa o pacote pelo leitor. **Bip.** Se ela segura o pacote ali parado, o leitor não cobra cinco vezes: ele espera o próximo. Quando a embalagem está amassada, o leitor não chuta um preço. Os números têm uma **conta de conferência**, e, se ela não fecha, não apita. A moça digita à mão. O bip também diz a ela, sem que precise olhar, que já pode seguir.

```animacao
caixa-do-mercado-fl
```

## O número do livro

O código na contracapa é o **ISBN**: treze dígitos, sendo o último um **verificador**. Ele sai de uma conta com os outros doze. Se um dígito foi lido errado, a conta não fecha:

```dart isbn.dart
/// Tira hifens e espaços e confere o verificador. `null` se não for um ISBN-13.
String? lerIsbn(String? texto) {
  final digitos = (texto ?? '').replaceAll(RegExp(r'[\s-]'), '');
  if (!RegExp(r'^97[89]\d{10}$').hasMatch(digitos)) return null;
  var soma = 0;
  for (var i = 0; i < 13; i++) {
    soma += int.parse(digitos[i]) * (i.isEven ? 1 : 3);
  }
  return soma % 10 == 0 ? digitos : null;
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'isbn.dart';

void main() {
  test('confere', () {
    for (final (oQue, texto) in [
      ('certo', '978-85-359-0277-8'),
      ('um dígito trocado', '978-85-359-0217-8'),
      ('caixa de biscoito', '7891000315507'),
      ('QR de propaganda', 'https://exemplo.com/oferta'),
    ]) {
      print('$oQue: ${lerIsbn(texto) ?? 'recusado'}');
    }
  });
}
```

```text
certo: 9788535902778
um dígito trocado: recusado
caixa de biscoito: recusado
QR de propaganda: recusado
```

O biscoito tem um código válido, mas não é livro: os ISBN começam por 978 ou 979. A recusa acontece **no aparelho**, sem gastar uma ida ao servidor.

## A tela de leitura

```dart leitor.dart
import 'dart:async';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile_scanner/mobile_scanner.dart';

import 'isbn.dart';

class LeitorDeIsbn extends StatefulWidget {
  const LeitorDeIsbn({super.key});

  @override
  State<LeitorDeIsbn> createState() => _LeitorDeIsbnState();
}

class _LeitorDeIsbnState extends State<LeitorDeIsbn> {
  final _camera = MobileScannerController(formats: const [BarcodeFormat.ean13]);
  var _resolvido = false;

  void _aoLer(BarcodeCapture captura) {
    if (_resolvido) return;
    for (final codigo in captura.barcodes) {
      final isbn = lerIsbn(codigo.rawValue);
      if (isbn == null) continue;
      _resolvido = true;
      unawaited(HapticFeedback.mediumImpact());
      Navigator.pop(context, isbn);
      return;
    }
  }

  @override
  void dispose() {
    unawaited(_camera.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Text('Código do livro'),
      actions: [
        IconButton(
          tooltip: 'Lanterna',
          icon: const Icon(Icons.flashlight_on),
          onPressed: _camera.toggleTorch,
        ),
      ],
    ),
    body: LayoutBuilder(
      builder: (context, espaco) {
        final janela = Rect.fromCenter(
          center: espaco.biggest.center(Offset.zero),
          width: espaco.maxWidth * .8,
          height: 160,
        );
        return Stack(
          children: [
            MobileScanner(
              controller: _camera,
              scanWindow: janela,
              onDetect: _aoLer,
              errorBuilder: (context, erro) => Center(
                child: Text(
                  erro.errorCode == MobileScannerErrorCode.permissionDenied
                      ? 'Sem acesso à câmera. Digite o número abaixo.'
                      : 'A câmera não abriu. Digite o número abaixo.',
                ),
              ),
            ),
            Positioned.fromRect(
              rect: janela,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.white, width: 3),
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
          ],
        );
      },
    ),
    bottomNavigationBar: SafeArea(
      child: TextButton(
        onPressed: () => Navigator.pop(context, 'digitar'),
        child: const Text('Digitar o número'),
      ),
    ),
  );
}
```

- **`formats: [ean13]`**: sem limite, o pacote procura todos os tipos em cada quadro. O ISBN é impresso como EAN-13.
- **`_resolvido`**: entre a leitura e a tela fechar, a câmera continua mandando. Sem essa trava, `Navigator.pop` roda duas vezes e fecha também a tela de trás.
- **`scanWindow`**: só o que está na moldura conta. Em uma prateleira com vários livros, evita ler o vizinho.
- **`HapticFeedback`**: uma [vibração curta](/conceitos/resposta-tatil-no-flutter) faz o papel do bip.
- **“Digitar o número”** cobre a câmera negada, a etiqueta rasgada e quem não consegue mirar.

Para usar, `final isbn = await Navigator.push<String>(…)`. O resultado é `null` quando a pessoa volta sem ler.

### O que declarar

No iPhone, `NSCameraUsageDescription`. No Android, o pacote já traz a [permissão](/conceitos/permissoes-no-flutter) da câmera e faz o pedido. Ele também embute o modelo de leitura, o que soma de **3 a 10 MB** ao aplicativo. A alternativa pesa cerca de 600 KB e baixa o modelo no primeiro uso, pelos serviços do Google:

```properties android/gradle.properties
dev.steenbakker.mobile_scanner.useUnbundled=true
```

Com ela, um aparelho sem os serviços do Google não lê nada, e a primeira leitura precisa de internet.

## Não confie no QR

Um QR é um texto escrito por **outra pessoa**, e qualquer um cola um adesivo por cima do cartaz. O carnê do Sebinho traz um QR com o endereço do empréstimo. O aplicativo aceita **só** esse formato:

```dart qr_do_carne.dart
import 'package:flutter_test/flutter_test.dart';

/// O número do empréstimo, ou `null` se o QR não for do Sebinho.
int? emprestimoDoQr(String? texto) {
  final endereco = Uri.tryParse(texto ?? '');
  if (endereco == null || endereco.scheme != 'https') return null;
  if (endereco.host != 'sebinho.exemplo.com' || endereco.userInfo.isNotEmpty) return null;
  return switch (endereco.pathSegments) {
    ['emprestimos', final n] => int.tryParse(n),
    _ => null,
  };
}

void main() {
  test('só os nossos', () {
    for (final texto in [
      'https://sebinho.exemplo.com/emprestimos/17',
      'https://sebinho.exemplo.com.golpe.net/emprestimos/17',
      'https://sebinho.exemplo.com@golpe.net/emprestimos/17',
      'tel:0900123456',
    ]) {
      print('${emprestimoDoQr(texto) ?? 'recusado'}  $texto');
    }
  });
}
```

```text
17  https://sebinho.exemplo.com/emprestimos/17
recusado  https://sebinho.exemplo.com.golpe.net/emprestimos/17
recusado  https://sebinho.exemplo.com@golpe.net/emprestimos/17
recusado  tel:0900123456
```

Dois dos recusados **parecem** do Sebinho para quem lê depressa. Por isso a conta é feita com `Uri`, e nunca com `texto.contains('sebinho')`. E ter o número do empréstimo não dá direito a ele: quem confere se é da pessoa é [o servidor](/conceitos/validacao-no-servidor-no-flutter).

Se o seu aplicativo abre endereços quaisquer, **mostre o endereço** e peça confirmação antes.

## Gerar um código

Para o caminho contrário, o pacote `barcode_widget` desenha QR, EAN e dezenas de outros formatos, sem câmera e sem internet. Três regras de quem já viu falhar:

1. **Margem clara em volta.** O leitor precisa dela para achar o começo do desenho. Isso vale no [tema escuro](/conceitos/tema-claro-e-escuro-no-flutter): ponha o QR sobre um cartão branco.
2. **Preto no branco.** Claro sobre escuro falha em muitos leitores.
3. **Pouco texto.** Quanto mais conteúdo, menores os quadradinhos. Prefira um endereço curto com um número a uma ficha inteira.

## Cuidados

- **Meça no lugar de uso.** Código brilhante, sala escura e livro de lombada curva derrubam qualquer leitor.
- **Imagem da galeria:** `analyzeImage(caminho)` lê um código em uma foto já tirada.
- **Leitura em série**, como no inventário, não fecha a tela. Guarde os já lidos em um `Set` e mostre a contagem crescendo.

> [!sim] Travar na primeira leitura boa
>
> Uma vibração, a tela fecha e a ficha do livro aparece. Se o número não confere, a câmera segue procurando, sem mostrar erro.

> [!nao] Abrir o que veio no QR
>
> Chamar `launchUrl` com o texto lido. Um adesivo colado no balcão leva a pessoa a uma página falsa, aberta pelo seu aplicativo.

> [!atencao] EAN-13 e o ISBN antigo
>
> Livros de antes de 2007 trazem ISBN de dez dígitos, sem código de barras correspondente. A biblioteca de usados tem muitos: a digitação precisa aceitar os dois.
