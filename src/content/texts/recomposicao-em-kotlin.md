> [!definicao]
>
> **Recomposição** é o Compose chamando de novo as funções composable cujos dados mudaram. Ele sabe quem **leu** cada valor. Quando o valor muda, só esses leitores são refeitos. O resto da tela fica como está.

> [!analogia] O painel da rodoviária
>
> No painel antigo de partidas, cada linha é feita de plaquinhas que giram. Quando o ônibus das nove atrasa, **só as plaquinhas daquele horário** batem e viram. Ninguém apaga o painel e escreve tudo de novo. E, se o ônibus muda de plataforma três vezes em um segundo, ninguém vê as três: o painel mostra a **última** quando vira.

```animacao
painel-da-rodoviaria-kt
```

## Quem é refeito

Cada função anota quando roda:

```kotlin Quem.kt
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Titulo(nome: String) {
    println("  Titulo rodou")
    Text("Passeio de $nome")
}

@Composable
fun Relogio(minutos: () -> Int) {
    println("  Relogio rodou")
    Text("${minutos()} min")
}

@Composable
fun Passeio() {
    println("  Passeio rodou")
    var minutos by remember { mutableIntStateOf(0) }

    Titulo("Rex")
    Relogio { minutos }
    Button(onClick = { minutos++ }) { Text("+1") }
}
```

```text
  Passeio rodou
  Titulo rodou
  Relogio rodou
--- toque em +1
  Relogio rodou
```

Só o `Relogio` rodou. Ele é o único que **lê** `minutos`: `Passeio` entregou a [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin) `{ minutos }`, sem ler. Se passasse o número pronto, `Relogio(minutos)`, a leitura seria em `Passeio`, e **ele** também rodaria.

(O `println` aqui serve para enxergar. Num aplicativo, a função composable não deve fazer nada além de descrever.)

## Três mudanças, um desenho

```kotlin Junta.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

var atraso by mutableIntStateOf(0)

@Composable
fun Atraso() {
    println("  desenhando com $atraso")
    Text("$atraso min")
}

fun tresAvisosSeguidos() {
    atraso = 5
    atraso = 10
    atraso = 15
}
```

```text
  desenhando com 0
--- três mudanças seguidas
  desenhando com 15
```

Os valores do meio nunca foram desenhados. Mudar um estado **marca** o leitor como atrasado. O redesenho acontece no próximo quadro, com o valor mais recente. A tela costuma ter 60 ou 120 quadros por segundo.

## As três fases

Cada quadro passa por três fases, nesta ordem:

| Fase | Pergunta | Onde você lê o estado |
| --- | --- | --- |
| 1. Composição | **O que** mostrar? | No corpo do composable |
| 2. Layout | **Onde** e de que tamanho? | Em `Modifier.offset { }`, em `layout { }` |
| 3. Desenho | **Como** pintar? | Em `drawBehind { }`, `graphicsLayer { }` |

Um valor lido numa fase refaz **dali para a frente**. Ler mais tarde custa menos:

```kotlin Fases.kt
import androidx.compose.foundation.layout.offset
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp

@Composable
fun Cedo(x: () -> Int) {
    println("  Cedo recompôs")
    Text("Rex", Modifier.offset(x = x().dp))
}

@Composable
fun Tarde(x: () -> Int) {
    println("  Tarde recompôs")
    Text("Rex", Modifier.offset { IntOffset(x().dp.roundToPx(), 0) })
}
```

O cão andou três passos na tela:

```text
  Cedo recompôs
  Tarde recompôs
--- passo 1
  Cedo recompôs
--- passo 2
  Cedo recompôs
--- passo 3
  Cedo recompôs
```

As duas mostram a mesma coisa. `Tarde` andou **sem recompor**: só a posição foi refeita. Numa animação, são 60 recomposições por segundo a menos.

## Quando pular

Ao recompor um pai, o Compose olha cada filho: se os parâmetros são **iguais** aos da última vez, pula. Como ele decide o que é “igual” está em [tipos estáveis](/conceitos/tipos-estaveis-em-kotlin).

> [!nao] Contar recomposições como se fosse defeito
>
> Recompor é o funcionamento **normal**, e quase sempre é barato. Só vira problema quando uma tela engasga. Meça primeiro, com o caminho de [recomposições desnecessárias](/conceitos/recomposicoes-desnecessarias-em-kotlin).

> [!atencao] Não conte com a ordem
>
> As funções podem rodar em outra ordem, várias vezes, ou ser **abandonadas** no meio, se um valor mais novo chegar. Por isso, um composable que grava numa variável de fora, para o irmão ler, funciona no seu teste e falha no cliente. Os dados passam por parâmetro ou por estado.
