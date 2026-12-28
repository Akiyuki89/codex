> [!definicao]
>
> **`rememberSaveable`** faz o mesmo que [remember](/conceitos/remember-e-mutablestateof-em-kotlin) e ainda **anota o valor** no pacote que o Android guarda fora do aplicativo. Quando a tela é recriada, ele lê a anotação e continua de onde parou.

> [!analogia] A mochila atrás da porta
>
> Quem mora em área de enchente deixa uma **mochila pronta** atrás da porta: documentos, remédio, uma muda de roupa. Se for preciso sair correndo, o essencial vai junto. Ninguém põe o sofá na mochila: ela é pequena, e o sofá se compra de novo. O que vai na mochila é o que **não dá para refazer**.

```animacao
mochila-atras-da-porta-kt
```

## O uso comum

```kotlin Busca.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable

@Composable
fun Filtro() {
    var soHoje by rememberSaveable { mutableStateOf(false) }
    var detalhes by remember { mutableStateOf(false) }

    Column {
        Button(onClick = { soHoje = !soHoje }) { Text("só hoje: $soHoje") }
        Button(onClick = { detalhes = !detalhes }) { Text("detalhes: $detalhes") }
    }
}
```

Ligamos os dois, e a tela foi recriada:

```text
antes : só hoje: true | detalhes: true
depois: só hoje: true | detalhes: false
```

## O que cabe na mochila

O pacote do Android, o **`Bundle`**, só aceita tipos simples: números, textos, booleanos, listas deles. Uma classe sua dá erro **ao rodar**:

```kotlin Recusa.kt
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable

class Filtros(val bairro: String, val soHoje: Boolean)

@Composable
fun Pesquisa() {
    val filtros = rememberSaveable { Filtros("Vila das Flores", true) }
}
```

```text
IllegalArgumentException:
Filtros@… cannot be saved using the current SaveableStateRegistry.
The default implementation only supports types which can be stored inside the Bundle.
Please consider implementing a custom Saver for this class and pass it to rememberSaveable().
```

Duas saídas. Se a classe pode ser [serializada](/conceitos/kotlinx-serialization-em-kotlin), isto é, transformada em dados simples, use **`rememberSerializable`**:

```kotlin Serial.kt
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSerializable
import kotlinx.serialization.Serializable

@Serializable
data class Filtros(val bairro: String = "todos", val soHoje: Boolean = false)

@Composable
fun FiltroCompleto() {
    var filtros by rememberSerializable { mutableStateOf(Filtros()) }

    Button(onClick = { filtros = filtros.copy(bairro = "Centro", soHoje = true) }) {
        Text("${filtros.bairro}, só hoje: ${filtros.soHoje}")
    }
}
```

```text
antes : Centro, só hoje: true
depois: Centro, só hoje: true
```

Se a classe não é sua, escreva um **`Saver`**: duas funções, uma que desmonta em tipos simples e outra que remonta.

```kotlin Saver.kt
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable

class Posicao(val latitude: Double, val longitude: Double)

val PosicaoSaver = listSaver<Posicao, Double>(
    save = { listOf(it.latitude, it.longitude) },
    restore = { Posicao(it[0], it[1]) },
)

@Composable
fun CentroDoMapa() {
    var centro by rememberSaveable(stateSaver = PosicaoSaver) {
        mutableStateOf(Posicao(-23.5, -46.6))
    }
}
```

## Quem guarda o quê

| | Giro da tela | Morte do processo | Aceita |
| --- | --- | --- | --- |
| `remember` | Perde | Perde | Tudo |
| `retain` | **Fica**, o mesmo objeto | Perde | Tudo que não aponte para a Activity |
| [ViewModel](/conceitos/viewmodel-em-kotlin) | **Fica**, o mesmo objeto | Perde | Tudo que não aponte para a Activity |
| `rememberSaveable` | **Fica**, uma cópia igual | **Fica**, uma cópia igual | Pouco, e em tipos simples |

O `retain` é o mais novo dos quatro. Serve para objetos caros da própria tela, como um tocador de vídeo.

## O que merece a mochila

| Vai | Não vai |
| --- | --- |
| O texto que a pessoa estava digitando | A lista que veio da internet |
| A aba escolhida | O cão inteiro. Guarde o id |
| A posição da rolagem | Uma foto |

Campo de texto e rolagem já fazem isso sozinhos: `rememberTextFieldState` e `rememberLazyListState` usam a mesma mochila.

> [!nao] Usar a mochila como banco
>
> Se a pessoa **fecha** o aplicativo de propósito, a mochila é jogada fora. Rascunho de mensagem, carrinho e preferência vão para o [disco](/conceitos/datastore-em-kotlin).

> [!atencao] Dentro de uma lista também funciona
>
> Um item de [LazyColumn](/conceitos/lazycolumn-e-lazyrow-em-kotlin) que sai da tela é descartado, e o seu `remember` some com ele. Com `rememberSaveable`, o valor volta quando o item reaparece. Para isso, ele é guardado pela `key` do item: mais um motivo para dar uma chave de verdade.
