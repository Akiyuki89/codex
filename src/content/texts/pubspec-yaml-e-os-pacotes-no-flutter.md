> [!definicao]
>
> O **`pubspec.yaml`** é a ficha do projeto: nome, versão, imagens e os **pacotes** de que ele depende. Um pacote é código pronto, feito por outra pessoa. A maioria está no **pub.dev**, a loja de pacotes do Dart, gratuita.

> [!analogia] A lista de compras e a nota fiscal
>
> Na lista está escrito “leite, qualquer um integral”. Na nota fiscal está “Leite da Serra, integral, lote 482”. A **lista** é o `pubspec.yaml`: o que você aceita. A **nota** é o `pubspec.lock`: o que veio de fato. Quem quiser repetir a receita igualzinha olha a nota, e não a lista.

```animacao
lista-e-nota-fiscal-fl
```

## A ficha

```yaml pubspec.yaml
name: sebinho
description: A biblioteca do bairro no bolso.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: ^3.14.4

dependencies:
  flutter:
    sdk: flutter
  material_ui: ^1.1.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^6.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/capas/
```

- **`version`**: antes do `+` está o que a pessoa vê. Depois dele, um contador que as lojas exigem.
- **`environment`**: a versão do Dart que o projeto pede.
- **`dependencies`**: vai junto no aplicativo.
- **`dev_dependencies`**: só para quem programa, como testes e regras de estilo.
- **`assets`**: pastas de imagens que entram no pacote.

O recuo faz parte da escrita. São **dois espaços**, nunca a tecla Tab. Um espaço a menos muda o sentido da linha.

## Pedir um pacote

O **`intl`** formata datas e dinheiro no jeito de cada país. Para acrescentá-lo:

```bash
flutter pub add intl
```

Isso escreve `intl: ^0.20.3` no `pubspec.yaml`, baixa o pacote e atualiza a nota. No código, falta só a linha de cima:

```dart lib/formato.dart
import 'package:intl/intl.dart';

String formatarDia(DateTime dia) => DateFormat('dd/MM/yyyy').format(dia);

void main() {
  print(formatarDia(DateTime(2026, 12, 28)));
}
```

```text
28/12/2026
```

Editou a ficha à mão? Rode `flutter pub get`. Quer tirar? `flutter pub remove intl`.

## O que o ^ quer dizer

Uma versão tem três números: **maior.menor.correção**. O primeiro só muda quando algo que funcionava deixa de funcionar.

| Escrito | Aceita | Recusa |
| --- | --- | --- |
| `^1.1.0` | De 1.1.0 até antes da 2.0.0 | 2.0.0 |
| `^0.20.3` | De 0.20.3 até antes da 0.21.0 | 0.21.0 |

Antes da versão 1.0, o segundo número já pode quebrar, e por isso a faixa é mais curta.

Foi o que vimos em um projeto novo: a ficha pedia `material_ui: ^1.1.0`, e a nota registrou a **1.14.0**, a mais nova da faixa naquele dia.

## Quando as versões brigam

O Dart só aceita **uma** versão de cada pacote por aplicativo. Se duas partes pedem versões diferentes, ele para. Pedimos de propósito um `intl` antigo, junto do kit de idiomas do Flutter:

```text flutter pub get
Because sebinho depends on flutter_localizations from sdk which depends on intl ^0.20.3, intl ^0.20.3 is required.
So, because sebinho depends on intl ^0.19.0, version solving failed.

You can try the following suggestion to make the pubspec resolve:
* Try upgrading your constraint on intl: flutter pub add intl:^0.20.3
```

Leia de baixo para cima: a sugestão, o seu pedido, e quem exige o outro. A ferramenta já entrega o comando pronto.

```bash
flutter pub outdated                  # o que tem versão nova
flutter pub upgrade                   # sobe dentro da faixa
flutter pub upgrade --major-versions  # muda a faixa também
```

> [!sim] Mande o pubspec.lock para o Git
>
> Assim, o seu colega e o servidor que monta o aplicativo usam **exatamente** as mesmas versões que você testou.

> [!nao] Escrever any
>
> `intl: any` aceita qualquer versão. Funciona hoje e quebra em um dia qualquer, sem que ninguém tenha mexido em nada.

> [!atencao] Cada pacote é um convidado
>
> Ele roda com as mesmas permissões do seu aplicativo. Antes de aceitar, olhe no pub.dev quem publica, quando foi a última versão e quais sistemas ele atende. A lista completa do que observar está em [escolher bons pacotes](/conceitos/escolher-bons-pacotes-no-flutter).
