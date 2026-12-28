> [!definicao]
>
> **Estado** é qualquer valor que muda com o tempo e aparece na tela. **`mutableStateOf`** cria um valor que o Compose **observa**: quem o leu é redesenhado quando ele muda. **`remember`** **guarda** esse objeto, porque a função composable é chamada de novo muitas vezes, e tudo o que é criado dentro dela se perde.

> [!analogia] A prancheta do funcionário temporário
>
> Cada dia a loja manda um **temporário diferente**. Ele é ótimo e não lembra de nada de ontem, porque ontem era outro. Para o trabalho continuar, existe uma **prancheta** pendurada na parede: quem chega lê onde o anterior parou, e anota. A função composable é o temporário. `remember` é a prancheta. E `mutableStateOf` é a **campainha** da prancheta: escreveu nela, alguém é chamado para refazer a vitrine.

```animacao
prancheta-do-temporario-kt
```

## Os dois erros e o acerto

```kotlin Contadores.kt
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun SemNada() {
    var voltas = 0
    Button(onClick = { voltas++ }) { Text("sem nada: $voltas") }
}

@Composable
fun SemCampainha() {
    val voltas = remember { intArrayOf(0) }
    Button(onClick = { voltas[0]++ }) { Text("só remember: ${voltas[0]}") }
}

@Composable
fun Certo() {
    var voltas by remember { mutableIntStateOf(0) }
    Button(onClick = { voltas++ }) { Text("os dois: $voltas") }
}
```

Tocando três vezes em cada um:

```text
sem nada: 0
só remember: 0
os dois: 3
```

1. **Sem nada**: a variável é nova a cada chamada, e ninguém foi avisado de que ela mudou.
2. **Só `remember`**: o número foi guardado e somado. A tela não soube.
3. **Os dois**: guardado e avisado.

E só `mutableStateOf`, sem `remember`? A tela seria avisada, a função rodaria de novo e criaria um estado **novo**, zerado. O Android Studio marca esse caso em vermelho.

## Três formas de escrever

```kotlin Formas.kt
import androidx.compose.runtime.*

@Composable
fun Formas() {
    val a = remember { mutableStateOf("Rex") }      // a.value
    var b by remember { mutableStateOf("Rex") }     // b
    val (c, mudarC) = remember { mutableStateOf("Rex") }

    a.value = "Bia"
    b = "Bia"
    mudarC("Bia")
}
```

A segunda é a mais usada. O **`by`** é uma [propriedade delegada](/conceitos/propriedades-delegadas-em-kotlin): ler `b` lê o `value`, e gravar em `b` grava nele. Ela precisa dos imports `getValue` e `setValue`, que o editor às vezes esquece de sugerir. Aqui, o `runtime.*` já traz os dois.

Para números, use `mutableIntStateOf`, `mutableLongStateOf` e `mutableFloatStateOf`. São o mesmo, sem [empacotar o número](/conceitos/alocacoes-e-coletor-de-lixo-em-kotlin) num objeto.

## A lista que não atualiza

O engano mais comum de quem começa:

```kotlin Listas.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Errada() {
    val caes by remember { mutableStateOf(mutableListOf("Rex")) }
    Button(onClick = { caes.add("Bia") }) { Text("errada: $caes") }
}

@Composable
fun ComCopia() {
    var caes by remember { mutableStateOf(listOf("Rex")) }
    Button(onClick = { caes = caes + "Bia" }) { Text("com cópia: $caes") }
}

@Composable
fun ListaObservada() {
    val caes = remember { mutableStateListOf("Rex") }
    Button(onClick = { caes.add("Bia") }) { Text("observada: ${caes.toList()}") }
}
```

```text
errada: [Rex]
com cópia: [Rex, Bia]
observada: [Rex, Bia]
```

`mutableStateOf` avisa quando você troca **o objeto**. Na primeira, a lista continua a mesma, com um item a mais por dentro. Prefira a segunda: lista [somente leitura](/conceitos/colecoes-mutaveis-e-somente-leitura-em-kotlin) e uma cópia nova a cada mudança. A terceira é boa quando as mudanças são muitas e pequenas.

O mesmo vale para objetos: `cao = cao.copy(nome = "Rex II")`, e não `cao.nome = "Rex II"`.

## remember com chave

Uma conta cara não deve ser refeita à toa, e **deve** ser refeita quando o dado muda:

```kotlin Chave.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Resumo(minutos: List<Int>) {
    val total = remember(minutos) {
        println("somando ${minutos.size} passeios")
        minutos.sum()
    }
    Text("$total minutos")
}
```

Sem a chave `minutos`, o total ficaria preso no primeiro valor para sempre.

> [!nao] Guardar em estado o que se calcula
>
> `var total by remember { mutableIntStateOf(0) }` ao lado da lista de minutos cria **duas** verdades, e um dia elas discordam. Guarde só a lista, e calcule o total dela.

## Quanto tempo dura

`remember` dura enquanto a peça **está na tela**. Um `if` que a esconde faz esquecer. Girar o aparelho, também. Para resistir a isso, veja [rememberSaveable](/conceitos/remembersaveable-em-kotlin).

> [!atencao] Não mude o estado enquanto desenha
>
> `voltas++` solto no corpo do composable muda o que ele acabou de ler. Isso pede outro desenho, que muda de novo, e a tela entra num laço, gastando bateria sem parar. Estado muda em resposta a **algo que aconteceu**: um toque, uma resposta da internet, um [efeito](/conceitos/efeitos-colaterais-no-compose).
