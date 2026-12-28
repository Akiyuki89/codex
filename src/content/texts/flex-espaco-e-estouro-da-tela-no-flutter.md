> [!definicao]
>
> **Estouro** (*overflow*) é quando as peças de uma `Row` ou `Column` somam **mais** do que o espaço. Em desenvolvimento, o Flutter pinta uma **faixa amarela e preta** no lugar que passou. Na versão da loja a faixa some, e o conteúdo fica cortado.

> [!analogia] A mala que não fecha
>
> Você coloca o casaco, as botas, os livros, e a mala não fecha. Sentar em cima não é solução. Há quatro: **dobrar** melhor uma peça, levar uma versão **menor**, pôr parte em **outra mala** ou usar uma mala com **zíper de expansão**. Escolher depende do que você está levando. Bota não dobra.

```animacao
mala-que-nao-fecha-fl
```

## Como a fila mede

O estouro deixa de ser surpresa quando se conhece a ordem:

**O que uma Row faz**

```fluxo
1. Mede as peças comuns, dizendo a cada uma: use a largura que quiser
2. Soma e vê quanto sobrou
3. Divide a sobra entre os Expanded e Flexible
4. Coloca cada uma no lugar
```

O problema está no passo 1. Um `Text` que pode usar “a largura que quiser” usa a da frase inteira, **em uma linha só**. Ele não sabe que há uma borda.

```dart linha.dart
import 'package:material_ui/material_ui.dart';

const linhaRuim = Row(
  children: [
    Icon(Icons.menu_book),
    Text('Triste Fim de Policarpo Quaresma, de Lima Barreto'),
  ],
);
```

```text Em uma tela de 320
Sem Expanded: texto com 328 de largura e 1 linha
  A RenderFlex overflowed by 32 pixels on the right.
Com Expanded: texto com 296 de largura e 2 linhas
```

Com o `Expanded`, o texto passou para o passo 3. Recebeu um limite de verdade e quebrou em duas linhas.

## Os quatro consertos

| O que estoura | Conserto | Na mala |
| --- | --- | --- |
| Texto em uma `Row` | `Expanded` em volta, com `maxLines` se quiser | Dobrar |
| Figura grande | `Flexible`, ou tamanho e `fit` | Levar menor |
| Várias etiquetas ou botões | [`Wrap`](/conceitos/wrap-e-fluxo-no-flutter): passa para a linha de baixo | Outra mala |
| Formulário comprido | `SingleChildScrollView` | Zíper de expansão |

## Caso 1: o teclado abriu

A tela de reserva cabia. O campo ganhou o foco, o teclado tomou metade da altura e apareceu `overflowed by … pixels on the bottom`. O conteúdo não mudou: mudou a janela. Deixe rolar:

```dart
import 'package:material_ui/material_ui.dart';

const tela = Scaffold(
  body: SingleChildScrollView(
    padding: EdgeInsets.all(16),
    child: Column(
      children: [
        SizedBox(height: 300, child: Placeholder()),
        TextField(decoration: InputDecoration(labelText: 'Nome')),
        TextField(decoration: InputDecoration(labelText: 'Telefone')),
      ],
    ),
  ),
);
```

`Placeholder` desenha um X no lugar de algo que ainda virá.

## Caso 2: a lista dentro da coluna

```dart lista.dart
import 'package:material_ui/material_ui.dart';

final errada = Column(
  children: [
    const Text('Reservas'),
    ListView(children: const [Text('Iracema'), Text('Helena')]),
  ],
);
```

```text
Vertical viewport was given unbounded height.
```

Traduzindo: a coluna disse “use a altura que quiser”, e a lista, que quer **toda** a altura disponível, perguntou “toda é quanto?”. Infinito não é resposta.

- **`Expanded(child: ListView(...))`**: a lista fica com a sobra. É o conserto certo em quase todo caso.
- **`shrinkWrap: true`**: a lista mede todos os itens e fica do tamanho deles. Serve para meia dúzia. Com mil, ela monta os mil de uma vez.
- Se **tudo** deve rolar junto, título e lista, use [slivers](/conceitos/slivers-no-flutter).

## Caso 3: só em alguns aparelhos

Funciona no seu e estoura no de outra pessoa. Os suspeitos: tela mais estreita, **letra aumentada** nas configurações, um idioma com palavras longas ou um nome de verdade no lugar do “João” do teste. Teste com 320 de largura e a letra dobrada, e a maioria aparece.

> [!sim] Dado de verdade desde o começo
>
> Use “Memórias Póstumas de Brás Cubas”, e não “Livro 1”. O título comprido mostra o estouro no primeiro dia.

> [!nao] Diminuir a letra até caber
>
> Na próxima frase, falta de novo, e agora ninguém lê. `FittedBox`, que encolhe o conteúdo, é para número grande de placar, e não para texto corrido.

> [!atencao] Onde está a peça culpada
>
> A mensagem no terminal traz `The relevant error-causing widget was`, com arquivo e linha. Ela aponta a **fila** que estourou. A peça a mexer está **dentro** dela, e costuma ser a que tem texto. Clique no caminho, e o editor abre no lugar.
