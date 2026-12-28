> [!definicao]
>
> **Ambiente** é o mundo com que o aplicativo conversa: o servidor de desenvolvimento, o de ensaio ou o de produção, com dados de gente de verdade. **Flavor** (sabor) é uma variação do mesmo aplicativo que o sistema enxerga como **outro**, com nome, ícone e identificador próprios.

> [!analogia] A máquina de três sabores
>
> A máquina de sorvete é uma só, com o mesmo motor. Quem decide se sai creme, chocolate ou misto é a **alavanca** que você puxa. Ninguém compra três máquinas. E cada bico tem uma cor diferente, para o atendente não servir o sabor errado na correria.

```animacao
tres-sabores-fl
```

## Primeiro, só a configuração

Muito projeto precisa apenas trocar o endereço do servidor. Para isso, nem é preciso flavor. Basta um arquivo por ambiente:

```json ambientes/ensaio.json
{
  "AMBIENTE": "ensaio",
  "SERVIDOR": "https://ensaio.sebinho.example"
}
```

```bash
flutter run --dart-define-from-file=ambientes/ensaio.json
```

Os valores entram **na hora de compilar**, e o código os lê como constantes:

```dart configuracao.dart
enum Ambiente { desenvolvimento, ensaio, producao }

class Configuracao {
  const Configuracao({required this.ambiente, required this.servidor});

  final Ambiente ambiente;
  final Uri servidor;

  /// Lê o que veio do comando. Sem valor, reclama já na abertura.
  factory Configuracao.daCompilacao() => Configuracao.ler(
    ambiente: const String.fromEnvironment('AMBIENTE'),
    servidor: const String.fromEnvironment('SERVIDOR'),
  );

  factory Configuracao.ler({required String ambiente, required String servidor}) {
    final qual = Ambiente.values.asNameMap()[ambiente];
    if (qual == null) {
      throw StateError(
        'AMBIENTE veio "$ambiente". Rode com '
        '--dart-define-from-file=ambientes/ensaio.json',
      );
    }
    final uri = Uri.tryParse(servidor);
    if (uri == null || !uri.hasAuthority) {
      throw StateError('SERVIDOR inválido: "$servidor"');
    }
    if (qual != Ambiente.desenvolvimento && !uri.isScheme('https')) {
      throw StateError('${qual.name} exige https: $uri');
    }
    return Configuracao(ambiente: qual, servidor: uri);
  }

  bool get mostrarFaixa => ambiente != Ambiente.producao;
}
```

Rodamos duas vezes: com o arquivo de ensaio e sem nada.

```text
ensaio, https://ensaio.sebinho.example, faixa: true
```

```text
AMBIENTE veio "". Rode com --dart-define-from-file=ambientes/ensaio.json
```

Repare na escolha: sem configuração, ele **para**. A tentação é pôr produção como padrão. Então, um dia, alguém roda o projeto sem pensar, testa o botão de apagar, e o livro que some é de verdade.

### Nada de segredo ali

`String.fromEnvironment` grava o texto dentro do aplicativo. Qualquer pessoa consegue lê-lo. O arquivo serve para endereços e identificadores públicos. Chave secreta fica no [servidor](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-flutter). Se o arquivo só tem o que é público, ele pode ir para o Git, e o time inteiro usa o mesmo.

## Quando o flavor faz falta

Você precisa dele quando o **sistema** deve enxergar aplicativos diferentes:

- ter o de ensaio e o de produção **instalados juntos**;
- nome e ícone próprios, para não abrir o errado;
- um projeto separado do Firebase para cada um;
- marcas diferentes a partir do mesmo código.

### Android

No `build.gradle.kts`, depois do `defaultConfig`:

```kotlin android/app/build.gradle.kts
flavorDimensions += "ambiente"
productFlavors {
    create("ensaio") {
        dimension = "ambiente"
        applicationIdSuffix = ".ensaio"
        versionNameSuffix = "-ensaio"
    }
    create("producao") {
        dimension = "ambiente"
    }
}
```

O de ensaio vira `br.com.sebinho.app.ensaio`: outro aplicativo, para o Android. O nome fica em um arquivo por sabor, e o `AndroidManifest.xml` aponta para `@string/app_name`:

```arvore
android/app/src
  main
    AndroidManifest.xml  # android:label="@string/app_name"
  ensaio/res
    values/strings.xml  # Sebinho Ensaio
    mipmap-xxxhdpi/ic_launcher.png
  producao/res
    values/strings.xml  # Sebinho
    mipmap-xxxhdpi/ic_launcher.png
```

Muito tutorial antigo cria o nome com `resValue`, direto no Gradle. A partir da versão 9 do plugin do Android, usada nos projetos novos, isso falha de fábrica. Use o `strings.xml`.

Para os ícones, o `flutter_launcher_icons` aceita um arquivo por sabor, com o nome `flutter_launcher_icons-ensaio.yaml`.

### iOS e macOS

O Xcode não tem a palavra flavor. O equivalente é um **esquema** (*scheme*) com três **configurações**: `Debug-ensaio`, `Profile-ensaio` e `Release-ensaio`. O roteiro, no Xcode:

**Criar o sabor no Xcode**

```fluxo
Em Product, Scheme, New Scheme, crie o esquema ensaio e deixe-o compartilhado.
No projeto Runner, aba Info, duplique Debug, Profile e Release com o final -ensaio.
Em Manage Schemes, ligue cada ação do esquema à configuração -ensaio.
Em Build Settings, dê a cada configuração o seu Product Bundle Identifier.
Repita para producao.
```

O nome do sabor vai em **minúsculas** e igual ao do Android. Se o esquema não for compartilhado, ele só existe no seu computador, e o CI não o encontra.

### Windows e Linux

O Flutter 3.50 aceita `--flavor` também nos dois. As pastas de saída ficam separadas, e `appFlavor` funciona sem configurar nada. Nome da janela e ícone por sabor pedem ajuste no CMake.

## Juntar os dois

O flavor cuida da roupa, e o arquivo cuida da configuração. O comando leva os dois:

```bash
flutter run --flavor ensaio --dart-define-from-file=ambientes/ensaio.json
flutter build appbundle --flavor producao --dart-define-from-file=ambientes/producao.json
```

Aqui mora um risco novo: **errar o par**. O aplicativo vestido de ensaio falando com a produção. O Flutter conta qual sabor foi usado, na constante `appFlavor`, e dá para conferir:

```dart
import 'package:flutter/services.dart' show appFlavor;

import 'configuracao.dart';

void conferirPar(Configuracao c) {
  final sabor = appFlavor; // nulo quando não se usou --flavor
  if (sabor != null && sabor != c.ambiente.name) {
    throw StateError('sabor $sabor com configuração de ${c.ambiente.name}');
  }
}
```

E ninguém precisa decorar os comandos. O editor os guarda:

```json .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Sebinho ensaio",
      "request": "launch",
      "type": "dart",
      "args": [
        "--flavor", "ensaio",
        "--dart-define-from-file=ambientes/ensaio.json"
      ]
    }
  ]
}
```

No `pubspec.yaml`, `default-flavor: ensaio` diz qual usar quando ninguém escolhe. Escolha o **menos** perigoso.

## Uma faixa que não deixa dúvida

Uma tira colorida no canto resolve a pergunta "em qual eu estou?":

```dart
import 'package:material_ui/material_ui.dart';

import 'configuracao.dart';

class FaixaDoAmbiente extends StatelessWidget {
  const FaixaDoAmbiente({super.key, required this.conf, required this.child});

  final Configuracao conf;
  final Widget child;

  @override
  Widget build(BuildContext context) => conf.mostrarFaixa
      ? Banner(
          message: conf.ambiente.name,
          location: BannerLocation.topStart,
          color: const Color(0xFF8A1C1C),
          child: child,
        )
      : child;
}
```

Ponha-a no `builder` do `MaterialApp`, e ela aparece em toda tela.

## Arquivos só de um sabor

Um recurso pesado de ensaio não precisa ir para a loja:

```yaml pubspec.yaml
flutter:
  default-flavor: ensaio
  assets:
    - assets/capas/
    - path: assets/dados_de_ensaio/
      flavors:
        - ensaio
```

## Qual ferramenta para qual pergunta?

| Pergunta | Ferramenta |
| --- | --- |
| Para qual servidor aponta? | `--dart-define-from-file` |
| Como convivem no mesmo celular? | flavor |
| Esta novidade está ligada para esta pessoa? | [feature flag](/conceitos/feature-flags-no-flutter) |
| É a versão lenta, de depuração? | modo debug, profile ou release |

A última confunde. **Modo** e **ambiente** são coisas separadas. O time precisa de uma versão *release* apontando para o ensaio: é ela que vai para os testadores.

- [ ] Sem configuração, o aplicativo para e diz o que falta
- [ ] Nome e ícone de ensaio são diferentes à primeira vista
- [ ] Nenhum arquivo de ambiente guarda segredo
- [ ] O sabor e o ambiente são conferidos na abertura
- [ ] Apagar dados em ensaio não toca a produção

> [!sim] Quando usar
>
> O arquivo de ambiente, desde que exista um segundo servidor. O flavor, quando o time quer os dois aplicativos instalados ou há um Firebase para cada um.

> [!nao] Quando não usar
>
> Um sabor para cada cliente com regras diferentes por dentro. Isso vira uma floresta de "se for tal cliente". Prefira configuração vinda do servidor.

> [!atencao] Resumindo
>
> Uma máquina só, com alavancas. Pinte cada bico de uma cor, confira o par antes de servir, e faça a máquina parar quando ninguém escolheu o sabor.
