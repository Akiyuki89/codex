> [!definicao]
>
> **Material Design** é o conjunto de regras visuais do Google: como é um botão, que espaço ele tem, o que acontece quando se toca nele. **Material 3** é a versão atual. A biblioteca **`material3`** traz essas peças prontas para o Compose.

> [!analogia] Os móveis da mesma coleção
>
> Você pode montar a sala com uma mesa daqui, uma cadeira dali e um armário da avó. Às vezes dá certo. Ou compra tudo da **mesma coleção**: a madeira combina, os puxadores são iguais, e a gaveta abre do mesmo jeito em todos. Se um dia quiser outra cor, a loja troca o **acabamento** da coleção inteira. Material 3 é a coleção, e o tema é o acabamento.

```animacao
moveis-da-colecao-kt
```

## Usar

O modelo do Android Studio já vem com ela. Tudo fica dentro de um **`MaterialTheme`**:

```kotlin FichaDoCao.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun FichaDoCao(nome: String, gostos: List<String>, modifier: Modifier = Modifier) {
    var lembrar by remember { mutableStateOf(false) }

    ElevatedCard(modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), Arrangement.spacedBy(8.dp)) {
            Text(nome, style = MaterialTheme.typography.titleLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                for (gosto in gostos) {
                    SuggestionChip(onClick = {}, label = { Text(gosto) })
                }
            }
            HorizontalDivider()
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    if (lembrar) "Lembrete ligado" else "Lembrete desligado",
                    Modifier.weight(1f),
                )
                Switch(checked = lembrar, onCheckedChange = { lembrar = it })
            }
        }
    }
}
```

```text
Rex | bola | água | Lembrete desligado
Rex | bola | água | Lembrete ligado
```

## O armário de peças

| Preciso de | Peças |
| --- | --- |
| Agir | `Button`, `IconButton`, `FloatingActionButton`, `SplitButton` |
| Escolher | `Checkbox`, `RadioButton`, `Switch`, `FilterChip`, `Slider` |
| Agrupar | `Card`, `ListItem`, `HorizontalDivider` |
| Escrever | `TextField`, `OutlinedTextField`, `SearchBar` |
| Avisar | `Snackbar`, `AlertDialog`, `Badge` |
| Mostrar espera | `CircularProgressIndicator`, `LinearProgressIndicator` |
| Data e hora | `DatePicker`, `TimePicker` |
| Mover-se | `NavigationBar`, `TopAppBar`, `ModalBottomSheet` |

Antes de desenhar uma peça, procure aqui. Uma chave de liga e desliga parece fácil. A pronta já arrasta com o dedo, tem 48dp de toque, muda de cor no modo escuro e é anunciada pelo leitor de tela.

## As cores têm papel, e não nome

No tema não há “azul”. Há **`primary`**, a cor principal, e **`onPrimary`**, a que se lê **em cima** dela. Cada peça usa o papel certo:

| Papel | Onde |
| --- | --- |
| `primary` / `onPrimary` | Botão principal e o texto dele |
| `surface` / `onSurface` | Fundo dos cartões e o texto deles |
| `error` / `onError` | Problema |

Sempre use o par. `onPrimary` foi escolhida para ter contraste com `primary`, no claro e no escuro. O assunto continua em [temas, cores e tipografia](/conceitos/temas-cores-e-tipografia-em-kotlin).

## Material You e Expressive

Dois nomes que você vai ouvir:

- **Material You** são as cores tiradas do **papel de parede** da pessoa, a partir do Android 12.
- **Material 3 Expressive** é a leva mais recente de peças e movimentos: botões que mudam de forma ao toque, barras flutuantes, indicadores ondulados. Várias se tornaram estáveis na versão 1.5. As que ainda não são pedem `@OptIn(ExperimentalMaterial3ExpressiveApi::class)`.

## Preciso parecer um aplicativo do Google?

Não. Trocando cores, formas e letras, a mesma coleção fica irreconhecível. E se a sua marca pede peças muito diferentes, dá para usar só as camadas de baixo, `foundation` e `ui`, e fazer a sua própria coleção. É bem mais trabalho: toque, foco, contraste e leitor de tela passam a ser **seus**.

> [!nao] Misturar material e material3
>
> Há duas bibliotecas com peças de mesmo nome: `androidx.compose.material`, a antiga, e `androidx.compose.material3`. Um `Button` importado da errada ignora o seu tema e aparece roxo no meio da tela. Se uma cor não obedece, confira o `import`.

> [!atencao] O exemplo da internet envelhece rápido
>
> As peças mudam de assinatura entre versões. Na 1.5, por exemplo, o `Slider` com `value` e `onValueChange` foi marcado como obsoleto, e o recomendado recebe um `SliderState`. O compilador avisa e diz o substituto. Leia o aviso em amarelo antes de procurar a resposta em fóruns: ele é de hoje, e o fórum, não.
