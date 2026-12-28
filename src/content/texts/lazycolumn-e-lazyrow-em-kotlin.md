> [!definicao]
>
> **`LazyColumn`** mostra uma lista comprida criando **só** os itens que estão à vista. *Lazy* quer dizer preguiçosa, no bom sentido: ela não trabalha antes da hora. **`LazyRow`** faz o mesmo na horizontal, e **`LazyVerticalGrid`**, em grade.

> [!analogia] O sushi na esteira
>
> O restaurante tem trezentos pratos no cardápio. Na sua frente cabem **oito**. O sushiman não prepara os trezentos quando você senta: ele põe os que passam por você, e o pratinho que saiu volta para a cozinha e é **usado de novo**. Você tem a impressão de uma esteira sem fim, e a cozinha trabalha com meia dúzia de pratinhos.

```animacao
sushi-na-esteira-kt
```

## Uma lista

```kotlin ListaDeCaes.kt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

data class Cao(val id: Long, val nome: String)

@Composable
fun ListaDeCaes(caes: List<Cao>, modifier: Modifier = Modifier) {
    LazyColumn(
        modifier = modifier,
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        item { Text("${caes.size} cães") }
        items(caes, key = { it.id }) { cao -> Text(cao.nome) }
    }
}
```

O bloco não é composable: é uma pequena [linguagem própria](/conceitos/criar-uma-dsl-em-kotlin). **`item`** acrescenta um, e **`items`**, uma lista.

`contentPadding` é espaço **dentro** da área que rola. Com `Modifier.padding`, os itens seriam cortados antes da borda.

## Quanto ela cria?

Dez mil itens de 60dp, numa tela de 891dp. Contamos quantos foram criados:

```kotlin Contagem.kt
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

var criados = 0

@Composable
fun DezMil() {
    LazyColumn(Modifier.fillMaxSize()) {
        items(10_000) {
            Box(Modifier.height(60.dp))
            DisposableEffect(Unit) { criados++; onDispose { } }
        }
    }
}
```

```text
de 10000, criados: 15
```

Uma `Column` teria criado os dez mil antes de mostrar o primeiro.

## A chave

Cada item pode guardar um estado, como “aberto” ou “marcado”. Onde ele fica preso? Sem `key`, à **posição**. Marcamos o Rex, que é o primeiro, e depois o removemos da lista:

```kotlin Chave.kt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Item(nome: String) {
    var marcado by remember { mutableStateOf(false) }
    Button(onClick = { marcado = true }) { Text(if (marcado) "$nome ✓" else nome) }
}

@Composable
fun SemChave(nomes: List<String>) {
    LazyColumn { items(nomes) { Item(it) } }
}

@Composable
fun ComChave(nomes: List<String>) {
    LazyColumn { items(nomes, key = { it }) { Item(it) } }
}
```

```text
sem key: Bia ✓ | Thor
com key: Bia | Thor
```

Sem chave, a **Bia** herdou a marca do Rex: ela passou a ser a primeira. Com a chave, a marca foi embora junto com o dono.

A chave precisa ser **única** e **estável**, e de um tipo que caiba num [Bundle](/conceitos/mudanca-de-configuracao-e-morte-do-processo-em-kotlin): número ou texto. O id do banco serve. A posição, não, porque é o mesmo que não ter. E duas iguais derrubam a tela com `IllegalArgumentException`.

## Saber e mandar rolar

```kotlin Rolagem.kt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import kotlinx.coroutines.launch

@Composable
fun ListaComVoltaAoTopo(nomes: List<String>) {
    val lista = rememberLazyListState()
    val escopo = rememberCoroutineScope()
    val desceu by remember { computedStateOf { lista.firstVisibleItemIndex > 0 } }

    if (desceu) {
        Button(onClick = { escopo.launch { lista.animateScrollToItem(0) } }) {
            Text("Voltar ao topo")
        }
    }
    LazyColumn(state = lista) { items(nomes) { Text(it) } }
}
```

O `computedStateOf` evita redesenhar a cada pixel rolado. O motivo está em [derivedStateOf e snapshotFlow](/conceitos/derivedstateof-e-snapshotflow-em-kotlin).

## Mais recursos

| Quero | Uso |
| --- | --- |
| Título que gruda no topo | `stickyHeader { }` |
| Animar entrada, saída e troca de lugar | `Modifier.animateItem()` no item, com `key` |
| Grade que se adapta à largura | `LazyVerticalGrid(GridCells.Adaptive(160.dp))` |
| Itens de tipos diferentes | `contentType = { ... }`, para reaproveitar melhor |
| Lista que vem aos pedaços da internet | [Paging](/conceitos/paging-em-kotlin) |

> [!nao] LazyColumn dentro de Column com verticalScroll
>
> A de fora oferece altura **infinita**, e a preguiçosa não sabe mais o que está à vista. O aplicativo cai com a mensagem *Vertically scrollable component was measured with an infinity maximum height constraints*. Ponha tudo numa LazyColumn só, com vários `item { }`.

> [!atencao] Filtre antes de entregar
>
> `items(caes.filter { it.ativo })` refaz o filtro toda vez que a tela é redesenhada. Com poucos itens, ninguém nota. Com milhares, a rolagem engasga. Deixe a conta no [ViewModel](/conceitos/viewmodel-em-kotlin) e entregue a lista pronta. Mais cuidados em [listas fluidas](/conceitos/listas-fluidas-no-compose).
