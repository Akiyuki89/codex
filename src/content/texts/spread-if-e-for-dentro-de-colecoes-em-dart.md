> [!definicao]
>
> Dentro dos colchetes de uma lista, o Dart aceita **decisões** e **repetições**. O **`...`** (*spread*, “espalhar”) despeja outra coleção ali. O **`if`** põe ou não um item. O **`for`** cria um item por volta.

> [!analogia] A salada montada no balcão
>
> O atendente põe a alface e despeja o **pote inteiro** de grãos: é o `...`. “Quer tomate?” Se sim, entra: é o `if`. Depois põe **uma fatia de queijo para cada** pessoa da mesa: é o `for`. Tudo vai para a mesma tigela, na ordem do balcão.

```animacao
salada-no-balcao-fl
```

## Os três na mesma lista

```dart main.dart
void main() {
  final classicos = ['Iracema', 'Helena'];
  const socio = true;

  final vitrine = [
    'Novidades',
    ...classicos,
    if (socio) 'Acervo raro',
    for (var n = 1; n <= 2; n++) 'Gibi $n',
  ];
  print(vitrine);
}
```

```text
[Novidades, Iracema, Helena, Acervo raro, Gibi 1, Gibi 2]
```

Sem isso, seria preciso criar a lista, chamar `add`, abrir um `if`, chamar `add` de novo. Aqui, a lista tem **o formato do resultado**.

Um detalhe: esqueça os três pontos em `classicos`, e a lista inteira vira **um item só**, uma lista dentro da outra.

## if com else, e com molde

```dart main.dart
List<String> menu({required bool logado, String? recado}) => [
  'Catálogo',
  if (logado) 'Meus empréstimos' else 'Entrar',
  if (recado case final texto?) 'Aviso: $texto',
];

void main() {
  print(menu(logado: true, recado: 'Fechamos sexta'));
  print(menu(logado: false));
}
```

```text
[Catálogo, Meus empréstimos, Aviso: Fechamos sexta]
[Catálogo, Entrar]
```

`if (recado case final texto?)` se lê: “se houver recado, chame-o de `texto` e use”. Quando você só quer pôr o próprio valor, sem mudar nada, basta um **`?`** na frente:

```dart main.dart
List<String> linhas(String titulo, String? subtitulo, List<String>? notas) => [
  titulo,
  ?subtitulo,
  ...?notas,
];

void main() {
  print(linhas('Iracema', 'Lenda do Ceará', ['capa solta']));
  print(linhas('Helena', null, null));
}
```

```text
[Iracema, Lenda do Ceará, capa solta]
[Helena]
```

O **`...?`** faz o mesmo por uma coleção que pode não existir.

## Em Map e em Set

```dart main.dart
void main() {
  final padrao = {'dias': 14, 'renovacoes': 2};
  final deSocio = {...padrao, 'dias': 30};
  print(deSocio);

  final titulos = ['Iracema', 'Helena'];
  print({for (final t in titulos) t: t.length});
}
```

```text
{dias: 30, renovacoes: 2}
{Iracema: 7, Helena: 6}
```

Quando a chave se repete, vale a **última**. É um jeito curto de copiar trocando uma parte só.

## Onde você vai usar todo dia

No Flutter, `children` é uma lista de peças. E toda tela tem um pedaço que às vezes aparece:

```dart ficha.dart
import 'package:material_ui/material_ui.dart';

class Ficha extends StatelessWidget {
  const Ficha({super.key, required this.titulo, required this.autores, this.multa});

  final String titulo;
  final List<String> autores;
  final String? multa;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(titulo),
        for (final autor in autores) Text('por $autor'),
        if (multa != null) Text('Multa: $multa'),
      ],
    );
  }
}
```

```text Os textos na tela, em um teste
Sem multa: (Iracema, por José de Alencar)
Com multa: (Iracema, por José de Alencar, Multa: R$ 3,00)
```

Sem multa, a peça **não existe**. Não ficou um espaço vazio no lugar.

| Escreva | Faz |
| --- | --- |
| `...lista` | Despeja todos |
| `...?lista` | Despeja, se a lista existir |
| `if (x) item` | Entra só se `x` |
| `if (x) a else b` | Um ou outro |
| `for (final i in lista) f(i)` | Um item para cada |
| `?item` | Entra, se não for `null` |

> [!sim] Um if para várias peças
>
> `if (atrasado) ...[Text('Atrasado'), Text(multa)]` põe as duas de uma vez. Os colchetes criam uma listinha, e o `...` a despeja.

> [!nao] Lógica demais dentro da lista
>
> Três `if` dentro de um `for` escondem o desenho. Calcule antes, dê um nome ao resultado e deixe na lista só o que aparece.

> [!atencao] Spread copia a lista, e não os itens
>
> `[...a]` é uma lista **nova**. Acrescentar nela não mexe em `a`. Mas, se os itens forem objetos que mudam, as duas listas apontam para os mesmos. É a diferença entre copiar a lista de presença e clonar os alunos.
