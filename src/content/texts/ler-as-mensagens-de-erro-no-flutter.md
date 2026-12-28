> [!definicao]
>
> Uma mensagem de erro responde a três perguntas: **o que** aconteceu, **onde** e, muitas vezes, **como consertar**. Ela é comprida porque traz as três. O truque é saber em que linha está cada resposta.

> [!analogia] O médico que pergunta onde dói
>
> Você chega dizendo “estou mal”. O médico não receita por isso. Ele pergunta **o que** sente, **onde** dói e **quando** começou. A mensagem de erro já chega com a ficha preenchida. Quem fecha a janela sem ler está saindo do consultório com a ficha na mão, sem saber o que tem.

```animacao
ficha-do-medico-fl
```

## 1. Antes de rodar: o editor sublinha

```dart main.dart
void main() {
  final titulo = 'Vidas Secas';
  titulo = 'Capitães da Areia';
  print(titulo.tamanho);
}
```

```text
error - main.dart:3:3 - The final variable 'titulo' can only be set once. Try making 'titulo' non-final. - assignment_to_final_local
error - main.dart:4:16 - The getter 'tamanho' isn't defined for the type 'String'. Try importing the library that defines 'tamanho', correcting the name to the name of an existing getter, or defining a getter or field named 'tamanho'. - undefined_getter
```

Cada linha tem quatro partes, separadas por traços:

| Parte | No primeiro erro |
| --- | --- |
| Gravidade | `error`: não roda enquanto não corrigir |
| Lugar | `main.dart:3:3`, ou seja, linha 3, coluna 3 |
| O que houve, e uma sugestão | Uma variável `final` só recebe valor uma vez |
| Código | `assignment_to_final_local`, para pesquisar |

É o erro mais barato que existe: nem chegou a rodar.

## 2. Durante: a exceção

O programa começou e tropeçou. Vem a frase e, abaixo, a **pilha de chamadas** (*stack trace*): quem chamou quem.

```dart main.dart
String proximoDaFila(List<String> fila) {
  return fila[0];
}

void main() {
  final reservas = <String>[];
  print(proximoDaFila(reservas));
}
```

```text
Unhandled exception:
RangeError (length): Invalid value: Valid value range is empty: 0
#0      List.[] (dart:core-patch/growable_array.dart)
#1      proximoDaFila (main.dart:2:14)
#2      main (main.dart:7:9)
#3      _delayEntrypointInvocation.<anonymous closure> (dart:isolate-patch/isolate_patch.dart:313:19)
#4      _RawReceivePort._handleMessage (dart:isolate-patch/isolate_patch.dart:192:12)
```

1. **A primeira frase**: pediram a posição 0, e a faixa válida está vazia. Traduzindo: a lista não tem ninguém.
2. **`#0`** é o lugar exato, dentro do próprio Dart. Não é ali que se conserta.
3. **`#1`** é a **primeira linha sua**: `main.dart:2`. Comece por ela.
4. **`#2`** diz quem chamou: a linha 7.

O conserto está entre as duas suas. Ou `proximoDaFila` aprende a lidar com lista vazia, ou `main` não a chama nesse caso.

## 3. Ao desenhar: a tela reclama

Em modo de desenvolvimento, uma peça com erro vira um **retângulo vermelho** com o texto do problema. Na versão da loja, ele é cinza e mudo.

O caso mais famoso é outro: uma **faixa amarela e preta** na borda. A peça não coube.

```dart linha_do_livro.dart
import 'package:flutter/widgets.dart';

class LinhaDoLivro extends StatelessWidget {
  const LinhaDoLivro({super.key});

  @override
  Widget build(BuildContext context) {
    return const Row(
      textDirection: TextDirection.ltr,
      children: [
        SizedBox(width: 300, height: 40),
        SizedBox(width: 200, height: 40),
      ],
    );
  }
}
```


Em um celular com 360 de largura, duas peças que somam 500 não cabem:

```text No terminal, as primeiras linhas
══╡ EXCEPTION CAUGHT BY RENDERING LIBRARY ╞══════════════════════
The following assertion was thrown during layout:
A RenderFlex overflowed by 140 pixels on the right.

The relevant error-causing widget was:
  Row
  linha_do_livro.dart:8:18
```

- **O que:** `overflowed by 140 pixels on the right`. Sobraram 140 à direita. A conta bate: 500 menos 360.
- **Onde:** depois de `relevant error-causing widget`, está a peça e a linha.
- **Como:** mais abaixo, o texto sugere usar um `Expanded`. As soluções estão em [flex, espaço e estouro da tela](/conceitos/flex-espaco-e-estouro-da-tela-no-flutter).

## Frases que você vai encontrar

| Mensagem | Tradução | Primeira coisa a olhar |
| --- | --- | --- |
| `Null check operator used on a null value` | Um `!` prometeu que havia valor, e não havia | O `!` na linha indicada |
| `A RenderFlex overflowed by…` | Não coube na linha ou na coluna | Falta um `Expanded` ou rolagem |
| `Vertical viewport was given unbounded height` | Lista sem altura definida dentro de uma coluna | Falta um `Expanded` em volta da lista |
| `setState() called after dispose()` | A tela já fechou, e uma resposta atrasada tentou mexer nela | Conferir `mounted` antes |
| `MissingPluginException` | A parte nativa do pacote não está no aplicativo | Pare e rode de novo, sem hot reload |

> [!sim] Comece pelo primeiro
>
> Um erro no alto derruba os seguintes. Role até o **começo** da lista, corrija aquele e rode outra vez. Muitas vezes os outros dez somem juntos.

> [!nao] Envolver tudo em try e catch para calar
>
> O erro continua lá, agora sem mensagem. Você trocou uma dor com endereço por uma sem.

> [!atencao] Pesquise sem os seus dados
>
> Para procurar na internet, copie a **frase** e o **código** do erro. Tire o nome do arquivo, o caminho da sua pasta e o número de pixels. Quem teve o mesmo problema tinha outros números.
