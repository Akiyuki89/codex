> [!definicao]
>
> **Navegar** é trocar a tela que está sendo mostrada, lembrando o caminho para poder **voltar**. As telas abertas formam uma **pilha** (*back stack*). No **Navigation 3**, a biblioteca recomendada hoje para aplicativos em Compose, essa pilha é uma **lista** que pertence a você, e o **`NavDisplay`** mostra o que está no topo.

> [!analogia] O baralho sobre a mesa
>
> Cada tela é uma carta. Você abre a agenda: uma carta na mesa. Toca no Rex: a carta dele vai **por cima**. Toca em Editar: mais uma. Só se vê a de cima. Para voltar, tire a carta do topo, e a de baixo está lá, do jeito que ficou. Quando resta uma só e você a tira, a mesa fica vazia: o aplicativo fechou.

```animacao
baralho-de-telas-kt
```

## A pilha e o NavDisplay

```toml libs.versions.toml (trecho)
navigation3-runtime = { module = "androidx.navigation3:navigation3-runtime", version = "1.2.2" }
navigation3-ui = { module = "androidx.navigation3:navigation3-ui", version = "1.2.2" }
```

```kotlin Passeador.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay
import kotlinx.serialization.Serializable

@Serializable data object Agenda : NavKey
@Serializable data class Ficha(val caoId: Int) : NavKey

@Composable
fun Passeador() {
    val pilha = rememberNavBackStack(Agenda)

    NavDisplay(
        backStack = pilha,
        onBack = { pilha.removeLastOrNull() },
        entryProvider = entryProvider {
            entry<Agenda> {
                TelaAgenda(aoAbrirCao = { id -> pilha.add(Ficha(id)) })
            }
            entry<Ficha> { chave ->
                TelaFicha(chave.caoId, aoVoltar = { pilha.removeLastOrNull() })
            }
        },
    )
}

@Composable
fun TelaAgenda(aoAbrirCao: (Int) -> Unit) {
    Column {
        Text("Agenda")
        Button(onClick = { aoAbrirCao(1) }) { Text("Rex") }
        Button(onClick = { aoAbrirCao(2) }) { Text("Bia") }
    }
}

@Composable
fun TelaFicha(caoId: Int, aoVoltar: () -> Unit) {
    Column {
        Text("Ficha do cão $caoId")
        Button(onClick = aoVoltar) { Text("Voltar") }
    }
}
```

São três partes:

1. **As chaves.** `Agenda` e `Ficha(1)` não são telas. São o **nome** delas, com o que precisam saber.
2. **A pilha.** `rememberNavBackStack` cria a lista e a guarda no giro e na [morte do processo](/conceitos/mudanca-de-configuracao-e-morte-do-processo-em-kotlin).
3. **O `entryProvider`.** Diz qual composable desenha cada chave.

Abrindo a Bia, girando o aparelho e usando o botão de voltar do sistema:

```text
abriu : Agenda | Rex | Bia
tocou : Ficha do cão 2 | Voltar
girou : Ficha do cão 2 | Voltar
voltou: Agenda | Rex | Bia
```

## A tela não conhece a pilha

`TelaAgenda` recebe `aoAbrirCao`, e só. É a [elevação de estado](/conceitos/elevacao-de-estado-em-kotlin) aplicada à navegação. Assim ela aparece numa [Preview](/conceitos/previews-em-kotlin), é testada sozinha, e num tablet pode abrir a ficha **ao lado** em vez de por cima.

## Movimentos comuns

A pilha é uma lista. Não há comando novo a decorar:

| Quero | Faço |
| --- | --- |
| Abrir uma tela | `pilha.add(Ficha(1))` |
| Voltar | `pilha.removeLastOrNull()` |
| Trocar a tela atual por outra | `pilha[pilha.lastIndex] = Ficha(2)` |
| Voltar ao começo | `while (pilha.size > 1) pilha.removeLastOrNull()` |
| Sair do login e não voltar a ele | `pilha.add(Agenda); pilha.removeAt(0)` |

## Barra de baixo com abas

Cada aba costuma ter a **sua** pilha: a pessoa abre o Rex na aba Agenda, vai para Mapa, volta, e o Rex continua aberto.

```kotlin Abas.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.navigation3.runtime.*
import androidx.navigation3.ui.NavDisplay
import kotlinx.serialization.Serializable

@Serializable data object Mapa : NavKey

@Composable
fun PasseadorComAbas() {
    val abas = listOf("Agenda" to rememberNavBackStack(Agenda), "Mapa" to rememberNavBackStack(Mapa))
    var atual by rememberSaveable { mutableIntStateOf(0) }
    val pilha = abas[atual].second

    Scaffold(bottomBar = {
        NavigationBar {
            abas.forEachIndexed { i, (nome, _) ->
                NavigationBarItem(
                    selected = i == atual,
                    onClick = { atual = i },
                    icon = { },
                    label = { Text(nome) },
                )
            }
        }
    }) { margem ->
        NavDisplay(
            backStack = pilha,
            modifier = Modifier.padding(margem),
            onBack = { pilha.removeLastOrNull() },
            entryProvider = entryProvider {
                entry<Agenda> { TelaAgenda { id -> pilha.add(Ficha(id)) } }
                entry<Ficha> { TelaFicha(it.caoId) { pilha.removeLastOrNull() } }
                entry<Mapa> { Text("O mapa") }
            },
        )
    }
}
```

```text
abriu Rex     : Ficha do cão 1 | Voltar | Agenda | Mapa
foi ao Mapa   : O mapa | Agenda | Mapa
voltou à aba  : Ficha do cão 1 | Voltar | Agenda | Mapa
```

## O ViewModel de cada tela

Sem nada a mais, um [ViewModel](/conceitos/viewmodel-em-kotlin) pedido dentro de uma tela pertence à **Activity**, e as fichas do Rex e da Bia dividiriam o mesmo. Para cada chave ter o seu, e ele ser descartado quando a carta sai da mesa, acrescente um **decorador**:

```kotlin Decoradores.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.lifecycle.viewmodel.navigation3.rememberViewModelStoreNavEntryDecorator
import androidx.navigation3.runtime.*
import androidx.navigation3.ui.NavDisplay

@Composable
fun ComViewModelPorTela() {
    val pilha = rememberNavBackStack(Agenda)
    NavDisplay(
        backStack = pilha,
        entryDecorators = listOf(
            rememberSaveableStateHolderNavEntryDecorator(),
            rememberViewModelStoreNavEntryDecorator(),
        ),
        entryProvider = entryProvider {
            entry<Agenda> { Text("Agenda") }
            entry<Ficha> { Text("Ficha ${it.caoId}") }
        },
    )
}
```

O primeiro guarda os [rememberSaveable](/conceitos/remembersaveable-em-kotlin) de cada tela. Ele já vem por padrão, e precisa ser repetido quando você escreve a lista.

> [!nao] Dois toques, duas telas
>
> A pessoa toca duas vezes depressa e a ficha abre duas vezes. Voltar parece não funcionar. Antes de acrescentar, confira: `if (pilha.last() != Ficha(id)) pilha.add(Ficha(id))`.

> [!atencao] E o NavController?
>
> A biblioteca anterior, Navigation Compose, usa um `NavController` que guarda a pilha escondida, com `NavHost` e `navController.navigate(...)`. Está em milhares de projetos, segue mantida, e o tipo de rota é o mesmo do [próximo artigo](/conceitos/navegacao-com-tipos-em-kotlin). Num projeto novo, comece pelo Navigation 3. Num antigo, há um guia oficial de migração, e não há pressa.
