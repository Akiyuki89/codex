> [!definicao]
>
> Uma **exceção** é um aviso de que algo **não pôde ser feito**. Quem descobre o problema usa **`throw`** (“lançar”), e a execução **pula fora** dali. Ela sobe de função em função até achar um **`try`** com um **`catch`** que a pegue. Se ninguém pegar, o programa para.

> [!analogia] A batata quente
>
> Alguém recebe uma batata quente. Se tem luva, **segura** e resolve. Se não tem, **joga** para quem o chamou. Ela vai passando, de mão em mão, até achar alguém de luva. Se ninguém tiver, cai no chão, e a brincadeira acaba.

```animacao
batata-quente-fl
```

## Lançar e pegar

```dart main.dart
int lerPrazo(String texto) {
  final dias = int.parse(texto);
  if (dias <= 0) {
    throw ArgumentError.value(dias, 'dias', 'precisa ser positivo');
  }
  return dias;
}

void main() {
  for (final texto in ['14', 'quinze', '-3']) {
    try {
      print('Prazo: ${lerPrazo(texto)}');
    } on FormatException {
      print('"$texto" não é um número');
    } on ArgumentError catch (e) {
      print('Recusado: ${e.message}');
    }
  }
}
```

```text
Prazo: 14
"quinze" não é um número
Recusado: precisa ser positivo
```

- **`on Tipo`** escolhe o que pegar. São testados de cima para baixo, e vale o primeiro.
- **`catch (e)`** dá o objeto do erro. Só é preciso se você for usá-lo.
- O que não combinar com nenhum `on` **continua subindo**.

`int.parse` lançou a primeira exceção por conta própria. Muitas funções do Dart fazem isso.

## O rastro

Um segundo nome no `catch` recebe a **pilha de chamadas** (*stack trace*): por onde o erro passou.

```dart main.dart
void guardar(String titulo) {
  throw StateError('estante cheia');
}

void main() {
  try {
    guardar('Iracema');
  } catch (e, pilha) {
    print(e);
    print(pilha.toString().split('\n').first);
  }
}
```

```text
Bad state: estante cheia
#0      guardar (main.dart:2:3)
```

É o que vai para o registro. Para a pessoa, mostre outra coisa.

## finally: limpar a mesa

```dart main.dart
String abrir(bool cheio) {
  print('abre a gaveta');
  try {
    if (cheio) throw StateError('não cabe');
    return 'guardado';
  } finally {
    print('fecha a gaveta');
  }
}

void main() {
  print(abrir(false));
  try {
    abrir(true);
  } on StateError catch (e) {
    print(e.message);
  }
}
```

```text
abre a gaveta
fecha a gaveta
guardado
abre a gaveta
fecha a gaveta
não cabe
```

A gaveta foi fechada nas duas vezes, **até com o `return`** no meio. Arquivos, conexões e a rodinha de espera se encerram no `finally`.

Note que ali não havia `catch`: a função limpa a sujeira dela e deixa a batata subir.

## Passar adiante

Às vezes você quer anotar o erro e deixar outro resolver:

```dart main.dart
void salvar() => throw const FormatException('arquivo estragado');

void salvarAnotando() {
  try {
    salvar();
  } on FormatException {
    print('anotei no registro');
    rethrow;
  }
}

void main() {
  try {
    salvarAnotando();
  } on FormatException catch (e) {
    print('A tela mostra: ${e.message}');
  }
}
```

```text
anotei no registro
A tela mostra: arquivo estragado
```

**`rethrow`** relança **o mesmo erro, com o rastro original**. Um `throw e` no lugar começaria um rastro novo, e você perderia a linha em que tudo começou.

## Quem deve pegar?

| Lugar | O que faz |
| --- | --- |
| A função que falhou | Lança, ou limpa e deixa subir |
| O repositório de dados | Traduz: de “erro 503” para “acervo fora do ar” |
| A tela | Mostra uma mensagem e um botão de tentar de novo |
| A [rede de segurança](/conceitos/zones-em-dart) | Registra o que ninguém esperava |

> [!sim] Só pegue com luva
>
> Se o seu `catch` não sabe o que fazer, tire-o. O erro chega a quem sabe, com o rastro completo.

> [!nao] catch vazio
>
> `catch (_) {}` some com o problema. A tela fica em branco, e ninguém descobre por quê. No mínimo, registre.

> [!atencao] Não use exceção para o esperado
>
> “Livro não encontrado” em uma busca é uma resposta comum, e não um acidente. Devolva `null`, uma lista vazia ou um [resultado com motivo](/conceitos/erros-como-valores-em-dart). Deixe a exceção para o que atrapalhou o caminho.
