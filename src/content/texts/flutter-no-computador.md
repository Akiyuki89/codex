> [!definicao]
>
> O **Flutter no computador** compila o seu aplicativo para código de máquina do Windows, do macOS ou do Linux. O resultado é um programa comum, com janela própria. Não há navegador escondido dentro.

> [!analogia] A barraca que vira loja
>
> Dona Cida vende tapioca em uma barraca de praia. A receita é boa, e ela resolve abrir **uma loja na rua**. A receita continua **a mesma**. Mas a loja tem porta, balcão largo, alvará e gente que entra querendo sentar. Se ela só arrastar a barraca para dentro do salão, sobra espaço vazio em volta e ninguém sabe onde ficar.

```animacao
barraca-vira-loja-fl
```

## O que instalar

Cada sistema usa o compilador dele. Por isso o Flutter pede uma ferramenta diferente em cada um:

| Para gerar | Você precisa de | Versões aceitas no Flutter 3.50 |
| --- | --- | --- |
| Windows | um Windows, com o Visual Studio e a parte *Desktop development with C++* | Windows 10 e 11 |
| macOS | um Mac, com o Xcode | do 12 ao 27 |
| Linux | um Linux, com `clang`, `cmake`, `ninja`, `pkg-config` e as bibliotecas do GTK 3 | Ubuntu 20.04 a 24.04 LTS, Debian 10 a 13 |

O **Visual Studio** não é o VS Code: são dois programas da Microsoft com nomes parecidos. O Flutter precisa do primeiro. Você pode continuar escrevendo no segundo.

Não dá para gerar um no outro. Este é o recado de um Linux ao receber o pedido errado:

```bash
flutter build windows
```

```text
"build windows" only supported on Windows hosts.
```

Quem não tem as três máquinas costuma usar as de um serviço de [CI](/conceitos/ci-cd-para-flutter).

## Acrescentar ao projeto

```bash
flutter create . --platforms windows,macos,linux
flutter run -d windows      # ou macos, ou linux
flutter build windows       # versão final
```

Nascem três pastas. Dentro de cada uma há um **runner**: um programa pequeno, na linguagem do sistema, que abre uma janela e entrega o espaço ao Flutter.

```arvore
sebinho/
├─ lib/                          # o seu código, um só
├─ windows/
│  └─ runner/
│     ├─ main.cpp                # abre a janela
│     ├─ Runner.rc               # nome, versão e autoria do .exe
│     └─ resources/app_icon.ico  # o ícone
├─ macos/
│  └─ Runner/
│     ├─ MainFlutterWindow.swift
│     ├─ DebugProfile.entitlements   # permissões ao desenvolver
│     └─ Release.entitlements        # permissões da versão final
└─ linux/
   └─ runner/my_application.cc
```

O tamanho com que a janela abre está ali. No Windows, em `main.cpp`:

```text windows/runner/main.cpp, em C++
Win32Window::Point origin(10, 10);
Win32Window::Size size(1280, 720);
if (!window.Create(L"sebinho", origin, size)) {
  return EXIT_FAILURE;
}
```

Troque os números e o nome. No Linux, a linha equivalente é `gtk_window_set_default_size(window, 1280, 720)`. Para mudar o tamanho **enquanto o programa roda**, veja [Janelas, menus e atalhos](/conceitos/janelas-menus-e-atalhos-no-computador-no-flutter).

## A tranca do Mac

Os programas do macOS nascem dentro de uma **caixa fechada**, o *App Sandbox*. Tudo o que eles fazem fora dela precisa estar em uma lista, o arquivo de **entitlements** (autorizações).

O engano clássico tem duas partes. Primeiro, o pedido à internet falha com `Operation not permitted`. Depois, a pessoa conserta um arquivo só, e a versão da loja continua sem internet. São **dois** arquivos, e a linha entra nos dois:

```xml em DebugProfile.entitlements e em Release.entitlements
<key>com.apple.security.network.client</key>
<true/>
```

| A autorização | Para quê |
| --- | --- |
| `network.client` | fazer pedidos à internet |
| `network.server` | receber conexões |
| `files.user-selected.read-only` | ler um arquivo que a pessoa escolheu |
| `files.user-selected.read-write` | ler e gravar o arquivo escolhido |

Todas começam com `com.apple.security.`. O arquivo de desenvolvimento já traz o `network.server`, porque o hot reload usa essa porta. O da versão final não traz. É por isso que algo pode funcionar no seu Mac e falhar no do cliente.

## O que muda na cabeça de quem usa

Um aplicativo de celular esticado é a barraca no meio do salão. No computador, as pessoas esperam outras coisas:

| No celular | No computador |
| --- | --- |
| uma tela por vez | lista e detalhe [lado a lado](/conceitos/layout-responsivo-e-adaptativo-no-flutter) |
| tocar e segurar | botão direito |
| puxar para atualizar | botão, ou F5 |
| barra de navegação embaixo | menu na lateral |
| tamanho fixo | janela que muda de tamanho a qualquer momento |
| o sistema fecha o que está parado | fica aberto o dia inteiro |

A última linha é traiçoeira. Um [vazamento de memória](/conceitos/memoria-e-vazamentos-no-flutter) que o celular escondia, porque fechava tudo à noite, aparece no computador da biblioteca, ligado desde segunda-feira.

## Os pacotes acompanham?

Um pacote que usa o sistema precisa ter uma versão para cada um. No site **pub.dev**, a ficha mostra quais plataformas ele aceita. Quando falta, o programa compila, e a chamada falha **na hora de usar**, com `MissingPluginException`.

Esconda o que não existe, em vez de deixar quebrar:

```dart recursos.dart
import 'package:flutter/foundation.dart';

/// O que este aparelho sabe fazer.
class Recursos {
  const Recursos(this.sistema, {this.naWeb = kIsWeb});

  final TargetPlatform sistema;
  final bool naWeb;

  bool get noCelular =>
      !naWeb &&
      (sistema == TargetPlatform.android || sistema == TargetPlatform.iOS);

  bool get leCodigoDeBarrasComACamera => noCelular;

  /// O leitor de mão da biblioteca age como um teclado.
  bool get leCodigoDeBarrasComLeitorDeMao => !noCelular;
}
```

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

import 'recursos.dart';

void main() {
  test('cada aparelho com o seu leitor', () {
    for (final s in [TargetPlatform.android, TargetPlatform.windows]) {
      final r = Recursos(s);
      print('${s.name}: câmera ${r.leCodigoDeBarrasComACamera}, '
          'leitor de mão ${r.leCodigoDeBarrasComLeitorDeMao}');
    }
  });
}
```

```text
android: câmera true, leitor de mão false
windows: câmera false, leitor de mão true
```

O nome da pergunta ajuda. O resto do código pergunta **o que o aparelho faz**, e não qual aparelho é. O tema continua em [Código por plataforma](/conceitos/codigo-por-plataforma-no-flutter).

## Onde guardar arquivos

Não grave na pasta do programa: no Windows e no Mac ela costuma ser protegida. O `path_provider` diz o lugar certo de cada sistema.

- Banco e preferências: `getApplicationSupportDirectory`.
- O que a pessoa pediu para salvar: abra a janela **Salvar como** do sistema, com o `file_selector`.

O passo a passo está em [Arquivos e pastas](/conceitos/arquivos-e-pastas-no-flutter).

- [ ] Testei a janela bem estreita e bem larga
- [ ] A versão **final** do Mac acessa a internet
- [ ] Todo pacote nativo do projeto aceita os sistemas que eu publico
- [ ] Deixei o programa aberto por horas e a memória não cresceu

> [!sim] Quando usar
>
> Ferramentas de balcão, estoque e escritório que acompanham um aplicativo de celular, ou programas novos com um time que já escreve Flutter.

> [!nao] Quando não usar
>
> Programas presos a recursos de um sistema só, ou de uma página simples, que a web entrega sem instalar nada.

> [!atencao] Resumindo
>
> O código viaja inteiro, e a loja é outra: janela que estica, mouse, teclado, uma máquina para gerar cada sistema e, no Mac, uma lista de autorizações escrita duas vezes.
