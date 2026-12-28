> [!definicao]
>
> Uma **recomposição** é desnecessária quando a função roda de novo e a tela fica **igual**. Uma ou outra não faz mal. O problema é quando isso se repete a cada segundo, ou a **cada quadro** de uma rolagem. O tempo do quadro vai embora num trabalho que ninguém vê.

> [!analogia] Pintar a casa por causa de uma parede
>
> A criança riscou **uma** parede do quarto. Você pinta a parede. Pintar a **casa inteira** também resolve, e quem visita nem nota a diferença. Só você nota, porque perdeu o fim de semana. Se o risco é um por ano, tanto faz. Se é **um por dia**, a escolha decide a sua vida.

```animacao
so-uma-parede-kt
```

## A tela do passeio, contando

Um passeio em andamento mostra o relógio e a lista de cães. O relógio muda a **cada segundo**. Os cães, não. Esta é a primeira versão, com um contador em cada função:

```kotlin Antes.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect

val rodou = sortedMapOf<String, Int>()

class Etiqueta { fun de(cao: String) = "$cao, na guia" }

fun emOrdem(caes: List<String>): List<String> {
    rodou.merge("ordenar", 1, Int::plus)
    return caes.sorted()
}

@Composable
fun Cao(nome: String, etiqueta: Etiqueta) {
    SideEffect { rodou.merge("Cao", 1, Int::plus) }
    Text(etiqueta.de(nome))
}

@Composable
fun Passeio(segundos: Int, caes: List<String>) {
    SideEffect { rodou.merge("Passeio", 1, Int::plus) }
    val etiqueta = Etiqueta()
    Text("$segundos s")
    emOrdem(caes).forEach { Cao(it, etiqueta) }
}
```


Com quatro cães na tela, deixamos passar **dez** segundos:

```text
Cao: 40
Passeio: 10
ordenar: 10
```

Só um texto mudou, dez vezes. E a tela fez 10 ordenações e redesenhou os cães 40 vezes. Num passeio de uma hora, seriam 14.400.

## As três causas

**1. Leitura alta demais.** `Passeio` recebe o número pronto. Logo, quando ele muda, é `Passeio` inteiro que roda de novo. Passe a **pergunta**, e não a resposta: uma [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin) que só o relógio chama.

**2. Objeto novo a cada desenho.** `Etiqueta()` nasce de novo toda vez. O Compose compara com a anterior, vê que é **outra**, e refaz todos os cães. Guarde com `remember`, ou crie fora da função.

**3. Conta no corpo.** `emOrdem` roda a cada desenho, com a mesma lista. Guarde o resultado com `remember(caes)`, ou, melhor, entregue a lista já ordenada pelo [ViewModel](/conceitos/viewmodel-em-kotlin).

```kotlin Depois.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember

@Composable
fun Relogio(segundos: () -> Int) {
    SideEffect { rodou.merge("Relogio", 1, Int::plus) }
    Text("${segundos()} s")
}

@Composable
fun PasseioLeve(segundos: () -> Int, caes: List<String>) {
    SideEffect { rodou.merge("Passeio", 1, Int::plus) }
    val etiqueta = remember { Etiqueta() }
    val ordenados = remember(caes) { emOrdem(caes) }
    Relogio(segundos)
    ordenados.forEach { Cao(it, etiqueta) }
}
```

```text
Relogio: 10
```

De 60 trabalhos para 10. Aqui, só a primeira mudança já bastaria, porque `PasseioLeve` nem roda mais. As outras duas protegem para o dia em que **outro** valor mudar no mesmo lugar.

## Como achar as suas

**Do sintoma à função**

```fluxo
Meça a rolagem ou a animação, na versão final
Ligue a contagem no Layout Inspector
Mexa na tela e veja qual número dispara
Confirme numa gravação com o nome dos composables
Conserte uma causa e meça de novo
```

- **Layout Inspector**, no Android Studio, mostra ao lado de cada composable quantas vezes ele foi recomposto e quantas foi **pulado**.
- **Gravação do sistema** com `androidx.compose.runtime:runtime-tracing` mostra cada composable pelo nome, com o **tempo**. É a prova final, porque dez recomposições baratas custam menos que uma cara.

A contagem não é nota de prova. Pular também tem custo, já que o Compose precisa comparar os parâmetros. O número que vale é o do [quadro](/conceitos/os-16-milissegundos-de-cada-quadro-em-kotlin).

## O relatório do compilador

O compilador do Compose conta o que ele concluiu sobre cada função e cada classe:

```kotlin app/build.gradle.kts
composeCompiler {
    reportsDestination = layout.buildDirectory.dir("compose")
    metricsDestination = layout.buildDirectory.dir("compose")
}
```

Para um módulo com a tela `Lista`, que recebe um `Filtro` com um `var` dentro, saiu isto:

```text composables.txt
restartable skippable scheme("[androidx.compose.ui.UiComposable]") fun exemplo.passeador.Lista(
  passeios: List<Passeio>
  unstable filtro: Filtro
  stable aoTocar: Function1<Passeio, Unit>
)
```

- **`restartable`**: pode rodar sozinha, sem o pai.
- **`skippable`**: pode ser pulada se os parâmetros não mudarem.
- **`unstable`**: só é pulada se for o **mesmo** objeto. Veja [tipos estáveis](/conceitos/tipos-estaveis-em-kotlin).

Procure pelos `unstable` que mudam muito e estão numa tela lenta. Os demais, deixe em paz. Gere o relatório na versão *release*, que é a que conta.

## Sem recompor nada

O melhor conserto, quando dá, é ler o valor **depois** da composição. Uma animação que lê a posição em `Modifier.offset { }` ou `graphicsLayer { }` se move sem chamar nenhum composable de novo. As três fases estão em [recomposição](/conceitos/recomposicao-em-kotlin).

E, para um valor que muda muito e interessa pouco, como “a lista já rolou?”, use [`computedStateOf` ou `derivedStateOf`](/conceitos/derivedstateof-e-snapshotflow-em-kotlin).

> [!nao] `remember` em tudo
>
> Ele também custa: guarda, compara as chaves, ocupa memória. Para somar dois números ou juntar dois textos, a conta direta é mais barata. E uma chave que é uma lista enorme pode sair mais cara que o cálculo que ela evita.

> [!atencao] O laço infinito
>
> Mudar no corpo da função um estado que ela mesma **acabou de ler** faz a tela recompor para sempre, com o aparelho esquentando e nada parado para olhar. Mude estado em resposta a um toque ou num [efeito](/conceitos/efeitos-colaterais-no-compose), nunca durante o desenho.
