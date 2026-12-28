> [!definicao]
>
> **`CompositionLocal`** é um valor oferecido a **toda uma parte da árvore** de composables. Quem está abaixo lê com `.current`, sem que as funções do meio precisem recebê-lo e repassá-lo.

> [!analogia] O som ambiente da loja
>
> A música da loja sai de uma caixa no teto. Ninguém anda com um rádio na mão, passando de vendedor em vendedor até o provador. Quem está **dentro da loja** ouve. Se o setor infantil liga a **sua** caixinha, lá dentro se ouve a dela, e no resto, a de sempre. Mas ninguém anuncia por ali o preço do *seu* sapato: isso se diz a você, diretamente.

```animacao
som-ambiente-kt
```

## Você já usa

```kotlin Prontos.kt
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection

@Composable
fun Prontos() {
    Text("pacote:    " + LocalContext.current.packageName)
    Text("densidade: " + LocalDensity.current.density)
    Text("leitura:   " + LocalLayoutDirection.current)
    Text("letra:     " + LocalTextStyle.current.fontSize)
}
```

```text
pacote:    br.com.passeador
densidade: 3.0
leitura:   Ltr
letra:     16.0.sp
```

`MaterialTheme.colorScheme` também é um deles. Por isso um botão lá no fundo da tela sabe a [cor do tema](/conceitos/temas-cores-e-tipografia-em-kotlin).

## O seu

O Passeador mostra distâncias. Uns preferem quilômetros, outros metros, e umas trinta peças precisam saber disso.

```kotlin Unidade.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

enum class Unidade { Metros, Quilometros }

val LocalUnidade = staticCompositionLocalOf { Unidade.Metros }

@Composable
fun Distancia(metros: Int) {
    val texto = when (LocalUnidade.current) {
        Unidade.Metros -> "$metros m"
        Unidade.Quilometros -> "${metros / 1000.0} km".replace('.', ',')
    }
    Text(texto)
}

@Composable
fun CartaoDoPasseio() = Distancia(1_500)

@Composable
fun Tela() {
    CartaoDoPasseio()
    CompositionLocalProvider(LocalUnidade provides Unidade.Quilometros) {
        CartaoDoPasseio()
    }
}
```

```text
1500 m
1,5 km
```

O mesmo `CartaoDoPasseio()`, sem parâmetro nenhum, deu dois textos. `CompositionLocalProvider` vale só para o que está **entre as suas chaves**. Fora dele, vale o padrão.

## static ou não

| Função | Quando o valor muda | Use para |
| --- | --- | --- |
| `compositionLocalOf` | Só quem **leu** é refeito | Valor que muda durante o uso |
| `staticCompositionLocalOf` | **Tudo** dentro do provedor é refeito | Valor que quase nunca muda |

A versão `static` não anota quem leu. Ler sai mais barato, e mudar sai mais caro. Tema, idioma e unidade combinam com ela.

## Quando usar

Pergunte duas coisas:

1. **Quase todo mundo ali embaixo pode precisar?** Tema, sim. A lista de passeios, não.
2. **Existe um padrão que faz sentido?** Se a peça quebra sem o provedor, ela tem uma dependência escondida.

```kotlin SemPadrao.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

class Medidas(val margem: Int)

val LocalMedidas = staticCompositionLocalOf<Medidas> {
    error("Falta o TemaDoPasseador em volta desta tela")
}

@Composable
fun Cartao() {
    Text("margem ${LocalMedidas.current.margem}")
}
```

```text
Falta o TemaDoPasseador em volta desta tela
```

Quando não há padrão possível, falhe com uma frase que **diga o que falta**. É melhor que um `null` a dez telas dali.

> [!nao] Usar para não passar parâmetro
>
> `LocalPasseioAtual` parece cômodo. A peça deixa de dizer do que precisa, a [Preview](/conceitos/previews-em-kotlin) quebra, e ninguém descobre de onde vem o dado. Parâmetro é barulhento e **honesto**. Se são muitos, agrupe-os num objeto.

E o [ViewModel](/conceitos/viewmodel-em-kotlin) ou o banco? Também não vão por aqui. Quem entrega dependências ao aplicativo é a [injeção de dependência](/conceitos/injecao-de-dependencia-com-hilt).

> [!atencao] LocalContext dentro do onClick
>
> `.current` só pode ser lido **enquanto a tela é desenhada**. Dentro de um `onClick`, o compilador recusa. Leia antes, numa variável, e use a variável no clique: `val contexto = LocalContext.current`.
