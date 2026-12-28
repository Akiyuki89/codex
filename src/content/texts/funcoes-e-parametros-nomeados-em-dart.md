> [!definicao]
>
> Uma **função** é um trecho de código **com nome**, que recebe valores (os **parâmetros**), trabalha e pode **devolver** um resultado. **Parâmetros nomeados** são os que você chama pelo nome: `reservar(livro: 'Iracema')`.

> [!analogia] A encomenda do bolo
>
> Ligar para a doceira e dizer “chocolate, vinte, sábado, sem lactose” funciona, se ela adivinhar a ordem. “Vinte” é a idade ou o número de pessoas? No formulário, cada resposta tem um **rótulo**: sabor, pessoas, dia. Alguns campos são **obrigatórios**. Outros, se você deixar em branco, vêm no **padrão** da casa.

```animacao
encomenda-do-bolo-fl
```

## O básico

```dart main.dart
int multa(int diasDeAtraso) {
  if (diasDeAtraso <= 0) return 0;
  return diasDeAtraso * 75;
}

void main() {
  print(multa(4));
}
```

```text
300
```

- O primeiro `int` é o tipo do que ela **devolve**. Quem não devolve nada usa **`void`**.
- Entre parênteses vai o que ela **recebe**.
- **`return`** entrega o resultado e **sai** da função.

Quando a função é uma expressão só, a seta **`=>`** substitui as chaves e o `return`:

```dart main.dart
String linha(String titulo, int paginas) => '$titulo, $paginas páginas';

void main() => print(linha('Iracema', 128));
```

```text
Iracema, 128 páginas
```

## Parâmetros nomeados

Entre **chaves**, o parâmetro ganha rótulo na chamada. É o formulário da doceira:

```dart main.dart
String reservar({
  required String livro,
  required String leitor,
  int dias = 14,
  String? recado,
}) {
  final base = '$livro para $leitor por $dias dias';
  return recado == null ? base : '$base ($recado)';
}

void main() {
  print(reservar(livro: 'Iracema', leitor: 'Bia'));
  print(reservar(leitor: 'Caio', livro: 'Helena', dias: 7, recado: 'capa dura'));
}
```

```text
Iracema para Bia por 14 dias
Helena para Caio por 7 dias (capa dura)
```

- **`required`**: sem ele, a chamada não compila.
- **`dias = 14`**: ficou em branco? Vale o padrão.
- **`String?`**: pode faltar, e a função trata o `null`.

A **ordem** deixou de importar. Na segunda chamada, o leitor veio primeiro.

Esqueceu um obrigatório? O compilador avisa:

```dart main.dart
void reservar({required String livro, required String leitor}) {}

void main() {
  reservar(livro: 'Iracema');
}
```

```text
error - main.dart:4:3 - The named parameter 'leitor' is required, but there's no corresponding argument. Try adding the required argument. - missing_required_argument
```

É assim que se montam telas no Flutter: `Text('Olá', maxLines: 2)`, `Padding(padding: ..., child: ...)`. Um valor principal na frente, e o resto com nome.

## Opcionais por posição

Com **colchetes**, o parâmetro pode faltar, mas continua valendo pela ordem:

```dart main.dart
String etiqueta(String titulo, [String estante = 'A']) => '$estante: $titulo';

void main() {
  print(etiqueta('Iracema'));
  print(etiqueta('Helena', 'C'));
}
```

```text
A: Iracema
C: Helena
```

| Forma | Escreve-se | Na chamada |
| --- | --- | --- |
| Por posição | `f(int a)` | `f(1)` |
| Opcional por posição | `f([int a = 0])` | `f()` ou `f(1)` |
| Nomeado obrigatório | `f({required int a})` | `f(a: 1)` |
| Nomeado opcional | `f({int a = 0})` | `f()` ou `f(a: 1)` |

Colchetes e chaves não convivem na mesma função.

## Uma mudança recente

Em código antigo, você verá `final` antes de um parâmetro, `void salvar(final String titulo)`. No Dart 3.13 isso virou erro, porque `final` e `var` ali passaram a ter outro papel, nos [construtores](/conceitos/classes-e-construtores-em-dart):

```dart main.dart
void salvar(final String titulo) => print(titulo);
```

```text
error - main.dart:1:13 - Can't have modifier 'final' here. Try removing 'final'. - extraneous_modifier
```

Basta apagar a palavra.

> [!sim] Dois ou mais do mesmo tipo? Nomeie
>
> `transferir('A', 'B')` não diz quem é a origem. `transferir(de: 'A', para: 'B')` diz, e ninguém troca sem perceber.

> [!nao] Um bool solto
>
> `listar(true)` não conta nada a quem lê. `listar(incluirEmprestados: true)` é uma frase.

> [!atencao] Valor padrão tem de ser constante
>
> `{DateTime hoje = DateTime.now()}` não compila, porque o padrão é decidido antes de o programa rodar. O costume é aceitar `null` e resolver dentro: `final dia = hoje ?? DateTime.now();`.
