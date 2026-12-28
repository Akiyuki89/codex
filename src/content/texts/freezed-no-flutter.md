> [!definicao]
>
> O **Freezed** é um gerador de código para [classes que não mudam](/conceitos/imutabilidade-e-copywith-no-flutter). Você declara os **campos**. Ele escreve, em outro arquivo, o `copyWith`, a igualdade, o `hashCode`, o `toString` e, se você quiser, a conversão para JSON. O código gerado é Dart comum, que dá para abrir e ler.

> [!analogia] A massa de bolo de caixinha
>
> O **pó da caixinha** já vem medido: farinha, açúcar, fermento. Você põe os ovos e o leite, que são a sua parte, e mexe. O bolo sai igual toda vez, e ninguém esquece o fermento. O preço é seguir as instruções da caixa e **bater de novo** quando mudar a receita. E, para um ovo mexido, ninguém abre uma caixa de bolo.

```animacao
bolo-de-caixinha-fl
```

## Instalar

```bash
flutter pub add freezed_annotation json_annotation
flutter pub add --dev freezed build_runner json_serializable
```

O `freezed_annotation` vai com o aplicativo. O gerador fica só no desenvolvimento.

## A classe

```dart lib/livro.dart
import 'package:freezed_annotation/freezed_annotation.dart';

part 'livro.freezed.dart';
part 'livro.g.dart';

@freezed
abstract class Livro with _$Livro {
  const factory Livro({
    required int id,
    required String titulo,
    @Default(0) int livres,
    String? sinopse,
  }) = _Livro;

  factory Livro.fromJson(Map<String, dynamic> json) => _$LivroFromJson(json);
}
```

- **`part`** diz que aqueles arquivos fazem parte deste. Eles ainda não existem, e o editor reclama até você gerar.
- **`with _$Livro`** traz os métodos gerados.
- **`= _Livro`** aponta para a classe de verdade, também gerada.
- **`@Default(0)`** é o valor de quem não vier.
- O `fromJson` é opcional. Só quem o tem precisa do `livro.g.dart`.

```bash
dart run build_runner build
```

As nossas 16 linhas viraram cerca de 300 no arquivo gerado. O que ganhamos:

```dart uso.dart
const livro = Livro(id: 1, titulo: 'Iracema', livres: 2, sinopse: 'Romance.');

print(livro);
print(livro.copyWith(livres: 1));
print(livro.copyWith(sinopse: null));
print(livro == const Livro(
  id: 1, titulo: 'Iracema', livres: 2, sinopse: 'Romance.'));
print(Livro.fromJson({'id': 7, 'titulo': 'Mar Morto'}));
```

```text
Livro(id: 1, titulo: Iracema, livres: 2, sinopse: Romance.)
Livro(id: 1, titulo: Iracema, livres: 1, sinopse: Romance.)
Livro(id: 1, titulo: Iracema, livres: 2, sinopse: null)
true
Livro(id: 7, titulo: Mar Morto, livres: 0, sinopse: null)
```

A terceira linha é a que o [copyWith escrito à mão](/conceitos/imutabilidade-e-copywith-no-flutter) não consegue: passar `null` limpa o campo, e não passar nada mantém.

## Objetos dentro de objetos

```dart lib/emprestimo.dart
@freezed
abstract class Emprestimo with _$Emprestimo {
  const Emprestimo._();

  const factory Emprestimo({
    required Livro livro,
    required DateTime prazo,
    @Default([]) List<String> avisos,
  }) = _Emprestimo;

  bool atrasado(DateTime hoje) => hoje.isAfter(prazo);
}
```

Para mudar o livro **dentro** do empréstimo, o caminho é direto:

```dart
emprestimo.copyWith.livro(livres: 0);

// Sem isso:
emprestimo.copyWith(livro: emprestimo.livro.copyWith(livres: 0));
```

Duas coisas a notar na classe:

- Para ter **métodos próprios**, como `atrasado`, é preciso o construtor privado `Emprestimo._()`.
- A lista `avisos` sai **só para leitura**. Um `emprestimo.avisos.add(...)` para com `Cannot add to an unmodifiable list`.

## As formas de um estado

Com `sealed`, cada `factory` é uma forma:

```dart lib/tela.dart
@freezed
sealed class EstadoDaBusca with _$EstadoDaBusca {
  const factory EstadoDaBusca.buscando() = Buscando;
  const factory EstadoDaBusca.achou(List<String> titulos) = Achou;
  const factory EstadoDaBusca.falhou(String motivo) = Falhou;
}
```

A tela usa o `switch` do próprio Dart, e o compilador cobra todos os casos:

```dart
Widget build(BuildContext context) => switch (estado) {
  Buscando() => const CircularProgressIndicator(),
  Achou(:final titulos) => Text(titulos.join(', ')),
  Falhou(:final motivo) => Text(motivo),
};
```

São os mesmos [estados de espera, erro e sucesso](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter), já com igualdade: dois `Achou` com listas de mesmo conteúdo são iguais. Isso evita montagens à toa e facilita os [testes](/conceitos/testar-o-estado-no-flutter).

## Com o construtor primário do Dart

Desde o Dart 3.13 os campos podem ser declarados junto do nome da classe. O Freezed 4 entende essa forma e fica só com a parte que o Dart não faz:

```dart lib/leitor.dart
@freezed
class Leitor({
  required final String nome,
  final String? telefone,
}) with _$Leitor;
```

Sem `factory` e sem `_Leitor`. A documentação do pacote já apresenta as duas formas. A primeira ainda é a que você vai encontrar na maioria dos projetos.

## Quando não vale

| Situação | Sugestão |
| --- | --- |
| Duas ou três classes pequenas | À mão, ou com `equatable` |
| Só preciso de um par de valores | Um [record](/conceitos/records-em-dart) |
| Muitos modelos, JSON, estados com várias formas | Freezed |
| O projeto já usa build_runner | Freezed: o custo já está pago |

O custo é real: um passo a mais no trabalho, arquivos gerados no projeto e uma dependência no centro de tudo.

## Erros comuns

- **“Target of URI doesn't exist”**, no `.freezed.dart`, ou **“hasn't been generated”**, no `.g.dart`: falta rodar o `build_runner`, ou o nome no `part` não é o do arquivo.
- **“Missing concrete implementation”**: a classe está sem `abstract` ou `sealed`. A exigência chegou na versão 3, e os tutoriais antigos não a mostram.
- **`when` e `map`**: eram o jeito de tratar as formas antes de o Dart ter `switch` com padrões. A documentação os trata como legado. Em código novo, use `switch`.

> [!atencao] Guardar ou não os arquivos gerados
>
> Os dois caminhos funcionam. Guardados no Git, o projeto abre pronto, e as revisões ficam cheias de ruído. Fora dele, todo computador e a esteira de integração precisam gerar antes de compilar. Escolha um e escreva no README.
