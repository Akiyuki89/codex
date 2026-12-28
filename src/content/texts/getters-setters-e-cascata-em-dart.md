> [!definicao]
>
> Um **getter** é uma leitura que **calcula** a resposta. Um **setter** é uma escrita que passa por uma **conferência**. Quem usa vê um campo comum. A **cascata**, `..`, dá várias ordens ao mesmo objeto, sem repetir o nome.

> [!analogia] O painel do micro-ondas
>
> O visor mostra “faltam 40 segundos”. Esse número não está escrito em lugar nenhum: o aparelho **calcula** a cada instante. É o getter. Você digita 99:99, e ele não aceita: é o setter. E, quando você aperta potência, tempo e iniciar, um atrás do outro, sem sair da frente dele, é a cascata.

```animacao
painel-do-micro-ondas-fl
```

## get: calculado na hora

```dart main.dart
class Leitura {
  Leitura(this.total);

  final int total;
  int lidas = 0;

  int get faltam => total - lidas;
  bool get terminou => faltam == 0;
}

void main() {
  final iracema = Leitura(128);
  print(iracema.faltam);

  iracema.lidas = 100;
  print(iracema.faltam);
  print(iracema.terminou);
}
```

```text
128
28
false
```

`faltam` não foi guardado, nem atualizado. Ele é **calculado** toda vez que alguém lê, e por isso nunca fica velho. Na chamada, não leva parênteses: parece um campo.

A alternativa seria guardar um campo `faltam` e lembrar de acertá-lo a cada página. Um dia alguém esquece, e os dois números discordam.

## set: conferir na entrada

```dart main.dart
class Leitura {
  Leitura(this.total);

  final int total;
  int _lidas = 0;

  int get lidas => _lidas;

  set lidas(int valor) {
    if (valor < 0 || valor > total) {
      throw RangeError.range(valor, 0, total, 'lidas');
    }
    _lidas = valor;
  }
}

void main() {
  final iracema = Leitura(128);
  iracema.lidas = 100;
  print(iracema.lidas);

  try {
    iracema.lidas = 500;
  } on RangeError catch (e) {
    print(e);
  }
  print(iracema.lidas);
}
```

```text
100
RangeError (lidas): Invalid value: Not in inclusive range 0..128: 500
100
```

O valor de verdade mora em `_lidas`. A escrita passa pela porta, e a de 500 páginas foi barrada. O objeto **continuou certo**.

Sem o `set`, o campo é só de leitura para quem está fora. É um uso comum: `get lidas` público, `_lidas` escondido.

## Não crie por hábito

Quem vem de Java costuma escrever um par para cada campo. No Dart, isso é ruído:

```dart
class Livro {
  Livro(this.titulo);
  String titulo;
}
```

Se amanhã `titulo` precisar de conferência, você troca o campo por `get` e `set`, e **nenhuma chamada muda**. Ler um campo e ler um getter se escrevem do mesmo jeito.

## Cascata: várias ordens, um objeto

```dart main.dart
void main() {
  final antiga = ['Duda', 'Caio'];

  final fila = antiga.toList()
    ..add('Bia')
    ..sort();
  print(fila);
}
```

```text
[Bia, Caio, Duda]
```

Cada **`..`** fala com a lista e, no fim, o resultado é **a própria lista**, e não a resposta da última ordem. Compare com o ponto simples: `antiga.sort()` arruma a lista e não devolve nada.

No Flutter, a cascata aparece ao preparar um objeto na criação, como `AnimationController(...)..forward()`: criou, já mandou começar.

Se o objeto pode ser `null`, a primeira vem com interrogação: `fila?..add('Ana')..sort();`.

| Escrita | Resultado da expressão |
| --- | --- |
| `lista.add(1)` | O que `add` devolve |
| `lista..add(1)` | A lista |
| `lista?..add(1)` | A lista, ou `null` sem fazer nada |

> [!sim] Getter para pergunta rápida
>
> `estaAtrasado`, `faltam`, `nomeCompleto`: contas pequenas, sem efeito nenhum. Ler duas vezes dá o mesmo resultado.

> [!nao] Getter que trabalha pesado
>
> `estante.livros` que consulta o banco parece barato e não é. Se demora, muda algo ou pode falhar, faça um método com verbo: `carregarLivros()`.

> [!atencao] Getter não é promovido
>
> Depois de `if (socio.apelido != null)`, o Dart ainda trata `socio.apelido` como possível `null` se ele for um getter, porque a próxima leitura pode calcular outra coisa. Guarde em uma variável: `final apelido = socio.apelido;`. A explicação está em [null safety](/conceitos/null-safety-em-dart).
