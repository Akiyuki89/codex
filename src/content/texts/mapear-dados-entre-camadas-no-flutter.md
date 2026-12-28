> [!definicao]
>
> **Mapear** é converter o dado do formato de um lugar para o de outro. A classe que copia o formato do servidor costuma se chamar **DTO**, objeto de transferência de dados. Ela existe para viajar. A [entidade](/conceitos/entidades-e-casos-de-uso-no-flutter) existe para decidir.

> [!analogia] A fruta da feira
>
> A fruta chega da feira com terra, folha e, às vezes, uma já passada. Você **lava, separa e corta** na pia, assim que entra. Ninguém leva a sacola para a mesa e limpa cada uva na hora de comer. E, por causa de uma laranja estragada, ninguém joga fora a sacola.

```animacao
fruta-na-pia-fl
```

## O mesmo livro, três formatos

| | O servidor manda | A regra usa | A tela mostra |
| --- | --- | --- | --- |
| Título | `"tit_livro": "IRACEMA "` | `titulo` | “Iracema” |
| Situação | `"sit": 3` | `Situacao.restauro` | “Em restauro”, em amarelo |
| Data | `"dt_dev": "02/03/2027"` | `DateTime` | “Volta na terça” |
| Preço | `"vl": "12.50"` | `Centavos` | “R$ 12,50” |

O servidor tem seus motivos: o sistema é de 2009, e outros quatro programas usam a mesma resposta. Não adianta brigar. O que se decide é **até onde** esse formato entra no seu código.

## Antes: a feira na mesa

```dart
import 'dart:convert';

void main() {
  final livro = jsonDecode('{"tit_livro": "IRACEMA ", "sit": 3, "vl": null}') as Map<String, dynamic>;

  // Na tela do livro:
  final preco = double.parse(livro['vl'] as String);
  print('R\$ $preco');
}
```

```text
Unhandled exception:
type 'Null' is not a subtype of type 'String' in type cast
...
```

O erro aparece na tela, longe da causa, e com uma mensagem que não diz o campo. E `livro['vl']` está em outras seis telas.

## Depois: a pia

O DTO repete o servidor **sem opinião**, com os nomes feios e tudo podendo ser nulo:

```dart livro_do_servidor.dart
/// Do jeito que chega. Só a camada de dados conhece esta classe.
class LivroDoServidor {
  LivroDoServidor(Map<String, Object?> json)
    : id = json['cod'],
      titulo = json['tit_livro'],
      situacao = json['sit'],
      devolucao = json['dt_dev'],
      valor = json['vl'];

  final Object? id, titulo, situacao, devolucao, valor;
}
```

A entidade tem os tipos que a regra quer, e nenhum `Object?`:

```dart livro.dart
enum Situacao { estante, emprestado, restauro, desconhecida }

class Livro {
  const Livro({
    required this.id,
    required this.titulo,
    required this.situacao,
    this.devolucao,
    this.centavos,
  });

  final String id;
  final String titulo;
  final Situacao situacao;
  final DateTime? devolucao;
  final int? centavos;
}
```

Entre as duas, **uma função**, onde toda a sujeira é resolvida:

```dart ler_livro.dart
import 'livro.dart';
import 'livro_do_servidor.dart';

/// O servidor mandou algo sem o qual o livro não existe.
class DadoTorto implements Exception {
  const DadoTorto(this.campo, this.valor);
  final String campo;
  final Object? valor;

  @override
  String toString() => 'campo $campo com valor $valor';
}

Livro lerLivro(LivroDoServidor de) => Livro(
  // Sem estes dois, não há livro.
  id: switch (de.id) {
    final String t when t.isNotEmpty => t,
    final int n => '$n', // versões antigas mandam número
    final outro => throw DadoTorto('cod', outro),
  },
  titulo: switch (de.titulo) {
    final String t when t.trim().isNotEmpty => _comoNome(t.trim()),
    final outro => throw DadoTorto('tit_livro', outro),
  },
  // Um código que ainda não conhecemos não é um erro.
  situacao: switch (de.situacao) {
    1 => Situacao.estante,
    2 => Situacao.emprestado,
    3 => Situacao.restauro,
    _ => Situacao.desconhecida,
  },
  // Estes podem faltar.
  devolucao: _data(de.devolucao),
  centavos: switch (de.valor) {
    final String t when double.tryParse(t) != null => (double.parse(t) * 100).round(),
    final num n => (n * 100).round(),
    _ => null,
  },
);

DateTime? _data(Object? texto) {
  if (texto is! String) return null;
  final partes = texto.split('/').map(int.tryParse).toList();
  return switch (partes) {
    [final dia?, final mes?, final ano?] => DateTime(ano, mes, dia),
    _ => null,
  };
}

String _comoNome(String t) =>
    t == t.toUpperCase() ? t[0] + t.substring(1).toLowerCase() : t;

/// Um livro torto fica de fora, e nós ficamos sabendo.
List<Livro> lerLista(List<Object?> json, void Function(DadoTorto) registrar) {
  final livros = <Livro>[];
  for (final item in json) {
    try {
      livros.add(lerLivro(LivroDoServidor((item! as Map).cast())));
    } on DadoTorto catch (torto) {
      registrar(torto);
    }
  }
  return livros;
}
```

Com uma sacola cheia de surpresas:

```dart
import 'dart:convert';

import 'ler_livro.dart';

const sacola = '''
[
  {"cod": "a1", "tit_livro": "IRACEMA ", "sit": 3, "dt_dev": "02/03/2027", "vl": "12.50"},
  {"cod": 17, "tit_livro": "Vidas Secas", "sit": 1, "vl": null},
  {"cod": "c9", "tit_livro": "Senhora", "sit": 8, "dt_dev": "amanhã", "vl": 9},
  {"cod": "d4", "tit_livro": "  ", "sit": 1}
]''';

void main() {
  final livros = lerLista(jsonDecode(sacola) as List, (torto) => print('fora: $torto'));
  for (final l in livros) {
    print('${l.id} ${l.titulo}, ${l.situacao.name}, ${l.devolucao}, ${l.centavos}');
  }
}
```

```text
fora: campo tit_livro com valor   
a1 Iracema, restauro, 2027-03-02 00:00:00.000, 1250
17 Vidas Secas, estante, null, null
c9 Senhora, desconhecida, null, 900
```

Três livros na tela e um registro para investigar, no lugar de uma lista vazia com erro.

## Faltou um campo. E agora?

É a decisão que o mapa obriga a tomar, uma vez, por escrito:

| O campo | Se faltar |
| --- | --- |
| Identidade: código, título | Descarte o item e **registre** |
| Opcional de verdade: data, preço | `null`, e a tela trata |
| Tem um valor natural: renovações, fila | Zero |
| Código novo em uma lista fechada | `desconhecida`, com um texto neutro |
| Dinheiro a cobrar, permissão | **Erro**. Nunca invente |

A última linha é a que mais custa caro. Tratar uma multa ausente como zero parece gentil, até a auditoria.

> **Aplicativo antigo não se atualiza sozinho.** O servidor vai ganhar a situação 4 no ano que vem, e milhares de aparelhos ainda terão esta versão. É para eles que existe `desconhecida`. Um `Situacao.values[sit]` derrubaria todos no mesmo dia.

## Da entidade para a tela

Outro mapa, do outro lado. Ele fica na camada de **tela**, porque escolhe palavras:

```dart
import 'livro.dart';

extension ParaMostrar on Livro {
  String get rotulo => switch (situacao) {
    Situacao.estante => 'Na estante',
    Situacao.emprestado => 'Emprestado',
    Situacao.restauro => 'Em restauro',
    Situacao.desconhecida => 'Pergunte no balcão',
  };

  String? get preco => switch (centavos) {
    final c? => 'R\$ ${c ~/ 100},${'${c % 100}'.padLeft(2, '0')}',
    null => null,
  };
}

void main() {
  const livro = Livro(id: 'a1', titulo: 'Iracema', situacao: Situacao.restauro, centavos: 1250);
  print('${livro.titulo}: ${livro.rotulo}, ${livro.preco}');
}
```

```text
Iracema: Em restauro, R$ 12,50
```

Uma extensão basta. Crie uma classe só para a tela quando ela juntar dados de **várias** entidades.

## Mapear custa caro?

A dúvida é justa: são objetos a mais. Medimos com 10 mil livros, em um programa compilado, no Linux:

| Etapa | Tempo |
| --- | --- |
| `jsonDecode`, quase 1 MB de texto | 4,6 ms |
| O mapa, do `Map` ao `Livro` | 9,9 ms |

O mapa custa o **dobro** da leitura. Desmontar datas e arrumar maiúsculas dá trabalho. Mesmo assim, é um milésimo de milissegundo por livro, e uma página de cinquenta não se percebe. Com milhares de uma vez, em um celular, os dois juntos passam do tempo de um quadro. Leve o trabalho inteiro para um [isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter), e não abra mão do mapa.

## Quando uma classe só basta

Se o servidor é seu, os nomes são bons e os tipos já servem, `Livro.fromJson` na própria entidade **resolve**. Duas classes idênticas, com uma função que copia oito campos, é trabalho que ninguém agradece.

Separe quando aparecer o primeiro destes:

- a entidade tem nome feio por causa do servidor;
- a regra trabalha em volta de um tipo ruim, como data em texto;
- a mesma entidade vem de **duas** fontes;
- o servidor mudou, e a mudança chegou até a tela.

Nos projetos com geração de código, o DTO é o melhor lugar para o `json_serializable`. Ele escreve a leitura, e a sua função fica com as decisões.

> [!sim] O nome do servidor em um arquivo só
>
> Procure `dt_dev` no projeto. Se aparecer em um arquivo, está certo. Se aparecer em seis, a sacola está na mesa.

> [!nao] `as String` em tudo
>
> `json['titulo'] as String`, sem plano para o caso de faltar. Funciona até o primeiro cadastro incompleto, em produção, numa sexta-feira.

> [!atencao] Guarde uma resposta de verdade
>
> Salve um JSON real em `test/respostas/`, sem dados de pessoas, e teste o mapa com ele. No dia em que o servidor mudar, troque o arquivo e veja o que quebra.
