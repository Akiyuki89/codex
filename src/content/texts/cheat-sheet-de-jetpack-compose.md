> [!definicao]
>
> Uma página para **consultar** quem já escreve telas. Vale para o Compose da lista `2026.12.00` com o Material 3. A linguagem está na [cola do Kotlin](/conceitos/cheat-sheet-de-kotlin).

> [!analogia] Os acordes colados no violão
>
> Quem está aprendendo cola na lateral do violão um papel com os desenhos dos **acordes**: onde vai cada dedo no Sol, no Dó, no Ré. A música não está ali. Mas no meio da roda, quando a mão esquece, um olhar de meio segundo resolve, e ninguém percebe. Um dia o papel cai, e a pessoa nota que já não olhava para ele.

```animacao
acordes-no-violao-kt
```

## Uma tela inteira

```kotlin AgendaTela.kt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

data class Passeio(val id: Long, val cao: String, val hora: String)

@Composable
fun AgendaTela(passeios: List<Passeio>, aoMarcar: (String) -> Unit, modifier: Modifier = Modifier) {
    var nome by rememberSaveable { mutableStateOf("") }

    Scaffold(modifier.fillMaxSize()) { bordas ->
        Column(Modifier.padding(bordas).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Agenda", Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(nome, { nome = it }, Modifier.weight(1f), label = { Text("Cão") }, singleLine = true)
                Button(onClick = { aoMarcar(nome); nome = "" }, enabled = nome.isNotBlank()) { Text("Marcar") }
            }
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(passeios, key = { it.id }) { passeio ->
                    ListItem(supportingContent = { Text(passeio.hora) }) { Text(passeio.cao) }
                }
            }
        }
    }
}
```

## Arrumar na tela

| Quero | Uso |
| --- | --- |
| Um embaixo do outro, ou ao lado | `Column`, `Row` |
| Um sobre o outro | `Box`, com `Modifier.align` |
| Espaço igual entre os filhos | `Arrangement.spacedBy(8.dp)` |
| Empurrar para as pontas | `Arrangement.SpaceBetween` |
| Ocupar o que sobrar | `Modifier.weight(1f)`, dentro de `Row` ou `Column` |
| Quebrar a linha quando não couber | `FlowRow` |
| Decidir pelo espaço que tenho | `BoxWithConstraints` |

Mais: [Column, Row e Box](/conceitos/column-row-e-box-em-kotlin), [telas grandes](/conceitos/telas-grandes-e-dobraveis-em-kotlin).

## Modificadores, na ordem

```kotlin Ordem.kt
Modifier
    .fillMaxWidth()                    // 1. tamanho
    .clip(RoundedCornerShape(12.dp))   // 2. forma
    .background(cor)                   // 3. fundo, já cortado
    .clickable(onClick = aoTocar)      // 4. o toque pega a área toda
    .padding(16.dp)                    // 5. espaço por dentro
```

`padding` antes do `background` vira espaço **por fora**. Antes do `clickable`, encolhe a área de toque. Mais: [Modifier](/conceitos/modifier-em-kotlin).

## Estado

| Preciso | Uso |
| --- | --- |
| Lembrar entre redesenhos | `remember { mutableStateOf(0) }` |
| Lembrar ao girar e ao voltar | `rememberSaveable { }` |
| Recalcular quando algo muda | `remember(chave) { }` |
| Um sim ou não tirado de algo que muda muito | `remember { derivedStateOf { } }` |
| Ouvir o ViewModel | `vm.estado.collectAsStateWithLifecycle()` |
| Lista que avisa quando muda | `mutableStateListOf()` |

**O caminho do estado**

```fluxo
ViewModel | Guarda um `StateFlow` com o estado da tela.
Tela | Lê com `collectAsStateWithLifecycle` e passa para baixo.
Componente | Recebe valores e funções. Não conhece o ViewModel.
Toque | Chama a função, e o ViewModel cria o próximo estado.
```

Mais: [remember](/conceitos/remember-e-mutablestateof-em-kotlin), [elevação de estado](/conceitos/elevacao-de-estado-em-kotlin), [ViewModel](/conceitos/viewmodel-em-kotlin), [estado e eventos](/conceitos/estado-e-eventos-da-tela-em-kotlin).

## Efeitos

| Efeito | Quando roda |
| --- | --- |
| `LaunchedEffect(id) { }` | Ao entrar, e de novo se `id` mudar. Aceita `suspend` |
| `DisposableEffect(x) { onDispose { } }` | Igual, com limpeza na saída |
| `rememberCoroutineScope()` | Para um `launch` dentro de um clique |
| `rememberUpdatedState(f)` | Um efeito longo que precisa da função mais nova |
| `SideEffect { }` | Depois de cada desenho que deu certo |

Mais: [efeitos colaterais](/conceitos/efeitos-colaterais-no-compose).

## Listas

```kotlin Lista.kt
LazyColumn(state = rememberLazyListState(), contentPadding = PaddingValues(16.dp)) {
    item { Text("Hoje") }
    items(passeios, key = { it.id }, contentType = { "passeio" }) { passeio -> Cartao(passeio) }
}
```

Mais: [LazyColumn](/conceitos/lazycolumn-e-lazyrow-em-kotlin), [listas fluidas](/conceitos/listas-fluidas-no-compose), [Paging](/conceitos/paging-em-kotlin).

## Aparência

| Quero | Uso |
| --- | --- |
| Cor do tema | `MaterialTheme.colorScheme.primary` |
| Letra do tema | `MaterialTheme.typography.titleMedium` |
| Texto traduzido | `stringResource(R.string.marcar)` |
| Imagem do projeto | `painterResource(R.drawable.cao)` |
| Imagem da internet | `AsyncImage`, do [Coil](/conceitos/imagens-com-coil-em-kotlin) |
| Tema escuro | `isSystemInDarkTheme()` |

Mais: [temas](/conceitos/temas-cores-e-tipografia-em-kotlin), [Material 3](/conceitos/material-3-em-kotlin).

## Animar

| Quero | Uso |
| --- | --- |
| Um valor que vai até outro | `animateDpAsState(alvo)` e parentes |
| Aparecer e sumir | `AnimatedVisibility(visivel) { }` |
| Trocar um conteúdo por outro | `AnimatedContent(alvo) { }` |
| Itens que mudam de lugar na lista | `Modifier.animateItem()` |

Mais: [animações](/conceitos/animacoes-no-compose).

## Para todo mundo usar

| Regra | Como |
| --- | --- |
| Alvo de toque de 48 dp | `Modifier.minimumInteractiveComponentSize()` |
| Imagem que diz algo | `contentDescription = "Rex na coleira"` |
| Imagem de enfeite | `contentDescription = null` |
| Título de seção | `Modifier.semantics { heading() }` |
| Letra que acompanha a pessoa | Tamanho em `sp`, altura sem número fixo |

Mais: [TalkBack](/conceitos/talkback-e-semantica-no-compose), [fonte e contraste](/conceitos/tamanho-de-fonte-e-contraste-em-kotlin).

## Está lento?

```ramos
A rolagem engasga
> É a versão debug | Meça na [release](/conceitos/medir-em-aparelho-fraco-e-em-modo-release-em-kotlin) antes de mexer
> Redesenha o que não mudou | Use [tipos estáveis](/conceitos/tipos-estaveis-em-kotlin) e `key`
> Lê a rolagem na composição | Adie a leitura com `Modifier.offset { }` ou `graphicsLayer { }`
> Conta pesada no desenho | Leve ao ViewModel, ou use `remember(chave)`
```

Mais: [recomposições desnecessárias](/conceitos/recomposicoes-desnecessarias-em-kotlin), [os 16 milissegundos](/conceitos/os-16-milissegundos-de-cada-quadro-em-kotlin).

## Testar

```kotlin AgendaTelaTest.kt
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.Rule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class AgendaTelaTest {
    @get:Rule val tela = createComposeRule()

    @Test
    fun `marca o cão digitado`() {
        var marcado = ""
        tela.setContent { AgendaTela(emptyList(), aoMarcar = { marcado = it }) }

        tela.onNodeWithText("Marcar").assertIsNotEnabled()
        tela.onNodeWithText("Cão").performTextInput("Rex")
        tela.onNodeWithText("Marcar").performClick()

        assertEquals("Rex", marcado)
    }
}
```

```text
AgendaTelaTest
  ✔ marca o cão digitado
1 teste, 0 falhas
```

Mais: [testes de tela](/conceitos/testes-de-tela-no-compose), [testes de imagem](/conceitos/testes-de-imagem-da-tela-em-kotlin), [previews](/conceitos/previews-em-kotlin).

> [!nao] `mutableStateOf` sem `remember`
>
> O valor renasce a cada desenho, e o campo de texto parece não aceitar letras. O Lint avisa, com a regra `UnrememberedMutableState`.

> [!atencao] Uma tela, duas funções
>
> `AgendaRota(vm)` pega o ViewModel e chama `AgendaTela(estado, aoMarcar)`. A segunda recebe só valores e funções. É ela que tem prévia, teste e foto, e quase todo problema desta página fica mais curto com essa divisão.
