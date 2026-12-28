> [!definicao]
>
> Uma **função composable** é uma função comum com a anotação **`@Composable`**. Ela recebe dados e **descreve** como a tela deve estar para eles. Quando os dados mudam, o **Jetpack Compose**, a ferramenta de telas do Android, chama a função de novo e atualiza só o que ficou diferente.

> [!analogia] O pedido ao cabeleireiro
>
> Você senta na cadeira e diz: “curto dos lados, franja até a sobrancelha”. Descreveu **o resultado**. Não disse “agora levante a tesoura, corte dois centímetros, ande para a esquerda”. O profissional olha como o cabelo está, compara com o pedido e corta **só o que falta**. Você é a função composable. O cabeleireiro é o Compose.

```animacao
pedido-ao-cabeleireiro-kt
```

## Descrever, e não mandar

No jeito antigo, o código **mexia** na tela passo a passo:

```text
achar o texto → trocar as letras → se for zero, esconder o botão
→ se voltar a ser um, mostrar o botão de novo
```

Esqueceu um dos passos, a tela mente. No Compose, você escreve como ela **é** para cada valor:

```kotlin Fila.kt
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun FilaDePasseios(quantos: Int, aoComecar: () -> Unit) {
    if (quantos == 0) {
        Text("Nenhum passeio por enquanto")
    } else {
        Text("$quantos na fila")
        Button(onClick = aoComecar) { Text("Começar") }
    }
}
```

O que aparece com zero e com três:

```text
0: Nenhum passeio por enquanto
3: 3 na fila | Começar
```

É um `if` comum. Repetir também é um `for` comum. A tela é **Kotlin**, com tudo o que você já sabe.

## As regras da casa

- O nome começa com **maiúscula** e é um substantivo: `FilaDePasseios`, e não `mostrarFila`. Ele se lê como uma peça.
- Não devolve nada. Chamar **é** colocar na tela.
- Os dados entram pelos parâmetros. Os acontecimentos **saem** por funções, como `aoComecar`.

E uma composable só pode ser chamada de dentro de outra:

```kotlin Errada.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun Aviso(texto: String) {
    Text(texto)
}

fun aoReceberMensagem(texto: String) {
    Aviso(texto)
}
```

```text
Errada.kt:9:5: error: functions which invoke @Composable functions must be marked with the @Composable annotation
fun aoReceberMensagem(texto: String) {
    ^^^^^^^^^^^^^^^^^
Errada.kt:10:5: error: @Composable invocations can only happen from the context of a @Composable function
    Aviso(texto)
    ^^^^^
```

Não dá para “mandar aparecer” um aviso de qualquer canto. Você muda um **dado**, e a tela, que depende dele, mostra o aviso. A primeira da corrente é chamada pelo `setContent` da [Activity](/conceitos/activity-e-ciclo-de-vida-em-kotlin).

## Peças dentro de peças

Um composable pode receber **outro** como parâmetro. É assim que se faz uma moldura que serve para tudo:

```kotlin Cartao.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun Cartao(titulo: String, conteudo: @Composable () -> Unit) {
    Card {
        Column(Modifier.padding(16.dp)) {
            Text(titulo, style = MaterialTheme.typography.titleMedium)
            conteudo()
        }
    }
}

@Composable
fun CartaoDoRex() {
    Cartao("Rex") {
        Text("Passeia às 8h")
        Text("Não gosta de skate")
    }
}
```

Esse parâmetro se chama **encaixe** (*slot*). `Button` e `Card` funcionam do mesmo jeito: o `Text` dentro do botão é um encaixe que você preencheu.

## O que a anotação faz

O compilador do Kotlin tem um plugin do Compose. Ele acrescenta a cada função composable um parâmetro escondido, o **`Composer`**, uma espécie de caderno. Nele fica anotado o que foi chamado, em que ordem e com quais valores. Na próxima chamada, o Compose compara com o caderno e pula o que não mudou. É a [recomposição](/conceitos/recomposicao-em-kotlin).

Daí sai o motivo do erro acima: uma função comum não tem o caderno para passar adiante.

> [!nao] Fazer trabalho dentro da descrição
>
> A função pode ser chamada **muitas** vezes por segundo, ou nenhuma, se a peça não estiver visível. Buscar na internet, gravar no banco ou somar um contador ali dentro dá resultado imprevisível. Isso vai num clique, num ViewModel ou num [efeito](/conceitos/efeitos-colaterais-no-compose).

> [!atencao] A posição é a identidade
>
> Duas chamadas de `Contador()` no mesmo arquivo guardam números separados, porque o caderno registra **onde** cada uma foi chamada. Por isso a mesma função pode aparecer dez vezes sem se confundir. E por isso, numa lista que muda de ordem, você precisa dar uma [chave](/conceitos/lazycolumn-e-lazyrow-em-kotlin) a cada item.
