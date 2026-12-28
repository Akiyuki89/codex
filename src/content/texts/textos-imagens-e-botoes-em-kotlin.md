> [!definicao]
>
> **`Text`** escreve, **`Image`** e **`Icon`** mostram figuras, e **`Button`** reage ao toque. São funções composable prontas. Você passa os dados, e o resto tem um valor padrão bom.

> [!analogia] O cartaz de cão perdido
>
> Todo cartaz de poste tem três partes. **PROCURA-SE** em letra enorme e os detalhes em letra miúda: textos com importâncias diferentes. A **foto**, que reconhece melhor que mil palavras. E as **tirinhas com o telefone**, para puxar: a única parte em que se mexe. Uma tela boa é um cartaz bom.

```animacao
cartaz-de-cao-perdido-kt
```

## O cartaz

```kotlin Cartaz.kt
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import br.com.passeador.R

@Composable
fun Cartaz(nome: String, detalhes: String, aoLigar: () -> Unit) {
    var avisou by remember { mutableStateOf(false) }

    Column {
        Text("Procura-se $nome", style = MaterialTheme.typography.headlineMedium)
        Image(
            painter = painterResource(R.drawable.pata),
            contentDescription = "Foto de $nome",
            modifier = Modifier.size(120.dp),
        )
        Text(detalhes, maxLines = 2, overflow = TextOverflow.Ellipsis)
        Button(
            onClick = { avisou = true; aoLigar() },
            enabled = !avisou,
        ) {
            Text(if (avisou) "Tutor avisado" else "Eu vi!")
        }
    }
}
```

```text
ligando para o tutor
depois de dois toques: Procura-se Thor | Caramelo, coleira azul, atende por Totó | Tutor avisado
```

O segundo toque não ligou de novo: com `enabled = false`, o botão fica apagado e ignora o dedo.

## Texto

| Quero | Uso |
| --- | --- |
| Tamanho e peso | `style = MaterialTheme.typography.titleLarge` |
| Cortar com “…” | `maxLines = 1, overflow = TextOverflow.Ellipsis` |
| Centralizar | `textAlign = TextAlign.Center`, com `fillMaxWidth` |
| Um pedaço em negrito | `buildAnnotatedString { withStyle(...) { append(...) } }` |
| Texto traduzível | `stringResource(R.string.passear)` |

Prefira o `style` do tema a um `fontSize = 22.sp` solto. No dia em que o título mudar, ele muda no aplicativo todo. Os textos aqui estão no código para o exemplo caber. No aplicativo, eles vão em [recursos](/conceitos/recursos-telas-e-idiomas-em-kotlin).

## Imagem

- **`painterResource`** serve para figura que **vem dentro** do aplicativo. Foto da internet pede uma [biblioteca como a Coil](/conceitos/imagens-com-coil-em-kotlin).
- **`contentScale`** diz como a foto se ajusta: `Crop` enche o espaço e corta as sobras, `Fit` mostra inteira e deixa vazios.

**`contentDescription`** é o que o leitor de tela **fala** para quem não enxerga. É obrigatório, e isso é de propósito:

| Figura | Descrição |
| --- | --- |
| Foto do cão | `"Foto de Thor"` |
| Ícone que **é** o botão | A ação: `"Ligar para o tutor"` |
| Enfeite, ou ícone ao lado do texto que já diz tudo | `null` |

`null` quer dizer “pode pular”. Melhor que “ícone de pata”, que só faz barulho.

## Ícones

O Google recomenda baixar os **Material Symbols** como vetor, no [site de ícones](https://fonts.google.com/icons), para a pasta `res/drawable`. A biblioteca antiga, com `Icons.Default.Phone`, parou de receber novidades e deixa a montagem mais lenta. Você ainda vai vê-la em muito tutorial.

```kotlin Ligar.kt
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.painterResource
import br.com.passeador.R

@Composable
fun BotaoLigar(nome: String, aoLigar: () -> Unit) {
    IconButton(onClick = aoLigar) {
        Icon(painterResource(R.drawable.pata), contentDescription = "Ligar para o tutor de $nome")
    }
}
```

`Icon` pinta a figura com uma cor só, a do tema. `Image` respeita as cores originais.

## Qual botão?

| Botão | Para |
| --- | --- |
| `Button` | A ação **principal**. Uma por tela |
| `FilledTonalButton` | Importante, sem brigar com a principal |
| `OutlinedButton` | Alternativa |
| `TextButton` | A menos importante: “Agora não” |
| `IconButton` | Ação conhecida por um símbolo |
| `FloatingActionButton` | A ação da tela que flutua no canto |

> [!nao] Um Text com clickable no lugar do botão
>
> `Text("Salvar", Modifier.clickable { })` parece igual. Só que o leitor de tela não avisa que é um botão, a área de toque fica do tamanho das letras e não há cor de apagado. Use um botão, e mude o visual dele se precisar.

> [!atencao] O toque duplo da ansiedade
>
> A pessoa toca duas vezes, e o pedido vai em dobro. `enabled = !enviando` resolve quase sempre, e é honesto: o botão **mostra** que já ouviu. Só não confie nele para dinheiro. Dois toques podem chegar antes de a tela se redesenhar, e a garantia tem de estar em quem envia.
