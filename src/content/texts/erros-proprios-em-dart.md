> [!definicao]
>
> Um **erro próprio** é uma classe sua que representa **um problema do seu assunto**: “livro já emprestado”, “limite atingido”. Ela carrega os **dados** do caso, para quem pegar poder agir.

> [!analogia] O guichê que explica
>
> Você espera uma hora, e o atendente diz: “não deu”. Péssimo. No outro guichê, dizem: “falta o **comprovante de endereço**, de até **90 dias**”. Você sabe o que buscar. Um erro próprio é o segundo atendente: diz qual problema, com os detalhes que resolvem.

```animacao
guiche-que-explica-fl
```

## O mais simples

```dart main.dart
class LivroEmprestado implements Exception {
  const LivroEmprestado(this.titulo, this.voltaEm);

  final String titulo;
  final DateTime voltaEm;

  @override
  String toString() => 'LivroEmprestado($titulo, volta em $voltaEm)';
}

void emprestar(String titulo) {
  throw LivroEmprestado(titulo, DateTime.utc(2027, 1, 11));
}

void main() {
  try {
    emprestar('Iracema');
  } on LivroEmprestado catch (e) {
    print('${e.titulo} volta no dia ${e.voltaEm.day}. Entrar na fila?');
  }
}
```

```text
Iracema volta no dia 11. Entrar na fila?
```

**`implements Exception`** avisa que é um problema **previsto**. A tela não recebeu uma frase pronta: recebeu a **data**, e com ela ofereceu uma saída.

O `toString` é para você, no registro. Sem ele, apareceria só `Instance of 'LivroEmprestado'`.

## Uma família

Os problemas de um mesmo assunto combinam com uma [classe sealed](/conceitos/classes-sealed-em-dart):

```dart main.dart
sealed class FalhaNoEmprestimo implements Exception;

class JaEmprestado(final DateTime voltaEm) extends FalhaNoEmprestimo;

class LimiteAtingido(final int maximo) extends FalhaNoEmprestimo;

class SocioComMulta(final int centavos) extends FalhaNoEmprestimo;

String mensagem(FalhaNoEmprestimo falha) => switch (falha) {
  JaEmprestado(:final voltaEm) => 'Volta no dia ${voltaEm.day}. Quer entrar na fila?',
  LimiteAtingido(:final maximo) => 'Você já está com $maximo livros.',
  SocioComMulta(:final centavos) => 'Há $centavos centavos de multa em aberto.',
};

void main() {
  try {
    throw LimiteAtingido(3);
  } on FalhaNoEmprestimo catch (e) {
    print(mensagem(e));
  }
}
```

```text
Você já está com 3 livros.
```

Um `on` só pega a família toda, e o `switch` exige uma frase para cada caso. Criou um problema novo? O compilador cobra o texto.

## Traduzir na fronteira

O pacote de rede lança os erros **dele**. Se a tela conhecer esses erros, ela fica presa ao pacote. Traduza na porta de entrada:

```dart main.dart
class AcervoForaDoAr implements Exception {
  const AcervoForaDoAr(this.causa);
  final Object causa;

  @override
  String toString() => 'AcervoForaDoAr, por causa de: $causa';
}

Future<String> pedirAoServidor() async => throw const FormatException('<html>erro 503');

Future<String> buscarLivro() async {
  try {
    return await pedirAoServidor();
  } on FormatException catch (e, pilha) {
    Error.throwWithStackTrace(AcervoForaDoAr(e), pilha);
  }
}

Future<void> main() async {
  try {
    await buscarLivro();
  } on AcervoForaDoAr catch (e, pilha) {
    print(e);
    print('rastro começa em: ${pilha.toString().split('\n').first}');
  }
}
```

```text
AcervoForaDoAr, por causa de: FormatException: <html>erro 503
rastro começa em: #0      pedirAoServidor (main.dart:9:43)
```

- A **causa** foi guardada dentro. Nada se perde para a investigação.
- **`Error.throwWithStackTrace`** troca o erro e mantém o rastro **original**, o da função do servidor. Com um `throw` comum, o rastro começaria na tradução.

## O que guardar

| Guarde | Não guarde |
| --- | --- |
| Dados do caso: título, data, limite | A frase pronta para a tela |
| A causa original | Senha, CPF, chave de acesso |
| Um código curto, se houver | O objeto da tela inteiro |

A frase fica de fora porque muda com o **idioma** e com o lugar. O mesmo `LimiteAtingido` vira um aviso na tela do livro e um texto maior na de ajuda.

> [!sim] Nome de problema, e não de lugar
>
> `LimiteAtingido` diz o que houve. `ErroNaTelaDeEmprestimo` diz só onde estourou.

> [!nao] Vinte classes de erro
>
> Se a tela trata dez delas do mesmo jeito, as dez podem ser uma só. Crie um tipo quando alguém for **agir diferente** por causa dele.

> [!atencao] throw aceita qualquer coisa
>
> `throw 'deu ruim'` compila, porque o Dart deixa lançar qualquer objeto. Só que um texto não diz de que problema se trata: quem pega só consegue escrever `on String`, que serve para todos. A regra `only_throw_errors`, no `analysis_options.yaml`, impede esse atalho.
