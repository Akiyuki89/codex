> [!definicao]
>
> O **TalkBack** é o leitor de tela do Android. A pessoa desliza o dedo, ele pula de item em item e **fala** cada um. Ele não enxerga pixels: lê a **árvore de semântica**, uma descrição paralela em que cada item diz o que é, o que traz e o que faz. No Compose, você ajuda a escrever essa árvore.

> [!analogia] O locutor do jogo no rádio
>
> Pela televisão, você **vê** o gol. Pelo rádio, depende do **locutor**. O bom diz quem está com a bola, onde e o que aconteceu. O ruim diz “que jogada, olha só isso!”. E o pior lê **tudo**: a cor da chuteira, a marca da placa, a nuvem. O jogo é o mesmo. O que muda é quem conta.

```animacao
locutor-do-radio-kt
```

## Ouvir a tela

Esta é uma linha da agenda, bonita e muda:

```kotlin Linha.kt
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import br.com.passeador.R

@Composable
fun LinhaMuda(nome: String, minutos: Int, feito: Boolean, aoMarcar: () -> Unit) {
    Row {
        Icon(painterResource(R.drawable.pata), contentDescription = "Imagem de uma pata")
        Column { Text(nome); Text("$minutos min") }
        Icon(
            painterResource(R.drawable.pata),
            contentDescription = null,
            modifier = Modifier.clickable(onClick = aoMarcar),
        )
    }
}
```



Lemos a árvore de semântica dela, na ordem em que o leitor pararia. Entre colchetes está o **papel** do item, e entre parênteses, o que dá para **fazer** com ele:

```text
parada 1: Imagem de uma pata [Image]
parada 2: Rex
parada 3: 45 min
parada 4: (toque)
```

São quatro paradas. A primeira não serve para nada. A segunda e a terceira são **uma** informação partida. E a última, a única que faz algo, não diz **o quê**. Quem ouve só descobre que dá para tocar ali.

## A mesma linha, contada direito

```kotlin LinhaFalante.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import br.com.passeador.R

@Composable
fun LinhaDaAgenda(nome: String, minutos: Int, feito: Boolean, aoMarcar: (Boolean) -> Unit) {
    Row(
        Modifier
            .toggleable(value = feito, role = Role.Checkbox, onValueChange = aoMarcar)
            .semantics { stateDescription = if (feito) "passeio feito" else "falta passear" },
    ) {
        Icon(painterResource(R.drawable.pata), contentDescription = null)
        Column { Text(nome); Text("$minutos min") }
        Checkbox(checked = feito, onCheckedChange = null)
    }
}
```

```text
parada 1: falta passear Rex, 45 min [Checkbox] (toque)
```

Uma parada, com tudo: o estado, o nome, a duração, o que é e que dá para tocar. Foram quatro escolhas:

1. **O clique subiu para a linha.** `toggleable` e `clickable` **juntam** os filhos numa parada só. De quebra, a área de toque cresceu para todos.
2. **`contentDescription = null` no enfeite.** O nome do cão já está escrito. Nulo quer dizer “pule isto”, e é a resposta certa para decoração.
3. **O `Role`.** Com ele, o TalkBack diz que é uma caixa de seleção, no idioma da pessoa. Nunca escreva “botão” no texto.
4. **O estado com palavras suas.** “Falta passear” é melhor que “não marcado”.

O `Checkbox` com `onCheckedChange = null` fica só como desenho. Quem responde é a linha.

## Contar o que a tela mostra

```kotlin Ficha.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*

@Composable
fun Ficha(aviso: String, aoLigar: () -> Unit, aoApagar: () -> Unit) {
    Column {
        Text(
            "Hoje",
            Modifier.semantics { heading() },
            style = MaterialTheme.typography.headlineSmall,
        )
        Row(
            Modifier.semantics(mergeDescendants = true) {
                customActions = listOf(
                    CustomAccessibilityAction("Ligar para o tutor") { aoLigar(); true },
                    CustomAccessibilityAction("Apagar") { aoApagar(); true },
                )
            },
        ) { Text("Rex"); Text("às 9h") }

        Text(aviso, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
    }
}
```

```text
parada 1: Hoje [título]
parada 2: Rex, às 9h (ações: Ligar para o tutor, Apagar)
parada 3: Passeio salvo
```

- **`heading()`** marca um título. A pessoa pula de título em título, como você faz com os olhos.
- **`mergeDescendants`** junta textos soltos numa parada, quando não há clique.
- **`customActions`** oferece num menu o que os outros fazem deslizando. Um [gesto](/conceitos/gestos-no-compose) sozinho deixa muita gente de fora.
- **`liveRegion`** faz um texto ser falado quando muda, mesmo longe do dedo. Use pouco: um relógio com isso fala sem parar.

Desenhou com [Canvas](/conceitos/desenho-com-canvas-em-kotlin)? Para o leitor, não há nada ali até você escrever um `contentDescription` com o que o desenho **informa**: “45 minutos por dia, em média”.

## Testar

```kotlin LinhaTest.kt
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import org.junit.Rule
import org.junit.Test

class LinhaTest {
    @get:Rule val regra = createComposeRule()

    @Test
    fun conta_o_estado() {
        regra.setContent { LinhaDaAgenda("Rex", 45, feito = true) {} }

        regra.onNodeWithText("Rex")
            .assertHasClickAction()
            .assert(hasStateDescription("passeio feito"))
    }
}
```

Os testes de tela do Compose usam a **mesma árvore** do leitor. Se o teste não acha o botão, o TalkBack também não. A biblioteca `ui-test-junit4-accessibility` ainda procura sozinha rótulos vazios, alvos pequenos e pouco contraste.

**Dez minutos de olhos fechados**

```fluxo
Ligue o TalkBack nas configurações do aparelho
Deslize para a direita, do primeiro ao último item
Marque um passeio sem olhar
Abra uma janela e veja se dá para sair dela
Anote onde você se perdeu
```

> [!nao] A ordem da fala
>
> O leitor vai de cima para baixo e da esquerda para a direita. Se duas colunas saem misturadas, marque cada uma com `isTraversalGroup = true`. Para mudar a posição de um item, há o `traversalIndex`. Antes de usar, veja se o layout é que está fora de ordem.

> [!atencao] Descrever demais
>
> “Ícone azul de uma pata de cachorro” em cada linha obriga a pessoa a ouvir isso vinte vezes. Pergunte o que faria falta se o desenho sumisse. Se a resposta é nada, `null`. Se é uma ação, escreva o **verbo**: “Ligar para o tutor de Rex”.
