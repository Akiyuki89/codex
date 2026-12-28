> [!definicao]
>
> **Arquitetura limpa** é organizar o código para que a regra do negócio não dependa de ferramenta. No Garimpo isso rende três coisas concretas. A fila de um livro roda **igual** no servidor e nos testes. A busca é a mesma no celular e no navegador. E a caixa de pedidos pode ser morta milhares de vezes em uma prova, sem nenhum celular na mesa.

> [!analogia] O navio e as portas estanques
>
> Um navio grande é dividido em **compartimentos**. Se a água entra em um, a porta estanque fecha, e os outros seguem secos. O casco não é mais forte por isso: o que muda é até onde o estrago vai. Mas a divisão só vale se **ninguém deixar a porta aberta** com um calço. Por isso há um painel na ponte, com uma luz para cada porta. Pacotes são os compartimentos. O nosso vigia é o painel.

```animacao
portas-estanques-fl
```

## Quem conhece quem

| Pacote | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `regras` | Quem fica com o livro? O que é uma palavra? | Ninguém |
| `acervo` | Quais livros têm estas palavras? | As regras |
| `aplicacao` | Em que ordem as coisas acontecem? | Regras e acervo |
| `dados` | Com que disco e com que rede? | Regras e aplicação |
| `servidor` | Quem pediu primeiro? Quem é você? | Regras e acervo |
| `app` | Como a pessoa vê e toca? | Todos, menos o servidor |
| `provas` | Funciona mesmo, com tudo junto? | Todos, menos o `app` |

```ramos
O que cada pacote usa por dentro
app
  aplicacao
    regras
    acervo
  dados
    aplicacao
servidor
  regras
  acervo
```

Repare em `dados`. A aplicação **não** o conhece. É ele que conhece a aplicação, para cumprir o que ela pediu. Essa inversão é o coração da [regra da dependência](/conceitos/a-regra-da-dependencia-no-flutter).

## As portas

Uma **porta** é uma interface que descreve uma necessidade. A aplicação precisa guardar arquivos, falar com a central e guardar uma ficha de acesso. Como isso é feito não é assunto dela.

```yaml pacotes/aplicacao/pubspec.yaml
name: aplicacao
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace

dependencies:
  acervo: any
  crypto: ^3.0.8
  regras: any

dev_dependencies:
  fake_async: ^1.3.3
  test: ^1.32.0
```

```dart pacotes/aplicacao/lib/aplicacao.dart
/// O que o aplicativo faz, sem saber em que tela, em que disco nem em que rede.
library;

export 'src/acervo_local.dart';
export 'src/carteiro.dart';
export 'src/meus_pedidos.dart';
export 'src/portas.dart';
```

```dart pacotes/aplicacao/lib/src/portas.dart
import 'dart:typed_data';

import 'package:regras/regras.dart';

/// Um lugar para guardar arquivos pequenos. Promessa: depois de [gravar], ou o
/// arquivo novo está inteiro, ou o antigo continua lá. Nunca metade.
abstract interface class Guarda {
  Future<Uint8List?> ler(String nome);
  Future<void> gravar(String nome, Uint8List bytes);
}

/// Outra janela já está usando os arquivos. Duas ao mesmo tempo apagariam os
/// pedidos uma da outra.
class JaAberto implements Exception {
  const JaAberto();
}

/// O que o servidor tem para baixar.
typedef Arquivo = ({String nome, int bytes, String sha256});
typedef Manifesto = ({int base, int edicao, Arquivo arquivoDaBase, Arquivo? novidades});

/// O que o servidor respondeu sobre um pedido. [id] pode ser outro: o de um
/// pedido que a mesma pessoa já tinha feito em outro aparelho.
typedef Resposta = ({String id, Situacao situacao, int naFrente, DateTime? ate});

abstract interface class Central {
  Future<Manifesto> manifesto();
  Future<Uint8List> baixar(Arquivo arquivo);

  /// As duas podem ser repetidas à vontade: o resultado é o mesmo.
  Future<Resposta> pedir(String id, int codigo);
  Future<Resposta> desistir(String id, int codigo);
}

/// Entrar sem senha: um código de seis números chega por e-mail.
abstract interface class Portaria {
  Future<void> pedirCodigo(String email);
  Future<void> entrar(String email, String codigo);
}

/// Onde a ficha de acesso mora: o cofre do sistema, e não um arquivo comum.
abstract interface class Cofre {
  Future<String?> ler();
  Future<void> guardar(String? ficha);
}

/// Não deu para falar com o servidor. Vale tentar de novo, com o mesmo pedido.
class SemResposta implements Exception {
  const SemResposta(this.motivo);
  final String motivo;
  @override
  String toString() => 'sem resposta: $motivo';
}

/// O servidor entendeu e disse não. Repetir não muda a resposta.
class Recusado implements Exception {
  const Recusado(this.motivo);
  final String motivo;
  @override
  String toString() => motivo;
}

/// Falta entrar com o e-mail, ou a entrada venceu.
class PrecisaEntrar implements Exception {
  const PrecisaEntrar();
}
```

O que olhar:

- **As promessas nos comentários.** “Nunca metade” não cabe no tipo `Future<void>`, mas quem implementa precisa cumprir. Promessa sem teste vira desejo: esta tem um, logo abaixo.
- **`SemResposta` e `Recusado`.** São dois jeitos bem diferentes de uma viagem falhar. No primeiro, vale repetir. No segundo, repetir não muda nada. Toda a lógica de tentar de novo se apoia nessa divisão. O terceiro aviso, `PrecisaEntrar`, só pede que a pessoa se identifique.
- **`acervo: any`.** Dentro do workspace, o pacote vem da pasta ao lado. O `any` não busca nada na internet.

## Um caso de uso

`AcervoLocal` mantém os livros do aparelho em dia. Leia sem pensar em rede nem em arquivo: ele só conversa com as portas.

```dart pacotes/aplicacao/lib/src/acervo_local.dart
import 'dart:typed_data';

import 'package:acervo/acervo.dart';
import 'package:crypto/crypto.dart';

import 'portas.dart';

/// Mantém o acervo do aparelho: abre o que está guardado e busca o que mudou.
class AcervoLocal {
  AcervoLocal(this._guarda, this._central);

  final Guarda _guarda;
  final Central _central;

  Estante? estante;

  /// Abre sem rede. Um arquivo estragado é tratado como arquivo que falta.
  Future<Estante?> abrir() async {
    final base = await _lerIndice('base');
    if (base == null) return null;
    return estante = Estante(base, await _lerIndice('novidades'));
  }

  Future<Indice?> _lerIndice(String nome) async {
    final bytes = await _guarda.ler(nome);
    if (bytes == null) return null;
    try {
      return Indice.abrir(bytes);
    } on FormatException {
      return null;
    }
  }

  /// Devolve true se algo mudou. Grava a base antes das novidades: se o
  /// aplicativo morrer entre as duas, a [Estante] ignora novidades da base velha.
  Future<bool> atualizar() async {
    final m = await _central.manifesto();
    final atual = estante;
    if (atual != null && atual.base.edicao == m.base && atual.edicao == m.edicao) {
      return false;
    }
    var base = atual?.base;
    if (base == null || base.edicao != m.base) {
      base = await _baixarEGravar('base', m.arquivoDaBase);
    }
    final novidades = switch (m.novidades) {
      final arquivo? => await _baixarEGravar('novidades', arquivo),
      null => null,
    };
    estante = Estante(base, novidades);
    return true;
  }

  Future<Indice> _baixarEGravar(String nome, Arquivo arquivo) async {
    final bytes = await _central.baixar(arquivo);
    _conferir(bytes, arquivo);
    final indice = Indice.abrir(bytes); // só grava o que consegue abrir
    await _guarda.gravar(nome, bytes);
    return indice;
  }

  void _conferir(Uint8List bytes, Arquivo a) {
    if (bytes.length != a.bytes || sha256.convert(bytes).toString() != a.sha256) {
      throw SemResposta('${a.nome} chegou diferente do combinado');
    }
  }
}
```

O que olhar:

- **A ordem das gravações.** Primeiro a base, depois as novidades. Se o aplicativo morrer entre as duas, sobra uma base nova com novidades velhas, e a busca sabe ignorá-las.
- **Conferir antes de gravar.** O manifesto diz o tamanho e o **resumo SHA-256** do arquivo, uma impressão digital dos bytes. Arquivo diferente do combinado não chega ao disco.
- **Arquivo estragado é arquivo que falta.** O aplicativo baixa outro, sem tela de erro.

## Cumprir a promessa no disco

Gravar por cima parece inofensivo. Só que gravar 2,4 MB leva um tempo, e o aplicativo pode morrer no meio. A cura é escrever em um arquivo **ao lado** e trocar o nome no fim:

```dart pacotes/dados/lib/src/guarda_em_pasta.dart
import 'dart:io';
import 'dart:typed_data';

import 'package:aplicacao/aplicacao.dart';

/// Tranca a pasta enquanto o programa viver. O sistema solta a tranca sozinho no
/// fim do programa, mesmo que ele tenha morrido.
Future<Guarda> abrirGuarda(Future<String> Function() pasta) async {
  final onde = await Directory(await pasta()).create(recursive: true);
  final tranca = await File('${onde.path}/tranca').open(mode: FileMode.write);
  try {
    await tranca.lock();
  } on FileSystemException {
    throw const JaAberto();
  }
  return GuardaEmPasta(onde, tranca);
}

class GuardaEmPasta implements Guarda {
  const GuardaEmPasta(this._pasta, this.tranca);
  final Directory _pasta;
  final RandomAccessFile tranca; // guardada aqui para ninguém a fechar antes da hora

  @override
  Future<Uint8List?> ler(String nome) async {
    final arquivo = File('${_pasta.path}/$nome');
    return await arquivo.exists() ? arquivo.readAsBytes() : null;
  }

  /// Escreve ao lado e troca o nome no fim. Trocar o nome é um passo só para o
  /// sistema: quem abrir o arquivo vê o antigo ou o novo.
  @override
  Future<void> gravar(String nome, Uint8List bytes) async {
    final novo = File('${_pasta.path}/$nome.novo');
    await novo.writeAsBytes(bytes, flush: true); // só segue depois de chegar ao disco
    await novo.rename('${_pasta.path}/$nome');
  }
}
```

A **tranca** resolve outro problema: duas janelas abertas no computador. Cada uma teria a sua lista de pedidos na memória, e a última a gravar apagaria os da outra.

A promessa foi testada com morte de verdade. Um processo grava sem parar, e outro o mata com `SIGKILL`, o sinal que nenhum programa consegue recusar:

```text provas: 200 mortes para cada jeito
por cima: 200 mortes, 19 arquivos estragados
nosso: 200 mortes, 0 arquivos estragados
```

Quase um em cada dez. O programa está no [último artigo](/conceitos/garimpo-com-flutter-desempenho-e-entrega). Ele prova a morte do **processo**. Queda de energia é outra história, e não a testamos: o `flush` pede que os bytes cheguem ao disco, mas alguns discos mentem.

## A montagem

Alguém precisa escolher as peças. É este arquivo, e só ele:

```dart app/lib/montagem.dart
import 'package:aplicacao/aplicacao.dart';
import 'package:dados/dados.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';

import 'busca.dart';

const _servidor = String.fromEnvironment('SERVIDOR');

/// Tudo o que as telas usam, já ligado ao disco e à rede.
typedef Pecas = ({Busca busca, MeusPedidos meus, Portaria portaria});

/// O único lugar que sabe quais peças são de verdade.
Future<Pecas> montarPecas() async {
  // Na web, o servidor é o mesmo endereço de onde o aplicativo veio.
  final endereco = Uri.parse(_servidor.isEmpty && kIsWeb ? Uri.base.origin : _servidor);
  final guarda = await abrirGuarda(() async => '${(await getApplicationSupportDirectory()).path}/garimpo');
  final central = CentralNaRede(http.Client(), endereco, const CofreDoSistema());
  final meus = MeusPedidos(guarda, central);
  await meus.abrir();
  return (busca: Busca(AcervoLocal(guarda, central)), meus: meus, portaria: central);
}

/// Keychain no iPhone e no Mac, Keystore no Android, libsecret no Linux, DPAPI no Windows.
class CofreDoSistema implements Cofre {
  const CofreDoSistema();
  static const _cofre = FlutterSecureStorage();

  @override
  Future<String?> ler() => _cofre.read(key: 'ficha');

  @override
  Future<void> guardar(String? ficha) =>
      ficha == null ? _cofre.delete(key: 'ficha') : _cofre.write(key: 'ficha', value: ficha);
}
```

E o começo do aplicativo, que só recebe o que ficou pronto:

```dart app/lib/main.dart
import 'package:aplicacao/aplicacao.dart';
import 'package:material_ui/material_ui.dart';

import 'montagem.dart';
import 'tela_do_acervo.dart';

void main() {
  runApp(Garimpo(montarPecas()));
}

class Garimpo extends StatelessWidget {
  const Garimpo(this.pecas, {super.key});
  final Future<Pecas> pecas;

  ThemeData _tema(Brightness brilho) => ThemeData(
    colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xff7a4a1e), brightness: brilho),
  );

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Garimpo',
    theme: _tema(Brightness.light),
    darkTheme: _tema(Brightness.dark),
    localizationsDelegates: GlobalMaterialLocalizations.delegates,
    supportedLocales: const [Locale('pt', 'BR')],
    home: FutureBuilder(
      future: pecas,
      builder: (context, s) => switch (s) {
        AsyncSnapshot(data: final p?) => TelaDoAcervo(busca: p.busca, meus: p.meus, portaria: p.portaria),
        AsyncSnapshot(error: JaAberto()) => const _Aviso('O Garimpo já está aberto em outra janela.'),
        AsyncSnapshot(error: _?) => const _Aviso('Não deu para abrir os arquivos do aplicativo.'),
        _ => const Scaffold(),
      },
    ),
  );
}

class _Aviso extends StatelessWidget {
  const _Aviso(this.texto);
  final String texto;
  @override
  Widget build(BuildContext context) =>
      Scaffold(body: Center(child: Text(texto, textAlign: TextAlign.center)));
}
```

Sem pacote de injeção: um `record` com três peças, passado pelo construtor. Quando a montagem passar de uma tela, vale olhar as [outras formas](/conceitos/injecao-de-dependencia-no-flutter).

## Os vigias

Desenho de camadas em um quadro dura até a primeira sexta-feira com pressa. Aqui, dois programas vigiam.

O primeiro é o **analisador**. Pusemos nas regras, de propósito, um arquivo que importa o acervo:

```text dart analyze pacotes/regras
error - lib/src/torto.dart:1:8 - The imported package 'acervo' isn't a dependency of the
importing package. Try adding a dependency for 'acervo' in the 'pubspec.yaml' file.
- depend_on_referenced_packages
```

Note o conselho da mensagem: “acrescente no pubspec”. Quem está com pressa obedece, e o erro some. Por isso existe o segundo vigia, que lê os próprios `pubspec.yaml`:

```dart ferramentas/camadas.dart
import 'dart:io';

import 'package:yaml/yaml.dart';

/// Quem pode conhecer quem. Depender de algo fora desta lista é uma decisão de
/// arquitetura: muda aqui, à vista de quem revisa, e não escondida num pubspec.
const podeConhecer = {
  'pacotes/regras': <String>{},
  'pacotes/acervo': {'regras'},
  'pacotes/aplicacao': {'regras', 'acervo', 'crypto'},
  'pacotes/dados': {'regras', 'aplicacao', 'http', 'web'},
  'servidor': {'regras', 'acervo', 'crypto', 'shelf', 'shelf_router', 'shelf_static', 'sqlite3'},
  'app': {
    'regras', 'aplicacao', 'dados', 'http', //
    'flutter', 'flutter_secure_storage', 'material_ui', 'path_provider',
  },
};

void main() {
  final erros = <String>[];
  for (final MapEntry(key: pasta, value: permitidos) in podeConhecer.entries) {
    final pubspec = loadYaml(File('$pasta/pubspec.yaml').readAsStringSync()) as YamlMap;
    final usa = (pubspec['dependencies'] as YamlMap?)?.keys.cast<String>() ?? const <String>[];
    for (final nome in usa.where((n) => !permitidos.contains(n))) {
      erros.add('$pasta não pode depender de $nome');
    }
  }
  // Dentro do aplicativo, só a montagem conhece o disco e a rede.
  for (final f in Directory('app/lib').listSync(recursive: true).whereType<File>()) {
    if (f.path.endsWith('montagem.dart')) continue;
    if (f.readAsStringSync().contains('package:dados/')) {
      erros.add('${f.path} importa dados: só montagem.dart pode');
    }
  }
  erros.forEach(stderr.writeln);
  if (erros.isNotEmpty) exit(1);
  print('camadas em ordem: ${podeConhecer.length} pacotes conferidos');
}
```

```text dart run ferramentas/camadas.dart
pacotes/regras não pode depender de acervo
```

Ele termina com código 1, e a [integração contínua](/conceitos/ci-cd-para-flutter) para ali. Mudar a arquitetura continua possível. Só não dá mais para mudá-la **sem que apareça na revisão**.

> [!nao] Confiar que o workspace barra a importação
>
> Em um workspace, todos os pacotes ficam visíveis uns para os outros, e a importação proibida **compila e roda**. Quem reprova é o analisador, e só porque ligamos a regra como erro.

> [!atencao] Quanto custa
>
> Sete `pubspec.yaml`, arquivos de porta e alguns saltos a mais para seguir uma chamada. Em um aplicativo de três telas, [pastas](/conceitos/pastas-por-funcionalidade-no-flutter) resolvem. Aqui os pacotes se pagam porque o servidor usa dois deles.
