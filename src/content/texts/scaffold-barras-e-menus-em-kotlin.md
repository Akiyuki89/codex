> [!definicao]
>
> O **`Scaffold`** é a estrutura de uma tela do [Material](/conceitos/material-3-em-kotlin): tem um lugar marcado para a barra de cima, a barra de baixo, o botão flutuante e os avisos. O resto é o conteúdo. O nome significa andaime.

> [!analogia] A primeira página do jornal
>
> Todo dia as notícias mudam, e a página é sempre a mesma: **nome do jornal** no alto, **índice** embaixo, e um quadrinho no canto com a previsão. O diagramador só encaixa as matérias do dia no meio, sem cobrir o cabeçalho. O Scaffold é essa página já diagramada.

```animacao
primeira-pagina-do-jornal-kt
```

## Uma tela completa

```kotlin TelaDaAgenda.kt
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TelaDaAgenda(passeios: List<String>, aoRemover: (String) -> Unit, aoDesfazer: () -> Unit) {
    val avisos = remember { SnackbarHostState() }
    val escopo = rememberCoroutineScope()

    Scaffold(
        topBar = { TopAppBar(title = { Text("Agenda") }) },
        snackbarHost = { SnackbarHost(avisos) },
    ) { espaco ->
        LazyColumn(Modifier.fillMaxSize().padding(espaco)) {
            items(passeios, key = { it }) { passeio ->
                TextButton(onClick = {
                    aoRemover(passeio)
                    escopo.launch {
                        val resposta = avisos.showSnackbar("$passeio removido", "Desfazer")
                        if (resposta == SnackbarResult.ActionPerformed) aoDesfazer()
                    }
                }) { Text(passeio) }
            }
        }
    }
}
```

A pessoa toca no Rex, vê o aviso e se arrepende:

```text
início  : Agenda | Rex às 8h | Bia às 9h
removeu : Agenda | Bia às 9h | Rex às 8h removido | Desfazer
desfez  : Agenda | Rex às 8h | Bia às 9h
```

**`showSnackbar`** é uma [função suspend](/conceitos/funcoes-suspend-em-kotlin): ela **espera** o aviso sumir ou a pessoa tocar, e devolve o que houve. Por isso precisa de um escopo.

## O espaço que ele entrega

O parâmetro `espaco` diz quanto as barras ocupam. **Aplique-o** no conteúdo. Sem isso, o primeiro item da lista fica escondido atrás da barra de cima, e o último, atrás da de baixo.

Numa lista, há um acabamento mais bonito: `contentPadding = espaco` no lugar de `Modifier.padding(espaco)`. Os itens passam **por baixo** da barra ao rolar, e mesmo assim o primeiro começa no lugar certo.

## A barra de cima

- **`navigationIcon`**: a seta de voltar, à esquerda.
- **`actions`**: até dois ou três ícones, à direita. O resto vai para o menu.
- **`scrollBehavior`**: a barra encolhe ou some conforme a lista rola.

## O menu de três pontos

```kotlin Menu.kt
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.res.painterResource
import br.com.passeador.R

@Composable
fun MenuDoCao(aoEditar: () -> Unit, aoApagar: () -> Unit) {
    var aberto by remember { mutableStateOf(false) }

    Box {
        IconButton(onClick = { aberto = true }) {
            Icon(painterResource(R.drawable.pata), contentDescription = "Mais opções")
        }
        DropdownMenu(expanded = aberto, onDismissRequest = { aberto = false }) {
            DropdownMenuItem(
                text = { Text("Editar") },
                onClick = { aberto = false; aoEditar() },
            )
            DropdownMenuItem(
                text = { Text("Apagar") },
                onClick = { aberto = false; aoApagar() },
            )
        }
    }
}
```

```text
fechado: (nada)
aberto : Editar | Apagar
editar o Rex
fechado: (nada)
```

Não existe “abrir o menu”. Existe `aberto = true`, e a tela obedece. O `Box` serve de âncora: o menu aparece encostado nele.

## Aviso ou pergunta?

| Situação | Peça |
| --- | --- |
| Deu certo, e a pessoa pode seguir | `Snackbar`, com “Desfazer” se couber |
| Vai apagar algo **sem volta** | `AlertDialog`, com o verbo no botão: “Apagar” |
| Várias opções ou um formulário curto | `ModalBottomSheet`, que sobe de baixo |

> [!nao] Perguntar “tem certeza?” para tudo
>
> A pessoa aprende a tocar em “Sim” sem ler, e no dia importante ela não lê também. Deixe desfazer, e guarde a pergunta para o que é irreversível.

## A barra de baixo

`NavigationBar` com um `NavigationBarItem` para cada destino. Use para **três a cinco** lugares principais, sempre visíveis, e com texto embaixo do ícone. Num tablet, ela deve virar uma coluna lateral. O `NavigationSuiteScaffold` faz essa troca sozinho: veja [telas grandes](/conceitos/telas-grandes-e-dobraveis-em-kotlin).

> [!atencao] Um Scaffold por tela
>
> Pôr um Scaffold dentro do outro soma os espaços: sobra um vão enorme no alto. Se o de fora já cuida da barra de baixo e o de dentro cuida da de cima, diga ao de dentro para não reservar de novo o que o de fora reservou, com `Modifier.consumeWindowInsets(espaco)` no conteúdo do de fora.
