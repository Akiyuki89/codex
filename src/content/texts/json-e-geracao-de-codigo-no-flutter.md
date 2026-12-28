> [!definicao]
>
> **JSON** é um formato de texto para trocar dados: chaves, valores, listas. **Desserializar** é transformar esse texto em um objeto Dart com tipos. **Serializar** é o caminho de volta. Dá para escrever as duas conversões à mão ou deixar um **gerador de código** escrevê-las.

> [!analogia] O móvel desmontado
>
> A estante chega **desmontada em uma caixa** (o JSON): tábuas, parafusos e etiquetas. Ninguém guarda livros na caixa. O **manual** diz qual peça vai em qual lugar, e no fim existe uma estante de verdade (o objeto). Se falta um parafuso, você quer descobrir **na montagem**, e não meses depois, quando a prateleira cair com os livros em cima.

```animacao
movel-desmontado-fl
```

## O que chega

```dart
import 'dart:convert';

const texto = '{"id": 7, "titulo": "Mar Morto", "preco": 12, "temas": ["mar"]}';

void main() {
  final dados = jsonDecode(texto) as Map<String, dynamic>;
  print(dados['titulo']);
  print(dados['titlo']);
  print(dados['preco'].runtimeType);
}
```

```text
Mar Morto
null
int
```

Três perigos em três linhas. O mapa é **`dynamic`**: o compilador não confere nada. A chave com erro de digitação devolveu `null`, em silêncio. E o preço, que é 12,50 em outros livros, aqui chegou como **`int`**.

## À mão

```dart livro.dart
class Livro {
  const Livro({
    required this.id,
    required this.titulo,
    required this.preco,
    this.sinopse,
    this.temas = const [],
  });

  factory Livro.fromJson(Map<String, dynamic> json) => Livro(
    id: json['id'] as int,
    titulo: json['titulo'] as String,
    preco: (json['preco'] as num).toDouble(),
    sinopse: json['sinopse'] as String?,
    temas: [...?(json['temas'] as List?)?.cast<String>()],
  );

  final int id;
  final String titulo;
  final double preco;
  final String? sinopse;
  final List<String> temas;

  Map<String, dynamic> toJson() => {
    'id': id,
    'titulo': titulo,
    'preco': preco,
    if (sinopse != null) 'sinopse': sinopse,
    'temas': temas,
  };
}
```

- **`as int`** é uma cobrança: se vier outra coisa, falha **ali**, na montagem.
- **`num`** aceita `int` e `double`. O `toDouble()` acerta os dois casos.
- **`String?`** diz que a sinopse pode faltar.
- A lista chega como `List<dynamic>`. O `cast` muda o tipo dos itens, e o `...?` cuida da lista que não veio.

```dart uso.dart
import 'dart:convert';

import 'livro.dart';

void main() {
  const lista = '''[
    {"id": 7, "titulo": "Mar Morto", "preco": 12, "temas": ["mar"]},
    {"id": 8, "titulo": "Iracema", "preco": 9.5, "sinopse": null}
  ]''';
  final livros = [
    for (final item in jsonDecode(lista) as List)
      Livro.fromJson(item as Map<String, dynamic>),
  ];
  for (final l in livros) {
    print('${l.titulo}: ${l.preco}, temas ${l.temas}');
  }
  print(jsonEncode(livros.last));
}
```

```text
Mar Morto: 12.0, temas [mar]
Iracema: 9.5, temas []
{"id":8,"titulo":"Iracema","preco":9.5,"temas":[]}
```

O `jsonEncode` encontrou o `toJson` sozinho. Se ele não existisse, haveria um erro.

## Com o gerador

Com três classes, à mão vai bem. Com trinta, um dia alguém acrescenta o campo e esquece uma das conversões. O **`json_serializable`** escreve as duas a partir da lista de campos:

```bash
flutter pub add json_annotation
flutter pub add --dev build_runner json_serializable
```

```dart emprestimo.dart
import 'package:json_annotation/json_annotation.dart';

part 'emprestimo.g.dart';

enum Situacao { aberto, devolvido, atrasado, desconhecida }

@JsonSerializable(fieldRename: FieldRename.snake, explicitToJson: true)
class Emprestimo {
  const Emprestimo({
    required this.id,
    required this.devolverAte,
    required this.leitor,
    this.renovacoes = 0,
    this.situacao = Situacao.aberto,
  });

  factory Emprestimo.fromJson(Map<String, dynamic> json) =>
      _$EmprestimoFromJson(json);

  final int id;
  final DateTime devolverAte;
  final Leitor leitor;
  final int renovacoes;

  @JsonKey(unknownEnumValue: Situacao.desconhecida)
  final Situacao situacao;

  Map<String, dynamic> toJson() => _$EmprestimoToJson(this);
}

@JsonSerializable()
class Leitor {
  const Leitor({required this.nome});

  factory Leitor.fromJson(Map<String, dynamic> json) => _$LeitorFromJson(json);

  final String nome;

  Map<String, dynamic> toJson() => _$LeitorToJson(this);
}
```

```bash
dart run build_runner build
```

O comando cria o `emprestimo.g.dart`, que você **lê, mas não edita**. O que cada pedaço faz:

- **`part`** diz que o arquivo gerado é continuação deste. Ele não existe até você rodar o comando, e o editor reclama até lá.
- **`fieldRename: snake`** liga `devolverAte`, do Dart, a `devolver_ate`, do servidor.
- **`explicitToJson`** faz o `toJson` de dentro ser chamado também. Sem ele, `leitor` ficaria como objeto dentro do mapa.
- O valor padrão do construtor vale quando a chave falta.
- **`unknownEnumValue`** é a rede de proteção: o servidor criou uma situação nova, e o aplicativo antigo não quebra.

```dart teste.dart
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';

import 'emprestimo.dart';

void main() {
  test('lê uma situação que ainda não existia', () {
    const texto =
        '{"id": 3, "devolver_ate": "2027-01-12", '
        '"leitor": {"nome": "Ana"}, "situacao": "extraviado"}';
    final e = Emprestimo.fromJson(jsonDecode(texto) as Map<String, dynamic>);
    print('${e.leitor.nome}, ${e.renovacoes} renovações, ${e.situacao.name}');
    print(jsonEncode(e));
    expect(e.situacao, Situacao.desconhecida);
  });
}
```

```text
Ana, 0 renovações, desconhecida
{"id":3,"devolver_ate":"2027-01-12T00:00:00.000","leitor":{"nome":"Ana"},"renovacoes":0,"situacao":"desconhecida"}
```

Se você já usa o [Freezed](/conceitos/freezed-no-flutter), ele chama este mesmo gerador, e você ganha o `copyWith` junto.

## Quando o servidor manda errado

A mensagem abaixo é a mais famosa entre quem consome APIs. O servidor não mandou o título:

```text
Unhandled exception:
type 'Null' is not a subtype of type 'String' in type cast
...
```

Ela diz o tipo, e **não diz o campo**. Em um objeto com trinta campos, dá trabalho. Com o gerador, a opção `checked: true` troca por um erro que nomeia a chave:

```dart multa.dart
import 'package:json_annotation/json_annotation.dart';

part 'multa.g.dart';

@JsonSerializable(checked: true, createToJson: false)
class Multa {
  const Multa({required this.motivo});

  factory Multa.fromJson(Map<String, dynamic> json) => _$MultaFromJson(json);

  final String motivo;
}
```

```text
CheckedFromJsonException
Could not create `Multa`.
There is a problem with "motivo".
type 'Null' is not a subtype of type 'String' in type cast
```

> [!sim] Converta na porta de entrada
>
> Quem recebe o texto devolve objetos. Nenhuma tela deve ver um `Map<String, dynamic>`. Assim, quando o servidor muda, o erro aparece em um lugar só.

> [!nao] Colocar interrogação em tudo
>
> Tornar todo campo opcional cala o erro e espalha `null` pelo aplicativo. Se um livro sem título não faz sentido, a falha na montagem é a resposta certa.

> [!atencao] Texto enorme trava a tela
>
> O `jsonDecode` roda no mesmo lugar que desenha a tela. Alguns kilobytes não se notam. Uma lista com muitos megabytes, sim: mande a conversão para [outro isolate](/conceitos/isolate-run-e-trabalho-longo-em-dart) com `Isolate.run`, já devolvendo os objetos prontos.
