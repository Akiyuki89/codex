> [!definicao]
>
> No `pubspec.yaml` há uma linha com duas informações. O **nome da versão** (`1.4.0`) é o que as pessoas veem. O **número de build** (`57`), depois do sinal de mais, é um contador para as lojas saberem qual arquivo é mais novo.

> [!analogia] A edição e a tiragem
>
> Na capa do livro está escrito **3ª edição**. Lá dentro, em letra miúda, há um número de **tiragem**: cada vez que a gráfica liga a máquina, ele sobe um. Se uma tiragem sai com a capa torta e vai para o lixo, a seguinte usa o número **seguinte**. O leitor escolhe pela edição. A gráfica se entende pela tiragem.

```animacao
edicao-e-tiragem-fl
```

## Uma linha, todos os sistemas

```yaml pubspec.yaml
version: 1.4.0+57
```

Ao compilar, o Flutter reparte os dois pedaços:

| Sistema | `1.4.0` vira | `57` vira |
| --- | --- | --- |
| Android | `versionName` | `versionCode` |
| iOS e macOS | `CFBundleShortVersionString` | `CFBundleVersion` |
| Windows | versão do `.exe` | quarto número da versão do `.exe` |
| Web | `version` em `version.json` | `build_number` em `version.json` |

Por isso, **não mexa** nos campos nativos à mão. Eles apontam para o `pubspec.yaml`.

## Quando subir cada um

O nome segue o [versionamento semântico](/conceitos/pubspec-yaml-e-os-pacotes-no-flutter), adaptado para quem usa em vez de quem programa:

| Mudou | De | Para |
| --- | --- | --- |
| Só conserto | 1.4.0 | 1.4.1 |
| Novidade | 1.4.1 | 1.5.0 |
| O aplicativo virou outro | 1.5.0 | 2.0.0 |

O número de build **sempre sobe**, e nunca volta:

- As lojas recusam um número já usado. O arquivo rejeitado na revisão também gastou o dele.
- O Android se nega a instalar um número menor por cima de um maior.
- O maior valor que o Google Play aceita é **2100000000**. Quem usa a data como número, como `2026122801`, tem folga pequena: com mais um dígito, estoura.

Um contador comum, que sobe de um em um, dura a vida inteira.

## A armadilha do sufixo

É tentador escrever `1.4.0-beta.2`. O Android aceita qualquer texto no nome. A Apple só aceita números e pontos, e o Flutter **limpa** o que você escreveu. As regras abaixo são as da própria ferramenta:

```dart
String? nomeNoIos(String nome) {
  final limpo = nome.replaceAll(RegExp(r'[^\d\.]'), '');
  if (limpo.isEmpty) return null;
  final partes = limpo.split('.').where((p) => p.isNotEmpty).toList();
  while (partes.length < 3) {
    partes.add('0');
  }
  return partes.join('.');
}

int numeroNoAndroid(String build) {
  final n = int.tryParse(build.replaceAll(RegExp(r'[^\d]'), '')) ?? 0;
  return n < 1 ? 1 : n;
}

void main() {
  for (final nome in ['1.4.0', '1.4', '1.4.0-beta', '1.4.0-beta.2']) {
    print('nome ${nome.padRight(13)} no iOS: ${nomeNoIos(nome)}');
  }
  for (final build in ['57', '57.1', 'x']) {
    print('build ${build.padRight(12)} no Android: ${numeroNoAndroid(build)}');
  }
}
```

```text
nome 1.4.0         no iOS: 1.4.0
nome 1.4           no iOS: 1.4.0
nome 1.4.0-beta    no iOS: 1.4.0
nome 1.4.0-beta.2  no iOS: 1.4.0.2
build 57           no Android: 57
build 57.1         no Android: 571
build x            no Android: 1
```

Duas surpresas, sem nenhum aviso na tela:

- `-beta.2` virou um **quarto número**. A Apple trabalha com três.
- O build `57.1` virou **571**. O próximo, `58`, será menor, e o Google Play vai recusá-lo.

Use só números no `pubspec.yaml`. Quem marca que é teste é a [faixa de teste da loja](/conceitos/teste-interno-e-testflight-no-flutter), e não o nome da versão.

## Deixe a máquina contar

Dá para passar os valores no comando, por cima do que está no arquivo:

```bash
flutter build appbundle --build-name=1.4.0 --build-number=57
```

No [CI](/conceitos/ci-cd-para-flutter), use o contador das rodadas. Ele sobe um a cada rodada. Só o botão de rodar de novo repete o número: se o envio já tinha acontecido, crie uma rodada nova. Se o aplicativo já está no build 300, some uma base:

```yaml
- run: flutter build appbundle --build-number=$((300 + GITHUB_RUN_NUMBER))
```

No Android, um APK separado por processador ganha outro número: o Flutter soma mil vezes o código do processador. Seu build 57 aparece como 1057 ou 2057. Com o App Bundle, isso não acontece.

## Subir a versão sem errar

Um programa pequeno evita o esquecimento do número de build:

```dart tool/subir.dart
enum Parte { conserto, novidade, geracao }

final _linha = RegExp(r'^version: (\d+)\.(\d+)\.(\d+)\+(\d+)$', multiLine: true);

String subir(String pubspec, Parte parte) {
  final m = _linha.firstMatch(pubspec);
  if (m == null) {
    throw const FormatException('esperava uma linha como version: 1.4.0+57');
  }
  final [a, b, c, build] = [for (var i = 1; i <= 4; i++) int.parse(m[i]!)];
  final nome = switch (parte) {
    Parte.conserto => '$a.$b.${c + 1}',
    Parte.novidade => '$a.${b + 1}.0',
    Parte.geracao => '${a + 1}.0.0',
  };
  return pubspec.replaceFirst(_linha, 'version: $nome+${build + 1}');
}

void main() {
  const pubspec = 'name: sebinho\nversion: 1.4.0+57\n';
  for (final parte in Parte.values) {
    print('${parte.name.padRight(9)} ${subir(pubspec, parte).split('\n')[1]}');
  }
  try {
    subir('version: 1.4.0-beta', Parte.conserto);
  } on FormatException catch (e) {
    print(e.message);
  }
}
```

```text
conserto  version: 1.4.1+58
novidade  version: 1.5.0+58
geracao   version: 2.0.0+58
esperava uma linha como version: 1.4.0+57
```

Ele recusa o sufixo, em vez de deixar a surpresa para a loja.

## Mostrar a versão na tela

Quando alguém pede ajuda, a primeira pergunta é "qual versão você tem?". Ponha a resposta na tela de ajustes, com o pacote `package_info_plus`:

```dart
import 'package:material_ui/material_ui.dart';
import 'package:package_info_plus/package_info_plus.dart';

class LinhaDaVersao extends StatefulWidget {
  const LinhaDaVersao({super.key});

  @override
  State<LinhaDaVersao> createState() => _LinhaDaVersaoState();
}

class _LinhaDaVersaoState extends State<LinhaDaVersao> {
  // Guardado aqui, para não pedir de novo a cada build.
  late final Future<PackageInfo> _info = PackageInfo.fromPlatform();

  @override
  Widget build(BuildContext context) => FutureBuilder(
    future: _info,
    builder: (context, foto) {
      final info = foto.data;
      return SelectableText(
        info == null ? '' : 'Versão ${info.version} (${info.buildNumber})',
      );
    },
  );
}
```

É um `SelectableText` para a pessoa poder copiar e colar na mensagem.

## A versão velha demais

Quem não atualiza continua chamando o servidor do jeito antigo, por anos. Um dia esse jeito acaba. O aplicativo precisa saber dizer "atualize", e esse código só ajuda se já estiver **dentro** da versão velha. Ponha-o na primeira.

O servidor informa a menor versão aceita. O aplicativo compara:

```dart
int compararVersoes(String a, String b) {
  List<int> partes(String v) => v.split('.').map(int.parse).toList();
  final pa = partes(a), pb = partes(b);
  for (var i = 0; i < 3; i++) {
    final diferenca = pa[i].compareTo(pb[i]);
    if (diferenca != 0) return diferenca;
  }
  return 0;
}

enum Aviso { nenhum, sugerir, obrigar }

Aviso avisar({required String minha, required String minima, required String ultima}) {
  if (compararVersoes(minha, minima) < 0) return Aviso.obrigar;
  if (compararVersoes(minha, ultima) < 0) return Aviso.sugerir;
  return Aviso.nenhum;
}

void main() {
  print('como texto:  ${'1.10.0'.compareTo('1.9.0') < 0 ? '1.10 é mais velha' : 'certo'}');
  print('como número: ${compararVersoes('1.10.0', '1.9.0') > 0 ? '1.10 é mais nova' : 'errado'}');
  for (final minha in ['1.2.0', '1.9.0', '1.10.0']) {
    print('$minha: ${avisar(minha: minha, minima: '1.3.0', ultima: '1.10.0').name}');
  }
}
```

```text
como texto:  1.10 é mais velha
como número: 1.10 é mais nova
1.2.0: obrigar
1.9.0: sugerir
1.10.0: nenhum
```

Cuidado com o **obrigar**. Ele tranca a pessoa para fora: use só quando a versão velha não funciona mais ou tem falha de segurança. E confirme antes que a nova já chegou a **todas** as lojas e países. Pedir uma atualização que ainda não existe é pior do que não pedir.

No Android, o Google Play tem um caminho pronto, as *in-app updates*: ele baixa a versão nova sem sair do aplicativo, em segundo plano ou bloqueando a tela.

## O que mudou

Guarde um arquivo `CHANGELOG.md` com uma frase por mudança, escrita para quem usa. "Agora dá para renovar pela tela inicial" serve para a loja. "Refatora o repositório" não serve para ninguém fora do time. No Google Play, as notas da versão cabem em 500 letras por idioma.

- [ ] O build subiu desde o último envio, mesmo o que falhou
- [ ] Não há letras na linha `version`
- [ ] A versão aparece na tela de ajustes
- [ ] A primeira versão publicada já sabe avisar que ficou velha
- [ ] Cada versão publicada tem uma marca (*tag*) no Git

> [!sim] Quando usar
>
> O contador automático, assim que houver mais de uma pessoa ou um CI. O aviso de versão velha, antes da primeira publicação.

> [!nao] Quando não usar
>
> Subir a geração, de 1 para 2, por propaganda. Quem usa não liga, e o time perde o sentido do número.

> [!atencao] Resumindo
>
> A edição é para o leitor, e a tiragem é para a gráfica. A tiragem sobe até quando a impressão vai para o lixo.
