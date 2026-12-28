> [!definicao]
>
> Procurar em 60 mil livros a cada letra parece trabalho pesado, daqueles que pedem um [isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter) e uma animação de espera. O Garimpo segue outro caminho: **deixar quase nada para fazer** na hora. O servidor lê todos os livros uma vez e monta um índice. O aparelho consulta o índice em dois centésimos de milésimo de segundo.

> [!analogia] Os cartões furados contra a luz
>
> Antes dos computadores, algumas bibliotecas usavam **cartões furados**. Havia um cartão para cada assunto, e cada posição do cartão era um livro: furo quer dizer “este livro trata disso”. Para achar livros sobre barcos **e** sobre a Bahia, punha-se um cartão em cima do outro e se olhava **contra a luz**. Onde a luz passava pelos dois, lá estava o livro. Ninguém abria livro nenhum.

```animacao
cartoes-contra-a-luz-fl
```

## Uma palavra é sempre a mesma

Quem digita “sertao” quer “Sertão”. Então as duas viram a mesma coisa antes de qualquer comparação:

```dart pacotes/regras/lib/src/palavras.dart
/// "Memórias Póstumas (1ª ed.)" vira [memorias, postumas, 1, ed].
/// O índice e a busca usam esta mesma função: se cada um limpasse de um jeito,
/// haveria livro que ninguém acha.
List<String> palavras(String texto) {
  final prontas = <String>[];
  final atual = StringBuffer();
  void fechar() {
    if (atual.isEmpty) return;
    prontas.add(atual.toString());
    atual.clear();
  }

  for (final letra in texto.toLowerCase().codeUnits) {
    final ascii = letra < 128;
    final serve = ascii
        ? (letra >= 0x61 && letra <= 0x7a) || (letra >= 0x30 && letra <= 0x39)
        : letra >= 0xdf && letra != 0xf7 && (letra < 0x2000 || letra > 0x2bff);
    if (ascii && serve) {
      atual.writeCharCode(letra);
    } else if (serve) {
      // Acento solto (U+0300 a U+036F) some; "é" vira "e"; "я" fica como está.
      if (letra < 0x300 || letra > 0x36f) {
        atual.write(_semAcento[letra] ?? String.fromCharCode(letra));
      }
    } else {
      fechar();
    }
  }
  fechar();
  return prontas;
}

final Map<int, String> _semAcento = {
  for (final MapEntry(key: base, value: variantes) in const {
    'a': 'áàâãäå',
    'c': 'ç',
    'e': 'éèêë',
    'i': 'íìîï',
    'n': 'ñ',
    'o': 'óòôõöø',
    'u': 'úùûü',
    'y': 'ýÿ',
    'ae': 'æ',
    'oe': 'œ',
    'ss': 'ß',
  }.entries)
    for (final letra in variantes.codeUnits) letra: base,
};
```

A função mora nas `regras` por um motivo: o servidor a usa para montar o índice, e o aparelho, para procurar. Se cada um limpasse de um jeito, haveria livro que ninguém acha.

## O desenho do arquivo

O pacote e a sua porta de entrada:

```yaml pacotes/acervo/pubspec.yaml
name: acervo
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace

dependencies:
  regras: any

dev_dependencies:
  test: ^1.32.0
```

```dart pacotes/acervo/lib/acervo.dart
/// O arquivo do acervo: montar, abrir e procurar.
library;

export 'src/estante.dart';
export 'src/indice.dart';
export 'src/montar.dart' show montar;
```

O arquivo é uma sequência de seções. Cada uma guarda **um tipo de coisa**, uma ao lado da outra:

```dart pacotes/acervo/lib/src/formato.dart
import 'dart:typed_data';

const marca = 0x4f424553; // "SEBO"
const versao = 1;

/// As seções do arquivo, na ordem em que aparecem. Cada uma começa em um
/// endereço múltiplo de quatro, para ser lida como números sem cópia.
enum Secao {
  codigos, // de cada exemplar, na ordem de importância
  porCodigo, // posições, na ordem do código
  titulos, // número do texto
  autores, // número do texto
  casas, // número do texto
  anos,
  textosInicio, // onde começa cada texto
  textos, // UTF-8, cada texto uma vez só
  palavrasInicio, // onde começa cada palavra
  palavras, // em ordem, sem acento
  listasInicio, // onde começa a lista de cada palavra
  listas, // em quais exemplares ela aparece
  sairam, // códigos que deixaram o acervo desde a base
}

/// Marca, versão, edição, base e quantos exemplares. Depois, o tamanho de cada seção.
const camposFixos = 5;
final int tamanhoDoCabecalho = (camposFixos + Secao.values.length) * 4;

int alinhar(int n) => (n + 3) & ~3;

/// Compara o começo de [palavra] com [prefixo]. Zero quer dizer que começa igual.
int compararComeco(Uint8List bytes, int de, int ate, Uint8List prefixo) {
  for (var i = 0; i < prefixo.length; i++) {
    if (de + i >= ate) return -1;
    final d = bytes[de + i] - prefixo[i];
    if (d != 0) return d;
  }
  return 0;
}
```

| Seção | Exemplo do que guarda |
| --- | --- |
| `titulos` | O livro 0 tem o texto 812, o livro 1 tem o texto 40 |
| `textosInicio` e `textos` | O texto 812 começa no byte 19.204 |
| `palavras` | alencar, alienista, amado, assis… em ordem |
| `listas` | “assis” aparece nos livros 0, 2 e 4 |

O título fica **uma vez só**, mesmo com quarenta cópias. E, como as palavras estão em ordem, achar uma é como abrir um dicionário no meio e escolher um lado. Vinte aberturas bastam para um milhão de palavras.

## Montar, no servidor

```dart pacotes/acervo/lib/src/montar.dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:regras/regras.dart';

import 'formato.dart';

/// Escreve o arquivo do acervo. [exemplares] chega na ordem de importância: a
/// busca devolve nessa mesma ordem, sem ordenar nada no aparelho.
///
/// Com [base], o arquivo é de novidades: o que entrou e os códigos que [sairam]
/// desde aquela edição.
Uint8List montar(
  List<Exemplar> exemplares, {
  required int edicao,
  int? base,
  Iterable<int> sairam = const [],
}) {
  final n = exemplares.length;
  final textos = <String, int>{};
  int numeroDe(String texto) => textos.putIfAbsent(texto, () => textos.length);

  final listas = <String, List<int>>{};
  final codigos = Uint32List(n), titulos = Uint32List(n), autores = Uint32List(n);
  final casas = Uint32List(n), anos = Uint32List(n);
  for (final (i, e) in exemplares.indexed) {
    codigos[i] = e.codigo;
    titulos[i] = numeroDe(e.titulo);
    autores[i] = numeroDe(e.autor);
    casas[i] = numeroDe(e.casa);
    anos[i] = e.ano;
    for (final palavra in {...palavras(e.titulo), ...palavras(e.autor)}) {
      (listas[palavra] ??= []).add(i);
    }
  }

  // A ordem é a dos bytes, a mesma que a busca usa para comparar.
  final ordenadas = [for (final p in listas.keys) (utf8.encode(p), listas[p]!)]
    ..sort((a, b) => _comparar(a.$1, b.$1));
  final (textosInicio, textosBytes) = _emendar(textos.keys.map(utf8.encode));
  final (palavrasInicio, palavrasBytes) = _emendar(ordenadas.map((o) => o.$1));
  final (listasInicio, listasBytes) = _emendar(ordenadas.map((o) => _encolher(o.$2)));
  final porCodigo = Uint32List.fromList(
    [for (var i = 0; i < n; i++) i]..sort((a, b) => codigos[a].compareTo(codigos[b])),
  );

  final secoes = <Secao, TypedData>{
    Secao.codigos: codigos,
    Secao.porCodigo: porCodigo,
    Secao.titulos: titulos,
    Secao.autores: autores,
    Secao.casas: casas,
    Secao.anos: anos,
    Secao.textosInicio: textosInicio,
    Secao.textos: textosBytes,
    Secao.palavrasInicio: palavrasInicio,
    Secao.palavras: palavrasBytes,
    Secao.listasInicio: listasInicio,
    Secao.listas: listasBytes,
    Secao.sairam: Uint32List.fromList([...sairam]..sort()),
  };

  final cabecalho = Uint32List.fromList([
    marca,
    versao,
    edicao,
    base ?? edicao,
    n,
    for (final s in Secao.values) secoes[s]!.lengthInBytes,
  ]);
  final saida = BytesBuilder(copy: false)..add(Uint8List.sublistView(cabecalho));
  for (final s in Secao.values) {
    final bytes = Uint8List.sublistView(secoes[s]!);
    saida
      ..add(bytes)
      ..add(Uint8List(alinhar(bytes.length) - bytes.length));
  }
  return saida.takeBytes();
}

/// Põe os pedaços em sequência e anota onde cada um começa. O último número é o fim.
(Uint32List, Uint8List) _emendar(Iterable<Uint8List> pedacos) {
  final inicio = <int>[0];
  final junto = BytesBuilder(copy: false);
  for (final p in pedacos) {
    junto.add(p);
    inicio.add(junto.length);
  }
  return (Uint32List.fromList(inicio), junto.takeBytes());
}

/// Guarda a distância para o anterior, em grupos de sete bits. A lista
/// [1000, 1003, 1010] vira 1000, 3, 7: quatro bytes no lugar de doze.
Uint8List _encolher(List<int> posicoes) {
  final saida = BytesBuilder(copy: false);
  var anterior = 0;
  for (final p in posicoes) {
    var d = p - anterior;
    anterior = p;
    while (d > 127) {
      saida.addByte(d & 127 | 128);
      d >>= 7;
    }
    saida.addByte(d);
  }
  return saida.takeBytes();
}

int _comparar(Uint8List a, Uint8List b) {
  for (var i = 0; i < a.length && i < b.length; i++) {
    if (a[i] != b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}
```

O que olhar:

- **`_encolher`** guarda a distância para o livro anterior, e não a posição. Distâncias são números pequenos, e número pequeno cabe em um byte.
- **A ordem de importância** é a ordem dos livros no arquivo. A lista já sai pronta, e o aparelho nunca ordena nada.
- **`alinhar`** completa cada seção até um múltiplo de quatro. Sem isso, não daria para ler os números direto dos bytes.

## Consultar, no aparelho

```dart pacotes/acervo/lib/src/indice.dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:regras/regras.dart';

import 'formato.dart';
import 'parecidas.dart';

/// Um arquivo do acervo, aberto. Abrir não lê os livros: só confere o cabeçalho
/// e aponta para dentro dos bytes. Cada livro é lido quando aparece na tela.
final class Indice {
  Indice._(this._bytes, this.edicao, this.base, this.total, this._onde);

  factory Indice.abrir(Uint8List origem) {
    if (Endian.host != Endian.little) throw UnsupportedError('processador big-endian');
    // Os números precisam começar em endereço múltiplo de quatro.
    final bytes = origem.offsetInBytes % 4 == 0 ? origem : Uint8List.fromList(origem);
    if (bytes.length < tamanhoDoCabecalho) throw const FormatException('arquivo curto');
    final cabecalho = Uint32List.sublistView(bytes, 0, tamanhoDoCabecalho);
    if (cabecalho[0] != marca) throw const FormatException('não é um acervo');
    if (cabecalho[1] != versao) throw FormatException('versão ${cabecalho[1]}');

    final n = cabecalho[4];
    var inicio = tamanhoDoCabecalho;
    final onde = <(int, int)>[];
    for (final s in Secao.values) {
      final tamanho = cabecalho[camposFixos + s.index];
      final fim = inicio + tamanho;
      if (fim > bytes.length) throw FormatException('${s.name} passa do fim do arquivo');
      final texto = s == Secao.textos || s == Secao.palavras || s == Secao.listas;
      if (!texto && tamanho % 4 != 0) throw FormatException('${s.name} quebrada');
      if (s.index <= Secao.anos.index && tamanho != n * 4) {
        throw FormatException('${s.name} não tem $n itens');
      }
      onde.add((inicio, fim));
      inicio = alinhar(fim);
    }
    if (inicio != bytes.length) throw const FormatException('sobra no fim do arquivo');
    return Indice._(bytes, cabecalho[2], cabecalho[3], n, onde);
  }

  final Uint8List _bytes;
  final int edicao, base, total;
  final List<(int, int)> _onde;

  Uint32List _numeros(Secao s) => Uint32List.sublistView(_bytes, _onde[s.index].$1, _onde[s.index].$2);
  Uint8List _crus(Secao s) => Uint8List.sublistView(_bytes, _onde[s.index].$1, _onde[s.index].$2);

  late final _codigos = _numeros(Secao.codigos);
  late final _porCodigo = _numeros(Secao.porCodigo);
  late final _titulos = _numeros(Secao.titulos);
  late final _autores = _numeros(Secao.autores);
  late final _casas = _numeros(Secao.casas);
  late final _anos = _numeros(Secao.anos);
  late final _textosInicio = _numeros(Secao.textosInicio);
  late final _textos = _crus(Secao.textos);
  late final _palavrasInicio = _numeros(Secao.palavrasInicio);
  late final _palavras = _crus(Secao.palavras);
  late final _listasInicio = _numeros(Secao.listasInicio);
  late final _listas = _crus(Secao.listas);
  late final Uint32List sairam = _numeros(Secao.sairam);

  int get _quantasPalavras => _palavrasInicio.length - 1;

  Exemplar exemplar(int posicao) => Exemplar(
    codigo: _codigos[posicao],
    titulo: _texto(_titulos[posicao]),
    autor: _texto(_autores[posicao]),
    casa: _texto(_casas[posicao]),
    ano: _anos[posicao],
  );

  String _texto(int i) => utf8.decode(
    Uint8List.sublistView(_textos, _textosInicio[i], _textosInicio[i + 1]),
    allowMalformed: true,
  );

  /// Em que posição está o exemplar de [codigo], ou nulo.
  int? posicaoDe(int codigo) {
    var a = 0, b = total;
    while (a < b) {
      final meio = (a + b) >> 1;
      final c = _codigos[_porCodigo[meio]];
      if (c == codigo) return _porCodigo[meio];
      c < codigo ? a = meio + 1 : b = meio;
    }
    return null;
  }

  /// Uma ficha por exemplar, um bit para cada: ligado se ele tem **todas** as
  /// palavras. Cada palavra digitada vale como começo: "gra ser" acha "Grande Sertão".
  Uint32List procurar(List<String> digitadas) {
    final servem = Uint32List((total + 31) >> 5)..fillRange(0, (total + 31) >> 5, 0xffffffff);
    if (total & 31 != 0) servem[servem.length - 1] = (1 << (total & 31)) - 1;
    final desta = Uint32List(servem.length);
    for (final digitada in digitadas) {
      desta.fillRange(0, desta.length, 0);
      final prefixo = utf8.encode(digitada);
      final de = _primeira((c) => c >= 0, prefixo);
      final ate = _primeira((c) => c > 0, prefixo);
      if (de < ate) {
        for (var p = de; p < ate; p++) {
          _ligar(p, desta);
        }
      } else {
        // Ninguém começa assim. Só então vale procurar um dedo que escorregou.
        for (final p in parecidas(prefixo, _palavras, _palavrasInicio)) {
          _ligar(p, desta);
        }
      }
      for (var i = 0; i < servem.length; i++) {
        servem[i] &= desta[i];
      }
    }
    return servem;
  }

  /// A primeira palavra em que [passou] vale. Vinte comparações bastam para um milhão.
  int _primeira(bool Function(int) passou, Uint8List prefixo) {
    var a = 0, b = _quantasPalavras;
    while (a < b) {
      final meio = (a + b) >> 1;
      final c = compararComeco(_palavras, _palavrasInicio[meio], _palavrasInicio[meio + 1], prefixo);
      passou(c) ? b = meio : a = meio + 1;
    }
    return a;
  }

  void _ligar(int palavra, Uint32List fichas) {
    var i = _listasInicio[palavra];
    final fim = _listasInicio[palavra + 1];
    var posicao = 0;
    while (i < fim) {
      var d = 0, casa = 0, byte = 0;
      do {
        byte = _listas[i++];
        d |= (byte & 127) << casa;
        casa += 7;
      } while (byte > 127 && casa < 28);
      posicao += d;
      if (posicao >= total) throw const FormatException('lista aponta para fora');
      fichas[posicao >> 5] |= 1 << (posicao & 31);
    }
  }
}
```

O que olhar:

- **`Uint32List.sublistView`** não copia. É uma **janela** para dentro do arquivo: os mesmos bytes, vistos como números. Por isso abrir não custa quase nada.
- **`exemplar`** cria o objeto só quando alguém pede. A lista pede uma dúzia, que é o que cabe na tela.
- **`procurar`** é o cartão contra a luz. Cada livro é **um bit**. Um número de 32 bits cuida de 32 livros, e o `&=` compara os 32 de uma vez. Para 60 mil livros, são 1.875 números.
- **`Indice.abrir` desconfia.** O arquivo veio de fora. Tamanho errado, seção que passa do fim ou sobra no final: tudo é recusado antes do uso.

Com três livros, a conta de “machado cubas” fica assim:

| Livro | machado | cubas | os dois |
| --- | --- | --- | --- |
| Memórias Póstumas de Brás Cubas | 1 | 1 | **1** |
| Dom Casmurro | 1 | 0 | 0 |
| Grande Sertão: Veredas | 0 | 0 | 0 |

## Perdoar um dedo

```dart pacotes/acervo/lib/src/parecidas.dart
import 'dart:typed_data';

/// As palavras que começam com [digitada], perdoando um dedo: uma letra trocada,
/// a mais, a menos, ou duas invertidas. "machdo" acha "machado".
Iterable<int> parecidas(Uint8List digitada, Uint8List bytes, Uint32List inicio) sync* {
  if (digitada.length < 4) return; // curta demais: tudo se parece com tudo
  for (var p = 0; p < inicio.length - 1; p++) {
    if (_perdoa(digitada, bytes, inicio[p], inicio[p + 1])) yield p;
  }
}

bool _perdoa(Uint8List d, Uint8List b, int de, int ate) {
  var i = 0;
  while (i < d.length && de + i < ate && d[i] == b[de + i]) {
    i++;
  }
  if (i == d.length) return true;
  // Daqui em diante, o resto de um precisa ser o começo do resto do outro.
  bool resto(int doDigitado, int daPalavra) {
    for (var k = doDigitado, q = de + daPalavra; k < d.length; k++, q++) {
      if (q >= ate || d[k] != b[q]) return false;
    }
    return true;
  }

  return resto(i + 1, i + 1) || // trocou uma letra
      resto(i, i + 1) || // esqueceu uma
      resto(i + 1, i) || // pôs uma a mais
      (i + 1 < d.length &&
          de + i + 1 < ate &&
          d[i] == b[de + i + 1] &&
          d[i + 1] == b[de + i] &&
          resto(i + 2, i + 2)); // inverteu duas
}
```

“machdo” acha “machado”. A regra é tímida de propósito: só um erro, só em palavra com quatro letras ou mais, e **só quando nada começa daquele jeito**. Se perdoasse sempre, quem digita “casa” veria “cama” no meio dos resultados certos.

## A base e as novidades

O acervo muda todo dia, mas muda pouco. Baixar tudo de novo seria desperdício. A **estante** empilha dois arquivos: a base e, por cima, as novidades.

```dart pacotes/acervo/lib/src/estante.dart
import 'dart:typed_data';

import 'package:regras/regras.dart';

import 'indice.dart';

/// O acervo que a tela vê: a base, que muda pouco, e por cima as novidades.
final class Estante {
  Estante(this.base, [Indice? novidades])
    // Novidades de outra base falam de livros que não estão aqui.
    : novidades = novidades?.base == base.edicao ? novidades : null {
    for (final codigo in this.novidades?.sairam ?? const <int>[]) {
      final p = base.posicaoDe(codigo);
      if (p != null) _ficaram[p >> 5] &= ~(1 << (p & 31));
    }
  }

  final Indice base;
  final Indice? novidades;
  late final _ficaram = Uint32List((base.total + 31) >> 5)
    ..fillRange(0, (base.total + 31) >> 5, 0xffffffff);

  int get edicao => novidades?.edicao ?? base.edicao;

  /// Os números que [exemplar] entende: primeiro as novidades, depois a base.
  Uint32List procurar(String consulta) {
    final digitadas = palavras(consulta);
    final novas = novidades?.procurar(digitadas);
    final antigas = base.procurar(digitadas);
    var quantos = 0;
    for (var i = 0; i < antigas.length; i++) {
      antigas[i] &= _ficaram[i];
      quantos += _contar(antigas[i]);
    }
    for (final f in novas ?? const <int>[]) {
      quantos += _contar(f);
    }
    final achados = Uint32List(quantos);
    var k = novas == null ? 0 : _numerar(novas, base.total, achados, 0);
    k = _numerar(antigas, 0, achados, k);
    return achados;
  }

  Exemplar exemplar(int numero) => numero < base.total
      ? base.exemplar(numero)
      : novidades!.exemplar(numero - base.total);

  /// Nulo se o exemplar não existe ou já saiu do acervo.
  Exemplar? comCodigo(int codigo) {
    if (novidades?.posicaoDe(codigo) case final p?) return novidades!.exemplar(p);
    final p = base.posicaoDe(codigo);
    if (p == null || _ficaram[p >> 5] & (1 << (p & 31)) == 0) return null;
    return base.exemplar(p);
  }
}

/// Escreve em [saida] a posição de cada bit ligado.
int _numerar(Uint32List fichas, int soma, Uint32List saida, int k) {
  for (var i = 0; i < fichas.length; i++) {
    var f = fichas[i];
    while (f != 0) {
      final menor = f & -f; // só o bit ligado mais à direita
      saida[k++] = soma + (i << 5) + menor.bitLength - 1;
      f ^= menor;
    }
  }
  return k;
}

int _contar(int f) {
  f = f - ((f >> 1) & 0x55555555);
  f = (f & 0x33333333) + ((f >> 2) & 0x33333333);
  f = (f + (f >> 4)) & 0x0f0f0f0f;
  f = f + (f >> 8);
  return (f + (f >> 16)) & 0x3f;
}
```

Um livro que saiu tem a sua luz **apagada** em `_ficaram`. Um livro corrigido sai da base e entra nas novidades. Um dia com 300 mudanças pesa 5 KB na rede, contra 1.347 KB da base.

`_numerar` transforma luzes acesas em posições. O truque `f & -f` isola o bit ligado mais à direita, e assim o laço dá uma volta por livro **achado**, e não por livro existente.

## Os testes

Um índice errado é um erro calado: a busca responde rápido e esquece livros. Por isso o teste mais importante compara com quem não tem como errar, a leitura **livro por livro**. São três mil buscas sorteadas, e as duas respostas precisam ser iguais, na mesma ordem.

O outro teste estraga o arquivo **vinte mil vezes**, trocando bytes e cortando o fim. O programa precisa recusar ou responder, sem nunca travar.

```text dart test
00:00 +6: All tests passed!
```

Os seis passaram também compilados para JavaScript.

## E o SQLite?

Seria a escolha comum, com a busca de texto que já vem nele, a FTS5. Medimos as duas no mesmo acervo:

| A cada letra | No meio | Pior caso |
| --- | --- | --- |
| Limpar e comparar tudo | 108 ms | 148 ms |
| `contains` em texto já minúsculo | 4,24 ms | 8,43 ms |
| SQLite com FTS5 | 0,12 ms | 2,15 ms |
| O nosso índice | 0,02 ms | 0,17 ms |

Um quadro na tela dura uns 16 ms. O SQLite caberia **com folga**, e ninguém sentiria a diferença. O nosso índice ganha em outros pontos: chega pronto, abre sem trabalho e roda no navegador sem levar um banco junto. Se o seu aplicativo já usa SQLite, use a FTS5.

> [!nao] Mandar tudo para um isolate por precaução
>
> A viagem de ida e volta custa mais do que esta busca. Pior: as respostas passam a chegar fora de ordem, e o resultado de “ser” pode cobrir o de “sertão”. Meça primeiro. Aqui, a busca roda na própria tela, e esses problemas nem existem.

> [!atencao] Escrever um formato próprio
>
> São umas 400 linhas que alguém precisa entender e manter, com testes que não se pode pular. O formato também envelhece: por isso o cabeçalho traz a **versão**, e um arquivo de versão desconhecida é recusado em vez de lido errado.
