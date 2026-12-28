> [!definicao]
>
> Um **layout adaptável** se arruma conforme o **espaço da janela** neste momento. Um tablet com a tela dividida pode dar menos espaço que um celular deitado. A **`WindowSizeClass`** resume esse espaço em faixas com nome, para você decidir por elas.

> [!analogia] A mesa dobrável do acampamento
>
> Fechada, cabe um prato: come-se em turnos, primeiro a comida, depois a sobremesa. **Aberta**, cabem os dois lado a lado. A comida é a mesma. Ninguém pergunta a marca da mesa: olha-se **quanto espaço há**. E ela pode ser aberta no meio do almoço, sem ninguém jogar o prato fora e se servir de novo.

```animacao
mesa-dobravel-kt
```

## As faixas

| Largura da janela | Faixa | Exemplo comum |
| --- | --- | --- |
| Até 599 dp | Compacta | Celular em pé |
| 600 a 839 dp | Média | Tablet em pé, dobrável aberto |
| 840 dp ou mais | Expandida | Tablet deitado |
| 1.200 dp ou mais | Grande | Janela num monitor |

Para a altura vale o mesmo raciocínio: abaixo de 480 dp, é compacta. É o celular **deitado**, onde barra em cima e barra embaixo comem a tela toda.

## Lista e detalhe

```kotlin Adapta.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.window.core.layout.WindowSizeClass.Companion.WIDTH_DP_EXPANDED_LOWER_BOUND

@Composable
fun AgendaAdaptavel() {
    val janela = currentWindowAdaptiveInfoV2().windowSizeClass
    val duasColunas = janela.isWidthAtLeastBreakpoint(WIDTH_DP_EXPANDED_LOWER_BOUND)
    var escolhido by rememberSaveable { mutableStateOf<String?>(null) }

    if (duasColunas) {
        Row {
            Lista(aoEscolher = { escolhido = it }, Modifier.weight(0.4f))
            Ficha(escolhido, Modifier.weight(0.6f))
        }
    } else if (escolhido == null) {
        Lista(aoEscolher = { escolhido = it })
    } else {
        Ficha(escolhido)
    }
}

@Composable
fun Lista(aoEscolher: (String) -> Unit, modifier: Modifier = Modifier) {
    Column(modifier) {
        for (nome in listOf("Rex", "Bia")) {
            TextButton(onClick = { aoEscolher(nome) }) { Text(nome) }
        }
    }
}

@Composable
fun Ficha(nome: String?, modifier: Modifier = Modifier) {
    Text(if (nome == null) "Escolha um cão" else "Ficha: $nome", modifier)
}
```

O mesmo código em três janelas, tocando na Bia em cada uma:

```text
411 dp  antes : Rex | Bia
411 dp  depois: Ficha: Bia
700 dp  antes : Rex | Bia
700 dp  depois: Ficha: Bia
1280 dp antes : Escolha um cão | Rex | Bia
1280 dp depois: Ficha: Bia | Rex | Bia
```

`Lista` e `Ficha` **não sabem** em que janela estão. Só a função de cima decide. É isso que evita ter dois aplicativos num só.

## As peças prontas

A biblioteca `material3.adaptive` traz esse trabalho feito:

- **`NavigableListDetailPaneScaffold`**: lista e detalhe, com o gesto de voltar e a animação.
- **`NavigableSupportingPaneScaffold`**: conteúdo principal e um painel de apoio.
- **`NavigationSuiteScaffold`**: barra embaixo no celular, trilho na lateral quando há largura.

```kotlin Menu.kt
import androidx.compose.material3.*
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.runtime.*

@Composable
fun MenuDoPasseador() {
    var atual by remember { mutableIntStateOf(0) }

    NavigationSuiteScaffold(navigationSuiteItems = {
        listOf("Agenda", "Mapa").forEachIndexed { i, nome ->
            item(selected = i == atual, onClick = { atual = i }, icon = { }, label = { Text(nome) })
        }
    }) {
        Text("Tela $atual")
    }
}
```

## A dobra

Num dobrável, a janela pode ter um **vinco** no meio, e ninguém quer um botão em cima dele. As peças da biblioteca já desviam. Se precisar decidir por conta própria, `currentWindowAdaptiveInfoV2().windowPosture` conta onde ficam as dobras e se o aparelho está **meio aberto**, apoiado como um notebook. É a posição boa para vídeo em cima e controles embaixo.

## Travar a orientação acabou

Por anos, a saída foi escrever `screenOrientation="portrait"` no manifesto. Em telas com a menor largura de **600 dp ou mais**, o Android ignora esse pedido nos aplicativos que miram o 16, e quem mira o 17 já não tem como pedir exceção. O aplicativo **vai** ser girado, dividido e redimensionado. Prepare-o:

1. Teste em 411, 700 e 1280 dp. Uma [Preview](/conceitos/previews-em-kotlin) para cada resolve boa parte.
2. Guarde o que importa com [rememberSaveable](/conceitos/remembersaveable-em-kotlin) ou no ViewModel.
3. Limite a largura do texto: `Modifier.widthIn(max = 600.dp)`. Uma linha de um lado ao outro do tablet cansa.

> [!nao] Perguntar se é tablet
>
> `if (ehTablet)` falha no tablet dividido, no dobrável fechado e no celular ligado a um monitor. A pergunta certa é **quanto espaço tenho agora**.

> [!atencao] Dentro de um cartão, pergunte ao cartão
>
> A `WindowSizeClass` fala da janela inteira. Uma peça que mora numa coluna estreita precisa saber do **seu** espaço. Para isso existe o `BoxWithConstraints`, que entrega o `maxWidth` de onde está. Ele custa mais que um `Box`, então use onde a peça de fato muda de forma.
