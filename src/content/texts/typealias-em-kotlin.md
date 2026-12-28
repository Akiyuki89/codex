> [!definicao]
>
> Um **`typealias`** é um **apelido** para um tipo. Ele não cria nada: só deixa você escrever um nome curto no lugar de um comprido.

> [!analogia] O apelido do amigo
>
> Todo mundo chama o Francisco de **Chico**. É a mesma pessoa. Se você entrega uma carta ao Chico, o Francisco recebeu. Apelido encurta a conversa. O que ele **não faz** é criar uma segunda pessoa.

```animacao
apelido-do-amigo-kt
```

## Onde ajuda

Tipos de função e mapas de listas cansam a vista:

```kotlin Main.kt
typealias AgendaDaSemana = Map<String, List<String>>
typealias AoTerminar = (cao: String, minutos: Int) -> Unit

fun passear(agenda: AgendaDaSemana, aoTerminar: AoTerminar) {
    for ((_, caes) in agenda) {
        for (cao in caes) aoTerminar(cao, 30)
    }
}

fun main() {
    val agenda: AgendaDaSemana = mapOf("seg" to listOf("Rex", "Bia"))
    passear(agenda) { cao, minutos -> println("$cao: $minutos min") }
}
```

```text
Rex: 30 min
Bia: 30 min
```

Sem os apelidos, a assinatura de `passear` ocuparia duas linhas de sinais.

## O que ele não faz

```kotlin Main.kt
typealias IdDoCao = Long
typealias IdDoTutor = Long

fun vincular(cao: IdDoCao, tutor: IdDoTutor) = "cão $cao, tutor $tutor"

fun main() {
    val cao: IdDoCao = 7
    val tutor: IdDoTutor = 42
    println(vincular(tutor, cao))
}
```

```text
cão 42, tutor 7
```

Trocado, e compilou. Para o compilador, os três nomes são `Long`. Aqui o apelido é **pior** que nada, porque parece proteger. O certo é uma [value class](/conceitos/value-class-em-kotlin).

| | `typealias` | `value class` |
| --- | --- | --- |
| Tipo novo | Não | Sim |
| Impede troca | Não | Sim |
| Pode ter funções e conferência | Não | Sim |
| Custo | Nenhum | Quase nenhum |

## Dentro de uma classe

O apelido pode ficar no arquivo ou, nas versões recentes, **dentro da classe** que o usa. Ali ele não enche a lista de nomes do projeto:

```kotlin Rota.kt
class Rota(val pontos: Pontos) {
    typealias Pontos = List<Pair<Double, Double>>

    fun tamanho() = pontos.size
}

fun main() {
    println(Rota(listOf(-8.05 to -34.88, -8.06 to -34.87)).tamanho())
}
```

```text
2
```

De fora, ele se chama `Rota.Pontos`.

Se dois tipos de bibliotecas diferentes têm o mesmo nome e o problema é só num arquivo, o `import ... as` resolve sem criar apelido para todos. Veja [pacotes e imports](/conceitos/pacotes-imports-e-visibilidade-em-kotlin).

> [!nao] Apelido que esconde
>
> `typealias Dados = Map<String, Any>` não ajuda ninguém. O nome ficou curto, e a dúvida sobre o que há dentro continua. Nesse caso, o que falta é uma [data class](/conceitos/data-class-em-kotlin).

> [!atencao] Útil para mudar de lugar sem quebrar
>
> Você renomeou `Cachorro` para `Cao`, e outros módulos ainda usam o nome velho. Deixe `@Deprecated("Use Cao") typealias Cachorro = Cao` por algumas semanas. O código antigo compila, com um aviso, e a troca acontece aos poucos.
