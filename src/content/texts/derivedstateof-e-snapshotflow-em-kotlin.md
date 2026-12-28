> [!definicao]
>
> **Estado derivado** é um valor calculado a partir de outro estado, que só avisa a tela quando **a resposta** muda, e não a cada mudança da entrada. **`computedStateOf`** e **`derivedStateOf`** criam esse valor. **`snapshotFlow`** faz a ponte: transforma a leitura de um estado num [Flow](/conceitos/flow-em-kotlin).

> [!analogia] O termômetro e o aviso de febre
>
> O termômetro da criança oscila o tempo todo: 36,4, 36,6, 36,5. Ninguém liga para o médico a cada décimo. A mãe só quer saber uma coisa: **passou de 37,8?** Essa resposta é “não, não, não, não” durante horas, e muda **uma vez**. O número é a entrada. O aviso é o estado derivado.

```animacao
aviso-de-febre-kt
```

## Contar para ver

A pessoa rola a lista, e o botão “Voltar ao topo” deve aparecer depois do primeiro item:

```kotlin Febre.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Direto(posicao: IntState) {
    val desceu = posicao.intValue > 0
    println("  Direto rodou")
    Text(if (desceu) "Voltar ao topo" else "")
}

@Composable
fun Derivado(posicao: IntState) {
    val desceu by remember { computedStateOf { posicao.intValue > 0 } }
    println("  Derivado rodou")
    Text(if (desceu) "Voltar ao topo" else "")
}
```

A posição passou por 0, 1, 2 e 3:

```text
posição 0
  Direto rodou
  Derivado rodou
posição 1
  Direto rodou
  Derivado rodou
posição 2
  Direto rodou
posição 3
  Direto rodou
```

`Direto` rodou quatro vezes. `Derivado`, duas: na estreia e quando a resposta virou “sim”. Numa lista de verdade, a rolagem muda a posição a cada quadro.

O `remember` em volta é obrigatório. Sem ele, um estado derivado novo nasceria a cada chamada.

## computedStateOf ou derivedStateOf

| | `computedStateOf` | `derivedStateOf` |
| --- | --- | --- |
| Desde | Compose 1.13 | Começo do Compose |
| Guarda o resultado? | Não. Refaz a conta a cada leitura | Sim |
| Boa para | Comparar, somar dois números | Filtrar ou ordenar uma lista |

```kotlin Cache.kt
import androidx.compose.runtime.computedStateOf
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue

fun main() {
    var contas = 0
    val computado by computedStateOf { contas++; "Rex" }
    repeat(3) { computado }
    println("computedStateOf: $contas contas")

    contas = 0
    val derivado by derivedStateOf { contas++; "Rex" }
    repeat(3) { derivado }
    println("derivedStateOf:  $contas conta")
}
```

```text
computedStateOf: 3 contas
derivedStateOf:  1 conta
```

Guardar tem custo: o `derivedStateOf` anota o resultado e quais estados foram lidos. Para um “é maior que zero?”, a anotação custa mais que a conta.

## Quando não usar nenhum

Se a resposta muda **tanto quanto** a entrada, não há o que economizar:

```kotlin NaoPrecisa.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Saudacao(nome: String, sobrenome: String) {
    val completo = "$nome $sobrenome"
    Text(completo)
}
```

E, se a entrada é um **parâmetro** e a conta é cara, basta [remember com chave](/conceitos/remember-e-mutablestateof-em-kotlin): `remember(passeios) { passeios.sortedBy { ... } }`.

> [!nao] derivedStateOf que não atualiza
>
> `remember { derivedStateOf { passeios.size } }`, com `passeios` vindo por **parâmetro**, fica preso na primeira lista. Ele só observa **estados** do Compose, e um parâmetro comum não é um. Ponha o parâmetro como chave do `remember`, ou deixe o derivado de lado.

## snapshotFlow: do Compose para o Flow

A busca do Passeador consulta o servidor. Uma consulta por letra é desperdício. Com um Flow, dá para usar os [operadores](/conceitos/operadores-de-flow-em-kotlin):

```kotlin Busca.kt
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.*
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds

@OptIn(FlowPreview::class)
@Composable
fun BuscaAoParar(campo: TextFieldState, buscar: suspend (String) -> Unit) {
    LaunchedEffect(campo) {
        snapshotFlow { campo.text.toString() }
            .debounce(300.milliseconds)
            .filter { it.length >= 2 }
            .collectLatest { buscar(it) }
    }
}
```

Quatro letras, uma a cada décimo de segundo, e uma pausa:

```text
digitou  "b"
digitou  "bi"
digitou  "bic"
digitou  "bico"
buscando "bico"
```

- **`debounce`** espera 300 milésimos de silêncio.
- **`filter`** ignora uma letra só.
- **`collectLatest`** abandona a busca anterior se vier uma nova.

> [!atencao] Vários valores do mesmo instante
>
> O bloco do `snapshotFlow` pode ler vários estados: `snapshotFlow { campo.text to filtro }`. O Compose garante que os dois são do **mesmo momento**, como numa foto. É daí que vem o nome *snapshot*. E ele não repete valor igual: se nada mudou, nada é emitido.
