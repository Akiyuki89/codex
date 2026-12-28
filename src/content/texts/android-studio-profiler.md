> [!definicao]
>
> O **Profiler** é a parte do Android Studio que observa o aplicativo **rodando** num aparelho. Ele grava o que cada thread fez, quanta memória foi usada e quando, e mostra em gráficos. Serve para trocar o “acho que é aqui” por “é nesta função, 41 ms”.

> [!analogia] A consulta com exames
>
> Você chega ao médico com **dor**, e ele não opera na hora. Pergunta onde dói e pede **um** exame: raio X para o osso, sangue para a anemia. Pedir todos de uma vez custa caro e confunde. Com o resultado na mão, ele aponta: “é **aqui**”. O remédio vem depois do exame, e não antes.

```animacao
consulta-com-exames-kt
```

## Do sintoma ao exame

No Android Studio, o painel fica em **View → Tool Windows → Profiler**. A aba **Home** lista os processos e as tarefas:

| Sintoma | Tarefa | O que mostra |
| --- | --- | --- |
| Não sei por onde começar | **View Live Telemetry** | Processador, memória e threads, ao vivo |
| Rolagem com soluços, abertura lenta | **Capture System Activities** (*System Trace*) | Cada quadro e o que as threads faziam |
| O aparelho esquenta, uma conta demora | **Find CPU Hotspots** (*Callstack Sample*) | As funções que mais ocupam o processador |
| A memória só cresce | **Analyze Memory Usage** (*Heap Dump*) | Todos os objetos vivos naquele instante |
| Soluços com muita criação de objetos | **Track Memory Consumption** (*Java/Kotlin Allocations*) | Cada objeto criado, e por quem |

E dois botões para abrir o aplicativo:

- **Low overhead** usa a versão **`profileable`**. É a que vale para medir **tempo**.
- **Complete data** usa a versão **`debuggable`**. É exigida pelas duas tarefas de memória e deixa tudo mais lento. Não tire conclusões de tempo dela.

## Uma gravação, passo a passo

**A agenda demora a rolar**

```fluxo
Abra o aplicativo pelo botão de low overhead
Escolha Capture System Activities e inicie
Role a agenda por uns cinco segundos
Pare a gravação e espere abrir
Procure os quadros marcados em Janky frames
Clique num deles e veja a thread principal
```

Grave **pouco**. Trinta segundos geram um gráfico em que ninguém acha nada. Se o problema é na abertura, escolha começar a gravação **junto** com o processo.

Dentro do quadro marcado, a parte vermelha é o que passou do prazo. Olhe a linha da thread principal logo acima dela. Três desenhos comuns:

- **Uma barra larga com nome seu**: a função está cara. Leve para outra thread ou faça menos.
- **Muitas barrinhas iguais**: algo barato repetido demais. É o caso típico de [recomposição desnecessária](/conceitos/recomposicoes-desnecessarias-em-kotlin).
- **Nada, um buraco**: a thread estava **esperando**, por disco, trava ou outra thread.

## O gráfico de chamas

O **flame chart** junta as chamadas iguais numa barra só. A largura é o **tempo**, e não a ordem. As barras se empilham como chamas: quem está embaixo chamou quem está em cima. Para ler, falta entender duas medidas:

```kotlin Chamas.kt
class Barra(val nome: String, val total: Int, val dentro: List<Barra> = emptyList()) {
    val proprio get() = total - dentro.sumOf { it.total }
}

fun Barra.mostrar(recuo: Int = 0) {
    println("%-26s total %3d ms   próprio %3d ms".format("  ".repeat(recuo) + nome, total, proprio))
    dentro.forEach { it.mostrar(recuo + 1) }
}

fun main() {
    val gravacao = Barra("abrirAgenda", 62, listOf(
        Barra("lerBanco", 14),
        Barra("montarLinhas", 46, listOf(
            Barra("formatarData", 41),
        )),
    ))
    gravacao.mostrar()
}
```

```text
abrirAgenda                total  62 ms   próprio   2 ms
  lerBanco                 total  14 ms   próprio  14 ms
  montarLinhas             total  46 ms   próprio   5 ms
    formatarData           total  41 ms   próprio  41 ms
```

`abrirAgenda` é a barra mais larga, e quase não gasta nada por conta própria: 2 ms. `montarLinhas`, 5 ms. O culpado é **`formatarData`**, com 41 ms **próprios**. Comece pela base, siga a barra larga para cima e pare onde o tempo próprio é grande.

Neste exemplo, o conserto provável é criar o formatador **uma vez**, e não a cada linha da agenda.

## Dar nome ao que é seu

A gravação do sistema mostra o que o Android marcou. Para achar as **suas** funções, marque-as com `trace`, da biblioteca `androidx.tracing:tracing-ktx`:

```kotlin Agenda.kt
import androidx.tracing.trace

class Agenda(private val lerDoBanco: () -> List<String>) {
    fun abrir(): List<String> = trace("Agenda.abrir") {
        val passeios = trace("Agenda.banco") { lerDoBanco() }
        trace("Agenda.linhas") { passeios.map { "Passeio com $it" } }
    }
}
```

Os três nomes aparecem como barras. O custo é mínimo, e pode ficar na versão final. Para ver os **composables** pelo nome, acrescente `androidx.compose.runtime:runtime-tracing`.

## O retrato da memória

O **heap dump** é uma foto de todos os objetos vivos. Na tabela:

- **Shallow size** é o tamanho do objeto sozinho.
- **Retained size** é o que seria **liberado** se ele sumisse, contando tudo o que só ele segura.

Ordene por *retained*. Um objeto de 40 bytes que segura uma tela inteira é o suspeito. O filtro **Activity/Fragment leaks** já aponta telas fechadas que ficaram na memória. É o assunto de [vazamentos](/conceitos/vazamentos-com-leakcanary-em-kotlin).

> [!nao] Comparar gravações de modos diferentes
>
> Uma gravação de amostras e uma que registra **cada** chamada dão tempos diferentes para a mesma função. A segunda cobra pedágio em toda chamada, e as funções pequenas parecem enormes. Compare sempre o mesmo tipo de gravação.

> [!atencao] Guarde a gravação de antes
>
> As gravações somem quando o Android Studio fecha. Use **Export recording** e salve a de **antes** do conserto. Depois, compare lado a lado e mostre ao time. Um arquivo assim convence mais que um parágrafo.
