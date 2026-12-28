> [!definicao]
>
> Falta provar duas coisas: que o projeto **aguenta o pior dia** e que ele é **leve**. Para a primeira, provocamos desastres e conferimos se todos contam a mesma história no fim. Para a segunda, cronometramos o nosso jeito contra o jeito ingênuo, na mesma máquina, com o mesmo acervo.

> [!analogia] O corante no encanamento
>
> A conta de água veio alta, e nenhum cano parece molhado. O encanador não quebra a parede: põe **corante** na caixa e vai ver onde aparece a mancha. Se ele jogar corante e **nenhuma** mancha surgir em um cano que sabe estar furado, o problema é outro: ele não está olhando o lugar certo. Defeito plantado é corante. Ele não testa o cano. Testa quem está olhando.

```animacao
corante-no-cano-fl
```

## Um acervo inventado

Para medir, o acervo precisa ser sempre o mesmo, e nenhum sebo nos emprestou o seu. Estes livros têm nomes feitos de sílabas, poucos títulos com muitas cópias e palavras que se repetem de forma desigual, como nos de verdade.

```yaml provas/pubspec.yaml
name: provas
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace

dependencies:
  acervo: any
  aplicacao: any
  dados: any
  http: ^1.7.0
  regras: any
  servidor: any
  sqlite3: ^3.9.4

dev_dependencies:
  test: ^1.32.0
```

```dart provas/lib/inventado.dart
import 'dart:math';

import 'package:regras/regras.dart';

const _nomes = [
  'Ana', 'Antônio', 'Bruna', 'Carlos', 'Cecília', 'Clarice', 'Davi', 'Elza', 'Érico', 'Fátima', //
  'Gabriel', 'Helena', 'Inês', 'João', 'José', 'Júlia', 'Lúcia', 'Luís', 'Marçal', 'Maria',
  'Mário', 'Nélida', 'Olívia', 'Paulo', 'Raquel', 'Rubem', 'Sebastião', 'Tomás', 'Vera', 'Zélia',
];
const _silabas = [
  'ba', 'be', 'bra', 'ca', 'ção', 'ce', 'cri', 'da', 'de', 'do', 'en', 'es', 'fa', 'fi', 'ga', //
  'gra', 'já', 'la', 'lei', 'li', 'lo', 'ma', 'mé', 'mi', 'mun', 'na', 'ne', 'no', 'pa', 'pe',
  'pra', 'ra', 're', 'ri', 'ro', 'sa', 'ser', 'só', 'ta', 'té', 'ti', 'tra', 'tu', 'va', 'vi', 'zé',
];
const _miudas = ['a', 'o', 'de', 'da', 'do', 'e', 'em', 'sem', 'para', 'um'];

/// Um acervo inventado, sempre igual para a mesma [semente]: nomes de gente comuns,
/// palavras feitas de sílabas, e poucos títulos com muitas cópias, como em todo sebo.
List<Exemplar> inventarAcervo(int quantos, {int semente = 7, int primeiroCodigo = 1000}) {
  final sorte = Random(semente);
  // Poucas palavras aparecem muito, e muitas aparecem quase nunca.
  int raro(int n) => (n * pow(sorte.nextDouble(), 3)).floor();
  String palavra() {
    final p = [for (var i = 0; i < 2 + sorte.nextInt(3); i++) _silabas[sorte.nextInt(_silabas.length)]].join();
    return p[0].toUpperCase() + p.substring(1);
  }

  final vocabulario = [for (var i = 0; i < 14000; i++) palavra()];
  final autores = [
    for (var i = 0; i < 6000; i++)
      '${_nomes[sorte.nextInt(_nomes.length)]} ${vocabulario[sorte.nextInt(14000)]}',
  ];
  final obras = [
    for (var i = 0; i < quantos ~/ 2; i++)
      (
        titulo: [
          for (var k = 0; k < 1 + sorte.nextInt(3); k++) ...[
            if (k > 0) _miudas[sorte.nextInt(_miudas.length)],
            vocabulario[raro(14000)],
          ],
        ].join(' '),
        autor: autores[raro(6000)],
        ano: 1890 + sorte.nextInt(135),
      ),
  ];
  return [
    for (var i = 0; i < quantos; i++)
      () {
        final obra = obras[raro(obras.length)];
        return Exemplar(
          codigo: primeiroCodigo + i * 3,
          titulo: obra.titulo,
          autor: obra.autor,
          casa: 'Sebo ${1 + sorte.nextInt(30)}',
          ano: obra.ano,
        );
      }(),
  ]..shuffle(sorte);
}
```

## O caos

São 40 pessoas, cada uma com dois aparelhos, disputando 12 livros por vinte segundos. A rede é ruim de propósito:

```dart provas/bin/caos.dart
class RedeRuim extends http.BaseClient {
  final _boa = http.Client();
  static var ruim = true;
  static final atrasados = <Future<void>>[];

  @override
  Future<http.StreamedResponse> send(http.BaseRequest pedido) async {
    if (!ruim) return _boa.send(pedido);
    await espera(20);
    if (sorte.nextInt(100) < 15) {
      contar('pedidos perdidos na ida');
      throw http.ClientException('sumiu na ida');
    }
    if (pedido is http.Request && sorte.nextInt(100) < 10) {
      final copia = http.Request(pedido.method, pedido.url)..headers.addAll(pedido.headers);
      atrasados.add(espera(1500).then((_) => _boa.send(copia)).then((_) {
        contar('cópias atrasadas entregues');
      }, onError: (_) {}));
    }
    final resposta = await _boa.send(pedido);
    if (sorte.nextInt(100) < 15) {
      contar('respostas perdidas na volta');
      throw http.ClientException('sumiu na volta');
    }
    contar('viagens que deram certo');
    return resposta;
  }
}
```

Enquanto isso, o servidor é morto com `SIGKILL` a cada um ou dois segundos e religado. Os aparelhos também morrem no meio de entregas. Um vigia olha o banco de 20 em 20 milésimos. No fim, a rede volta, todos entregam o que falta, e as listas são comparadas uma a uma:

```text caos
  aparelhos mortos e religados      2743
  viagens que deram certo           13061
  pedidos perdidos na ida           3134
  respostas perdidas na volta       2199
  olhadas do vigia                  1095
  cópias atrasadas entregues        1538
  mortes do servidor (SIGKILL)      14
  pedidos no servidor               4532
livros com dois donos: 0
pedidos em que aparelho e servidor discordam: 0
pedidos vivos que ninguém fez ou ninguém vê: 0
pedidos vivos repetidos da mesma pessoa: 0
```

Os números de cima mudam a cada rodada. Os quatro zeros, não. Chegar a eles custou dois consertos: o `OSError` que derrubava o aplicativo, contado em [segurança](/conceitos/garimpo-com-flutter-seguranca), e o [pedido fantasma](/conceitos/garimpo-com-flutter-regras) da pessoa com dois aparelhos.

## A morte no meio da gravação

Este é o programa inteiro da prova do [artigo de arquitetura](/conceitos/garimpo-com-flutter-arquitetura):

```dart provas/bin/morte_ao_gravar.dart
import 'dart:io';
import 'dart:math';
import 'dart:typed_data';

import 'package:aplicacao/aplicacao.dart';
import 'package:dados/dados.dart';

const tamanho = 2400000; // perto do tamanho do acervo
const rodadas = 200;

/// O jeito ingênuo: escrever por cima.
class PorCima implements Guarda {
  const PorCima(this._pasta);
  final String _pasta;
  @override
  Future<Uint8List?> ler(String nome) => File('$_pasta/$nome').readAsBytes();
  @override
  Future<void> gravar(String nome, Uint8List bytes) =>
      File('$_pasta/$nome').writeAsBytes(bytes, flush: true);
}

/// Um filho grava sem parar. O pai o mata com o sinal que ninguém pode recusar,
/// num instante sorteado, e olha o que sobrou no disco.
Future<void> main(List<String> args) async {
  if (args case [final modo, final pasta]) {
    final Guarda guarda = modo == 'nosso' ? await abrirGuarda(() async => pasta) : PorCima(pasta);
    for (var i = 1; ; i++) {
      // Todos os bytes iguais ao número da vez: metade de uma e metade de outra se nota.
      await guarda.gravar('base', Uint8List(tamanho)..fillRange(0, tamanho, i & 255));
    }
  }
  final sorte = Random(7);
  for (final modo in ['por cima', 'nosso']) {
    final pasta = Directory.systemTemp.createTempSync('morte');
    var estragados = 0;
    for (var r = 0; r < rodadas; r++) {
      final arquivo = File('${pasta.path}/base')..writeAsBytesSync(Uint8List(tamanho));
      final filho = await Process.start(Platform.resolvedExecutable, [modo, pasta.path]);
      await Future<void>.delayed(Duration(milliseconds: 30 + sorte.nextInt(60)));
      filho.kill(ProcessSignal.sigkill);
      if (await filho.exitCode != -9) throw StateError('o filho saiu sozinho');
      final sobrou = arquivo.readAsBytesSync();
      if (sobrou.length != tamanho || sobrou.any((b) => b != sobrou[0])) estragados++;
    }
    print('$modo: $rodadas mortes, $estragados arquivos estragados');
    pasta.deleteSync(recursive: true);
  }
}
```

O truque é gravar um arquivo com **todos os bytes iguais**. Se houver dois valores dentro dele, é metade de uma gravação e metade de outra.

## Os testes pegam mesmo?

Plantamos doze defeitos, um por vez, e rodamos tudo:

| Defeito plantado | Quem pegou |
| --- | --- |
| Desistir de pedido desconhecido não deixa marca | As regras e o servidor |
| Segundo aparelho não deixa marca | As regras |
| O prazo vence um instante depois | **Só** o servidor |
| Luzes a mais no fim da fileira de bits | O acervo, a aplicação e o servidor |
| O pedido sai antes de estar no disco | **Ninguém** |
| Resposta velha vence o toque novo | A aplicação |
| `BEGIN` sem `IMMEDIATE` | A prova dos dois processos |
| Gravar por cima do arquivo | A prova da morte: 30 estragados |
| Código novo zera os erros | O servidor |
| Altura de linha fixa em 76 | A tela, com letra em 200% |
| Lista sem `itemExtent` | A tela |
| Regras dependem do `http` | O vigia das camadas |

Duas linhas ensinam mais que as outras. O teste das regras se chamava “vence no **minuto exato**”, e não testava o minuto exato: ele olhava um segundo antes e cinco dias depois. E ninguém olhava a ordem entre disco e rede. Escrevemos este, com um disco lento:

```dart pacotes/aplicacao/test/aplicacao_test.dart
test('nada vai para a rede antes de estar no disco', () async {
  guarda.demora = const Duration(milliseconds: 20);
  central.antes = () async => expect(guarda.arquivos, contains('pedidos'));
  meus.querer(7, 'Iracema').ignore();
  expect(await meus.entregar(), isTrue);
});
```

Agora os doze são pegos. São 49 testes: 42 em Dart puro e 7 de tela.

## A medida

A mediana é o valor do meio, e não se deixa levar por uma rodada azarada:

```dart provas/bin/medir_busca.dart
double mediana(void Function() f, {int vezes = 15}) {
  f();
  f();
  return ([for (var i = 0; i < vezes; i++) ms(f)]..sort())[vezes ~/ 2];
}
```

O programa foi compilado com `dart build cli`, como iria para produção. Notebook com Linux (WSL), 60 mil exemplares, 9.672 palavras diferentes:

| O que medimos | Ingênua | Nossa |
| --- | --- | --- |
| Abrir o acervo | 72 ms, lendo o JSON | menos de 0,01 ms |
| Memória com ele aberto | 67 MB | 2,6 MB |
| Procurar, a cada letra | 108 ms | 0,02 ms |
| Procurar, pior letra | 148 ms | 0,17 ms |
| Um dia de mudanças na rede | 1.254 KB, tudo de novo | 5 KB |
| Dois donos, em 2 mil disputas | 1.704 | 0 |
| Arquivos estragados, em 200 mortes | 19 | 0 |

Compare as **proporções**. Em outra hora, com a máquina ocupada, vários tempos dobraram, e a ordem entre eles não mudou. Em um celular simples, espere números maiores.

### O dia em que a medida travou o computador

Queríamos contar os widgets da versão ingênua com os 60 mil livros. O `flutter test` passou de **4 GB de memória** e travou a máquina inteira. O suspeito natural era o nosso aplicativo. Não era.

A versão ingênua punha os livros em uma `Column` dentro de uma área que rola. Ela monta **tudo**, apareça ou não. Repetimos com poucos livros e um teto de memória:

| Livros na `Column` | Widgets montados | Linhas |
| --- | --- | --- |
| 500 | 14.195 | 500 |
| 1.000 | 28.195 | 1.000 |
| 2.000 | 56.195 | 2.000 |

São 28 widgets por livro, todos vivos ao mesmo tempo. Com 60 mil livros, seriam 1,7 milhão.

Trocamos por `ListView.builder`, a cura conhecida, e o teste **estourou o teto** mesmo assim, ao pular para o fim:

| Livros no `ListView.builder` | Linhas montadas no pulo | Tempo |
| --- | --- | --- |
| 500 | 487 | 1,0 s |
| 1.000 | 987 | 2,3 s |
| 2.000 | 1.987 | 4,5 s |
| **60.000, com `itemExtent`** | **12** | **0,04 s** |

Sem altura conhecida, a lista só descobre onde está o último livro montando todos os anteriores. Quem arrasta a barra de rolagem até o fim faz exatamente isso. Os tempos são do modo de teste, mais lento que o aplicativo final. As contagens de linhas não dependem da máquina.

Ficaram duas lições. Meça a versão ruim com **poucos** itens e veja se ela cresce junto. E rode medidas com um teto, para o erro cair sozinho. No Linux:

```bash
systemd-run --user --scope -p MemoryMax=1500M flutter test -j 1
```

## O que não melhorou

1. **O download.** Com gzip, o nosso arquivo tem 1.348 KB, e o JSON, 1.254. O índice viaja junto e ocupa espaço. Ganhamos nas novidades de cada dia, e não na primeira vez.
2. **Digitar, contra o `ListView.builder` comum.** De 513 para 382 widgets. É menos, e ninguém sentiria.
3. **Contra o SQLite, a pessoa não percebe.** De 0,12 para 0,02 ms, quando um quadro dura 16. O índice próprio se justifica por outros motivos, contados no [artigo da busca](/conceitos/garimpo-com-flutter-busca).
4. **O pedido ficou mais lento.** Esperar o disco custa 0,34 ms no lugar de 0,03. Foi escolha: rápido e mentiroso não serve.

## Publicar o acervo

O servidor não edita livros. Ele recebe uma planilha e a transforma em arquivos que nunca mudam:

```dart servidor/lib/src/vitrine.dart
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:acervo/acervo.dart';
import 'package:crypto/crypto.dart';
import 'package:regras/regras.dart';

/// Os arquivos do acervo, prontos para baixar. Cada edição tem nomes novos, e um
/// arquivo publicado nunca muda: por isso o cache pode guardá-lo para sempre.
class Vitrine {
  Vitrine(this.pasta);
  final Directory pasta;

  /// Acima disso, vale mais publicar uma base nova do que carregar tanta novidade.
  static const parteQueCansa = 0.1;

  File _arquivo(String nome) => File('${pasta.path}/$nome');

  Map<String, Object?>? manifesto() {
    final m = _arquivo('manifesto.json');
    return m.existsSync() ? jsonDecode(m.readAsStringSync()) as Map<String, Object?> : null;
  }

  Estante? _estante;

  /// O acervo que está no ar. Reabre sozinho quando sai uma edição nova.
  Estante? estante() {
    final m = manifesto();
    if (m == null || m['edicao'] == _estante?.edicao) return _estante;
    Indice abrir(Object? a) =>
        Indice.abrir(gzipDecode(_arquivo('${(a! as Map<String, Object?>)['nome']}.gz').readAsBytesSync()));
    return _estante = Estante(
      abrir(m['arquivoDaBase']),
      m['novidades'] == null ? null : abrir(m['novidades']),
    );
  }

  static Uint8List gzipDecode(List<int> bytes) => Uint8List.fromList(gzip.decode(bytes));

  /// Publica [agora], o acervo inteiro, na ordem de importância.
  void publicar(List<Exemplar> agora) {
    pasta.createSync(recursive: true);
    final antes = manifesto();
    final edicao = (antes?['edicao'] as int? ?? 0) + 1;
    final base = estante()?.base;

    final entraram = <Exemplar>[];
    final sairam = <int>{if (base != null) for (var i = 0; i < base.total; i++) base.exemplar(i).codigo};
    for (final e in agora) {
      final p = base?.posicaoDe(e.codigo);
      if (p != null && _mesmo(base!.exemplar(p), e)) {
        sairam.remove(e.codigo);
      } else {
        entraram.add(e);
      }
    }
    final mudou = entraram.length + sairam.length;
    final Map<String, Object?> novo;
    if (base == null || mudou > base.total * parteQueCansa) {
      novo = {
        'base': edicao,
        'edicao': edicao,
        'arquivoDaBase': _escrever('base-$edicao.sebo', montar(agora, edicao: edicao)),
        'novidades': null,
      };
    } else {
      final arquivo = montar(entraram, edicao: edicao, base: base.edicao, sairam: sairam);
      novo = {
        ...antes!,
        'edicao': edicao,
        'novidades': _escrever('novidades-$edicao.sebo', arquivo),
      };
    }
    // Por último, e de uma vez: quem lê o manifesto encontra os arquivos dele.
    _arquivo('manifesto.novo')
      ..writeAsStringSync(jsonEncode(novo), flush: true)
      ..renameSync(_arquivo('manifesto.json').path);
  }

  Map<String, Object?> _escrever(String nome, Uint8List bytes) {
    _arquivo('$nome.gz').writeAsBytesSync(gzip.encode(bytes), flush: true);
    return {'nome': nome, 'bytes': bytes.length, 'sha256': sha256.convert(bytes).toString()};
  }

  bool _mesmo(Exemplar a, Exemplar b) =>
      a.titulo == b.titulo && a.autor == b.autor && a.casa == b.casa && a.ano == b.ano;
}
```

```dart servidor/bin/publicar.dart
import 'dart:convert';
import 'dart:io';

import 'package:regras/regras.dart';
import 'package:servidor/servidor.dart';

/// dart run servidor/bin/publicar.dart acervo.csv dados/acervo
/// Cada linha: codigo;titulo;autor;casa;ano, com o mais procurado no alto.
void main(List<String> args) {
  final [csv, pasta] = args;
  final livros = <Exemplar>[];
  for (final (i, linha) in const LineSplitter().convert(File(csv).readAsStringSync()).indexed) {
    if (linha.split(';') case [final codigo, final titulo, final autor, final casa, final ano]) {
      livros.add(
        Exemplar(
          codigo: int.parse(codigo),
          titulo: titulo.trim(),
          autor: autor.trim(),
          casa: casa.trim(),
          ano: int.parse(ano),
        ),
      );
    } else {
      stderr.writeln('linha ${i + 1}: esperava 5 colunas');
      exit(1);
    }
  }
  final vitrine = Vitrine(Directory(pasta))..publicar(livros);
  print(const JsonEncoder.withIndent('  ').convert(vitrine.manifesto()));
}
```

```bash
dart run servidor/bin/publicar.dart acervo.csv dados/acervo
```

O que olhar:

- **Cada edição tem nome novo.** Por isso o navegador e os proxies podem guardar o arquivo para sempre.
- **O manifesto muda por último, e de uma vez.** Quem o lê sempre encontra os arquivos que ele cita.
- **Passou de 10% de mudanças, sai uma base nova.** Quinze dias de novidades pesam 69 KB. Chega uma hora em que baixar tudo de novo é mais simples.

## A esteira

O servidor vira um programa pronto, com o SQLite junto. Isto nós rodamos:

```bash
cd servidor && dart build cli -t bin/servidor.dart -o build/servidor
SEGREDO=$(openssl rand -hex 32) build/servidor/bundle/bin/servidor
```

Já o arquivo abaixo **não foi executado**: pede um repositório no GitHub. Ele segue o que está no artigo de [integração contínua](/conceitos/ci-cd-para-flutter):

```yaml .github/workflows/garimpo.yaml
name: garimpo
on: [push, pull_request]
permissions:
  contents: read
jobs:
  conferir:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: 3.50.4 # a mesma do time
      - run: flutter pub get
      - run: dart analyze
      - run: dart run ferramentas/camadas.dart
      - run: for p in pacotes/* servidor; do (cd "$p" && dart test) || exit 1; done
      - run: cd app && flutter test -j 1
```

## Antes de publicar

- [ ] Rodar em um celular barato, com o acervo de verdade, e medir no [modo profile](/conceitos/modo-profile-e-aparelho-fraco-no-flutter)
- [ ] No Android, pôr a permissão `INTERNET` no manifesto principal: o modelo só a traz para desenvolvimento
- [ ] No macOS, liberar a rede de saída nos arquivos `.entitlements` do projeto
- [ ] HTTPS na frente do servidor, com limite de pedidos por endereço
- [ ] Um serviço de e-mail de verdade em `CORREIO`
- [ ] Cópia de segurança do `pedidos.db`, e um ensaio de **voltar** com ela
- [ ] Uma tela para o balcão: as rotas existem, a tela não
- [ ] Dizer na [política de privacidade](/conceitos/privacidade-e-lgpd-no-aplicativo-no-flutter) o que fica guardado e por quanto tempo
- [ ] Soltar [aos poucos](/conceitos/liberacao-gradual-e-volta-atras-no-flutter), com um plano de volta

## Para ir além

1. **Os pedidos seguem a pessoa.** Hoje cada aparelho só conhece o que pediu. Crie `GET /pedidos` e junte as duas listas. O que fazer com um pedido que só existe no aparelho?
2. **Avisar quem foi chamado.** A Lia só descobre que o livro é dela se abrir o Garimpo. Ligue as [notificações](/conceitos/notificacoes-push-com-firebase-no-flutter). O que acontece com o prazo se o aviso não chegar?
3. **Fotos sem peso.** Aceite uma foto por exemplar, em dois tamanhos, e mantenha o teste das 12 linhas. A capa desenhada continua útil: quando?

> [!nao] Mudar o limite até o teste passar
>
> O teste diz “menos de 20 linhas no pulo”. Falhou com 25? Alguém põe 30, depois 50. Cada ajuste desses apaga um aviso. Se o limite estava errado, escreva **por quê** ao lado do novo.

> [!atencao] O que ficou de fora
>
> Cadastro de livros, fotos, mapa das trinta casas, multa por atraso e tela do balcão. Nada disto rodou em um celular, nem como programa de Windows, macOS ou Linux: rodou nos testes e no Chromium. E queda de energia de verdade não foi provocada.
