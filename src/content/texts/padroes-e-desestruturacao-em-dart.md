> [!definicao]
>
> Um **padrão** (*pattern*) é um **desenho da forma** de um valor: “um mapa com um título que seja texto”. O Dart faz duas coisas com ele: **confere** se o valor tem aquela forma e, se tiver, **separa** as partes em variáveis.

> [!analogia] O raio X do aeroporto
>
> A mala passa, e o operador não abre nada. Ele procura **formas**: isto é um notebook, aquilo é uma garrafa. Se a forma combina, ele já sabe onde está e aponta: “tire o notebook”. Se não combina, a mala segue para outra esteira. O padrão é esse olhar: reconhece e localiza na mesma passada.

```animacao
bagagem-no-raio-x-fl
```

## Separar

```dart main.dart
class Livro(final String titulo, final int paginas);

void main() {
  final [primeiro, _, ultimo] = ['Ana', 'Bia', 'Caio'];
  final {'dias': dias} = {'dias': 14, 'multa': 75};
  final Livro(:titulo, paginas: total) = Livro('Iracema', 128);

  print('$primeiro e $ultimo, $dias dias');
  print('$titulo: $total páginas');

  var a = 1, b = 2;
  (a, b) = (b, a);
  print('$a $b');
}
```

```text
Ana e Caio, 14 dias
Iracema: 128 páginas
2 1
```

- **`[primeiro, _, ultimo]`**: uma lista de três. O `_` diz “há algo aqui, não me interessa”.
- **`{'dias': dias}`**: só a chave que interessa.
- **`Livro(:titulo, paginas: total)`**: os campos de um objeto. `:titulo` cria uma variável com o mesmo nome, e `paginas: total` dá outro.
- A última linha **troca** dois valores, sem variável de apoio.

Aqui você **afirma** a forma. Se a lista tivesse quatro itens, o programa cairia.

## Conferir e separar: if case

Quando a forma pode **não** combinar, use `if (valor case padrão)`:

```dart main.dart
void ler(Object resposta) {
  if (resposta case {'titulo': final String titulo, 'paginas': final int p}) {
    print('$titulo tem $p páginas');
  } else {
    print('Formato estranho: $resposta');
  }
}

void main() {
  ler({'titulo': 'Iracema', 'paginas': 128, 'ano': 1865});
  ler({'titulo': 'Helena', 'paginas': 'muitas'});
  ler('erro 500');
}
```

```text
Iracema tem 128 páginas
Formato estranho: {titulo: Helena, paginas: muitas}
Formato estranho: erro 500
```

Um `if` só conferiu que era um mapa, que as duas chaves existem, que os dois tipos batem **e** criou as variáveis. A chave a mais, `ano`, não atrapalha. Escrito com `is` e `[]`, seriam cinco conferências.

## No switch

```dart main.dart
String descrever(List<String> fila) => switch (fila) {
  [] => 'Ninguém na fila',
  [final so] => 'Só $so',
  [final a, final b] => '$a, depois $b',
  [final a, ..., final z] when fila.length > 10 => 'Fila enorme, de $a a $z',
  [final a, ...final resto] => '$a e mais ${resto.length}',
};

void main() {
  print(descrever([]));
  print(descrever(['Bia']));
  print(descrever(['Bia', 'Caio', 'Duda']));
}
```

```text
Ninguém na fila
Só Bia
Bia e mais 2
```

**`...`** é “qualquer quantidade no meio”. **`when`** soma uma pergunta. Vale o **primeiro** que combinar, de cima para baixo.

## O vocabulário

| Padrão | Combina com |
| --- | --- |
| `42`, `'livre'` | Exatamente aquele valor |
| `> 7`, `<= 0` | Uma faixa |
| `final x` | Qualquer coisa, e guarda em `x` |
| `final int x` | Só um inteiro, e guarda |
| `_` | Qualquer coisa, e esquece |
| `final x?` | Só se não for `null` |
| `'a' \|\| 'b'` | Um ou outro |
| `>= 1 && <= 5` | As duas condições |
| `[a, b]`, `{'k': v}`, `(a, b)` | Lista, mapa, record |
| `Livro(:titulo)` | Um objeto daquele tipo |

Eles **se encaixam** um no outro: um mapa com uma lista de objetos, por exemplo.

## No for

```dart main.dart
void main() {
  const visitas = [(nome: 'Bia', vezes: 4), (nome: 'Caio', vezes: 1)];

  for (final (:nome, :vezes) in visitas) {
    print('$nome veio $vezes');
  }
}
```

```text
Bia veio 4
Caio veio 1
```

> [!sim] Padrão na porta de entrada
>
> Resposta de servidor, arquivo, argumento de rota: descreva a forma esperada em um lugar só. O que não combinar cai no `else`, com uma mensagem clara.

> [!nao] Padrão gigante
>
> Um desenho de quinze linhas é tão ruim de ler quanto quinze `if`. Separe o de dentro em outra função.

> [!atencao] Um nome sozinho confunde
>
> Dentro de um `case`, `final x` **cria** uma variável e combina com tudo. Já `case limite:`, sem `final`, **compara** com a constante `limite`. Esquecer o `final` muda o sentido. O compilador costuma acusar, porque ali só cabe constante.
