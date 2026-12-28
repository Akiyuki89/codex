> [!definicao]
>
> Uma lista **fluida** entrega cada item novo dentro do tempo de um quadro. A `LazyColumn` já cria só o que aparece. O que sobra para você é não a fazer trabalhar **duas vezes** no mesmo item e deixar cada item **barato** de montar.

> [!analogia] As bandejas do refeitório
>
> No refeitório, a fila anda porque a bandeja usada **volta**, é lavada e serve ao próximo. Ninguém fabrica bandeja por pessoa. E as de **sopa**, fundas, ficam numa pilha separada das de **salada**: pegar a errada atrasa mais que esperar. O prato já vem **montado** da cozinha. Quem corta o tomate no balcão para a fila inteira.

```animacao
bandejas-do-refeitorio-kt
```

## A ordem das coisas

**Quando a rolagem soluça**

```fluxo
Meça na versão final, num aparelho comum
Ponha key nos itens
Tire contas e formatação de dentro do item
Confira o tamanho das imagens
Diga o contentType, se há formatos diferentes
Só então mexa nos ajustes da lista
```

Os primeiros passos resolvem quase tudo. O artigo de [LazyColumn](/conceitos/lazycolumn-e-lazyrow-em-kotlin) mostra o básico. Aqui, medimos o que cada um muda.

## A chave, contando

A agenda tem dez passeios, do mais recente ao mais antigo. O último é editado e **sobe** para o topo. Quantos itens rodam de novo?

```kotlin Agenda.kt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect

data class Passeio(val id: Int, val cao: String)

var rodou = 0

@Composable
fun Linha(passeio: Passeio) {
    SideEffect { rodou++ }
    Text(passeio.cao)
}

@Composable
fun SemChave(passeios: List<Passeio>) = LazyColumn { items(passeios) { Linha(it) } }

@Composable
fun ComChave(passeios: List<Passeio>) = LazyColumn { items(passeios, key = { it.id }) { Linha(it) } }
```

```text
sem key: 10 linhas refeitas
com key: 0 linhas refeitas
```

Sem a chave, a lista só conhece a **posição**. O item da posição 1 mudou, o da 2 também, e assim até o fim. Com a chave, ela percebe que os mesmos itens **trocaram de lugar**, e não refaz nenhum.

A chave precisa ser única, sempre a mesma para o mesmo item, e de um tipo simples, como `Int`, `Long` ou `String`. Nunca o índice: seria o mesmo que não ter.

## O formato

Ao rolar, a lista **reaproveita** a estrutura de quem saiu para montar quem entra. Se saiu um título e vai entrar um passeio, a estrutura não serve. O **`contentType`** separa as pilhas:

```kotlin Historico.kt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

sealed interface Item {
    val chave: String
    data class Mes(val nome: String) : Item { override val chave = "mes-$nome" }
    data class Passeio(val id: Long, val linha: String) : Item { override val chave = "passeio-$id" }
}

@Composable
fun Historico(itens: List<Item>) {
    LazyColumn {
        items(itens, key = { it.chave }, contentType = { it::class }) { item ->
            when (item) {
                is Item.Mes -> Text(item.nome, style = MaterialTheme.typography.titleLarge)
                is Item.Passeio -> Text(item.linha)
            }
        }
    }
}
```

Numa lista em que todos são iguais, não precisa.

## O item pronto

Repare que `Passeio` traz `linha`, um texto já montado. A diferença está em **quando** a conta é feita. Este programa conta as formatações de data, com 1.000 passeios:

```kotlin Pronto.kt
import java.time.LocalDate
import java.time.format.DateTimeFormatter

var formatou = 0
val formato: DateTimeFormatter = DateTimeFormatter.ofPattern("d 'de' MMMM")
fun texto(dia: LocalDate): String { formatou++; return dia.format(formato) }

fun main() {
    val dias = List(1_000) { LocalDate.of(2026, 1, 1).plusDays(it % 365L) }

    repeat(5) { dias.take(12).forEach { texto(it) } }
    println("no item, indo e voltando 5 vezes: $formatou")

    formatou = 0
    val pronto = dias.distinct().associateWith { texto(it) }
    repeat(5) { dias.take(12).forEach { pronto.getValue(it) } }
    println("antes, uma vez por dia do ano: $formatou")
    println(pronto[LocalDate.of(2026, 3, 9)])
}
```

```text
no item, indo e voltando 5 vezes: 60
antes, uma vez por dia do ano: 365
9 de março
```

O total de contas **aumentou**, de 60 para 365. E mesmo assim é melhor: elas saíram da rolagem, onde o prazo é de 16 ms, e foram para o [ViewModel](/conceitos/viewmodel-em-kotlin), em outra thread, onde ninguém está esperando. Desempenho percebido é, muitas vezes, questão de **hora**, e não de quantidade.

Outras contas escondidas dentro do item:

- **`lista.indexOf(item)`** percorre a lista inteira, a cada item. Use `itemsIndexed`.
- **`passeios.filter { }`** dentro de `items(...)` refaz o filtro a cada desenho.
- **Ler `LocalContext` ou coletar um `Flow` em cada item**. Leia uma vez, acima da lista, e passe pronto.

## Preparar os próximos

A lista monta alguns itens **antes** de eles aparecerem. O padrão adianta de 10% a 50% da altura da tela e serve à maioria. Para itens muito altos, como fotos que ocupam quase tudo, aumente a janela:

```kotlin Fotos.kt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.layout.LazyLayoutCacheWindow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun Fotos(enderecos: List<String>) {
    LazyColumn(cacheWindow = LazyLayoutCacheWindow(aheadFraction = 0.8f, behindFraction = 0.2f)) {
        items(enderecos, key = { it }) { Text(it) }
    }
}
```

`ahead` é o que vem pela frente. `behind`, o que acabou de sair e fica guardado, caso a pessoa volte. Mais janela é mais memória. Meça antes e depois. Esse parâmetro na lista é do Compose 1.13: em versões anteriores, ficava no estado dela.

## Um item leve

| Pesa | Alternativa |
| --- | --- |
| Foto de 4.000 pontos numa miniatura | Pedir o [tamanho certo](/conceitos/imagens-e-memoria-em-kotlin) |
| `SubcomposeLayout` ou `BoxWithConstraints` em cada item | Medida fixa, ou decidir acima da lista |
| Sombras e recortes em camadas | Uma cor de fundo |
| Uma `LazyRow` dentro de cada item | Se são poucos, `Row` comum |
| Dezenas de `Box` dentro de `Box` | Menos níveis |

Para menos de uns dez itens, nem use lista preguiçosa. Uma `Column` com rolagem faz menos trabalho.

> [!nao] Acusar a `LazyColumn` cedo demais
>
> “O Compose é lento em lista” quase sempre foi medido em **debug**. Instale a versão final, com [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) e [Baseline Profile](/conceitos/baseline-profiles-em-kotlin), e role de novo antes de mudar uma linha.

> [!atencao] Muita coisa é outro problema
>
> Uma lista de 50 mil passeios rola bem, porque só a tela existe. O que demora é **trazer** os 50 mil do banco. Isso se resolve com [Paging](/conceitos/paging-em-kotlin) ou com uma [consulta melhor](/conceitos/consultas-lentas-no-room), e não na tela.
