> [!definicao]
>
> Um **preview** é uma função composable com a anotação **`@Preview`**. O Android Studio a desenha ao lado do código, **sem** instalar o aplicativo. Você muda uma cor e vê na hora.

> [!analogia] O provador da loja
>
> Você não compra a calça, vai à festa e só então descobre que ficou curta. Entra no **provador**: três espelhos, luz clara, luz fraca, com o sapato alto e com o baixo. Em dois minutos, viu a roupa em várias situações. O preview é o provador da tela. A festa, com gente de verdade, continua sendo o aparelho.

```animacao
provador-da-loja-kt
```

## O primeiro

```kotlin CaoNaLista.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp

@Composable
fun CaoNaLista(nome: String, minutos: Int, modifier: Modifier = Modifier) {
    Column(modifier.padding(16.dp)) {
        Text(nome, style = MaterialTheme.typography.titleMedium)
        Text(if (minutos == 0) "ainda não passeou" else "$minutos min hoje")
    }
}

@Preview(showBackground = true)
@Composable
private fun PreviewDoCaoNaLista() {
    MaterialTheme {
        Surface { CaoNaLista("Rex", 30) }
    }
}
```

No canto do editor, escolha **Split**: código de um lado, desenho do outro.

- O preview é **privado** e só existe para você. Ele não vai para nenhuma tela.
- Embrulhe no **tema** do aplicativo, ou as cores e letras saem as padrões.

## Várias situações de uma vez

As anotações podem ser empilhadas, e há conjuntos prontos:

```kotlin Situacoes.kt
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.tooling.preview.PreviewFontScale
import androidx.compose.ui.tooling.preview.PreviewLightDark
import androidx.compose.ui.tooling.preview.PreviewScreenSizes

@PreviewLightDark
@PreviewFontScale
@Composable
private fun CaoEmVariasSituacoes() {
    MaterialTheme {
        Surface { CaoNaLista("Bartolomeu Augusto Terceiro", 0) }
    }
}

@Preview(name = "Estreito", widthDp = 200)
@Preview(name = "Japonês", locale = "ja")
@PreviewScreenSizes
@Composable
private fun CaoEmVariosTamanhos() {
    MaterialTheme {
        Surface { CaoNaLista("Bia", 90) }
    }
}
```

| Anotação | Mostra |
| --- | --- |
| `@PreviewLightDark` | Claro e escuro |
| `@PreviewFontScale` | A letra em vários tamanhos |
| `@PreviewScreenSizes` | Celular, dobrável, tablet |
| `@Preview(widthDp = 200)` | A largura que você quiser |

Repare no nome comprido do primeiro. Um bom exemplo **incomoda** a tela: nome enorme, valor zero, lista vazia. Com “Rex”, tudo cabe.

## Uma lista de exemplos

Para ver a mesma peça com vários dados, entregue os dados a parte:

```kotlin Exemplos.kt
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.tooling.preview.PreviewParameter
import androidx.compose.ui.tooling.preview.PreviewParameterProvider

class MinutosDeExemplo : PreviewParameterProvider<Int> {
    override val values = sequenceOf(0, 30, 1_440)
}

@Preview(showBackground = true)
@Composable
private fun CaoComVariosMinutos(
    @PreviewParameter(MinutosDeExemplo::class) minutos: Int,
) {
    MaterialTheme { CaoNaLista("Rex", minutos) }
}
```

O Studio desenha um quadro para cada valor da lista.

## Quando o preview não funciona

O preview não tem servidor, banco nem [ViewModel](/conceitos/viewmodel-em-kotlin) de verdade. Uma tela que busca os próprios dados não consegue aparecer. A saída melhora o código inteiro: **separe** quem busca de quem mostra.

> [!sim] Fácil de mostrar
>
> `TelaDaAgenda(caes: List<Cao>, aoTocar: (Cao) -> Unit)` recebe tudo pronto. O preview entrega uma lista inventada, e o teste também.

> [!nao] Difícil de mostrar
>
> `TelaDaAgenda()` cria o ViewModel lá dentro, que cria o banco, que não existe no editor. É um sinal de que falta [elevar o estado](/conceitos/elevacao-de-estado-em-kotlin).

## O preview pode mais

- **Modo interativo**: o botão no topo do quadro deixa você tocar e digitar ali mesmo.
- **Rodar o preview**: o ícone ao lado da função instala **só aquela peça** no aparelho.
- **Inspeção**: aponta problemas de acessibilidade, como contraste fraco e área de toque pequena.

> [!atencao] Transforme o preview em teste
>
> O preview só avisa se alguém olhar. Existe uma ferramenta que fotografa cada `@Preview`, guarda a imagem e reclama quando ela muda sem querer. As funções são as mesmas que você já escreveu. Veja [testes de imagem da tela](/conceitos/testes-de-imagem-da-tela-em-kotlin).
