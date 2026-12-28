> [!definicao]
>
> Uma **enum class** é um tipo com uma **lista fechada** de valores, cada um com nome. Uma situação de passeio só pode ser `AGENDADO`, `NA_RUA` ou `CONCLUIDO`. Nada além disso existe.

> [!analogia] Camisetas P, M e G
>
> A loja vende **P, M e G**. Você não pede “tamanho 47,3” nem “grandinho”. O vendedor sabe que só há três respostas, e a prateleira tem três divisões. Se um dia chegar o GG, alguém precisa abrir uma divisão nova. O enum é a etiqueta com os tamanhos que existem.

```animacao
camisetas-p-m-g-kt
```

## O problema do texto solto

```kotlin antes
val situacao = "concluido"
if (situacao == "concluído") println("Cobrar") else println("Ainda não")
```

```text
Ainda não
```

Um acento, e o passeio nunca é cobrado. Ninguém avisou, porque para o compilador os dois são textos perfeitos.

## Com enum

```kotlin Main.kt
enum class Situacao { AGENDADO, NA_RUA, CONCLUIDO }

fun cobrar(situacao: Situacao): Boolean = situacao == Situacao.CONCLUIDO

fun main() {
    println(cobrar(Situacao.CONCLUIDO))
    println(Situacao.NA_RUA)
    println(Situacao.NA_RUA.ordinal)
}
```

```text
true
NA_RUA
1
```

Digitar `Situacao.CONCLUÍDO` nem compila. E a função `cobrar` só aceita as três opções: não há como passar bobagem.

Cada opção tem `name`, o nome, e `ordinal`, a posição a partir de zero.

## Opções com dados

```kotlin Main.kt
enum class Porte(val rotulo: String, val centavos: Int) {
    PEQUENO("até 10 kg", 25_00),
    MEDIO("de 11 a 25 kg", 30_00),
    GRANDE("acima de 25 kg", 38_00);

    fun precoDe(passeios: Int): Int = centavos * passeios
}

fun main() {
    for (porte in Porte.entries) {
        println("${porte.name}, ${porte.rotulo}: ${porte.precoDe(2)}")
    }
}
```

```text
PEQUENO, até 10 kg: 5000
MEDIO, de 11 a 25 kg: 6000
GRANDE, acima de 25 kg: 7600
```

- Cada opção chama o construtor com os seus valores.
- O **`;`** depois da última é obrigatório quando há funções embaixo. É um dos raros pontos e vírgulas do Kotlin.
- **`entries`** traz todas, em ordem. Em código antigo você verá `values()`, que cria um array novo a cada chamada.

## Com `when`

O casamento perfeito: o `when` conhece a lista e **cobra todas**.

```kotlin Main.kt
enum class Situacao { AGENDADO, NA_RUA, CONCLUIDO }

fun texto(situacao: Situacao): String = when (situacao) {
    Situacao.AGENDADO -> "Marcado"
    Situacao.NA_RUA -> "Passeando"
    Situacao.CONCLUIDO -> "De volta em casa"
}

fun main() {
    println(texto(Situacao.NA_RUA))
}
```

```text
Passeando
```

Sem `else`. Assim, no dia em que nascer `CANCELADO`, o compilador aponta cada `when` incompleto do projeto.

## De texto para enum

O servidor manda texto. `valueOf` converte, e **cai** se não conhecer:

```kotlin Main.kt
enum class Situacao { AGENDADO, NA_RUA, CONCLUIDO, DESCONHECIDA }

fun lerSituacao(texto: String): Situacao =
    Situacao.entries.firstOrNull { it.name == texto } ?: Situacao.DESCONHECIDA

fun main() {
    println(lerSituacao("NA_RUA"))
    println(lerSituacao("REAGENDADO"))
}
```

```text
NA_RUA
DESCONHECIDA
```

Isso importa muito em aplicativo: o celular da pessoa pode ficar **meses** sem atualizar. Se o servidor criar uma opção nova, a versão antiga recebe um texto que não conhece. Ter um `DESCONHECIDA` evita derrubar todo mundo.

## Enum ou sealed class?

| | `enum class` | [`sealed class`](/conceitos/sealed-class-e-sealed-interface-em-kotlin) |
| --- | --- | --- |
| Quantos valores de cada opção | Um só | Quantos quiser |
| Dados | Os mesmos campos em todas | Cada uma com os seus |
| Percorrer todas | `entries` | Não há |
| Exemplo | Porte, dia da semana | Resultado com sucesso **ou** erro |

> [!nao] Não guarde o ordinal
>
> Gravar `2` no banco para dizer `CONCLUIDO` funciona até alguém inserir `CANCELADO` no meio da lista. A partir daí, todos os registros antigos mudam de sentido. Guarde o `name` ou um código que você escolheu.

> [!atencao] O nome também pode mudar
>
> O [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), que encolhe o aplicativo de Android, troca nomes de classes e campos. As regras de fábrica preservam o básico dos enums. Mesmo assim, se o texto vai para um servidor ou um banco, não dependa do nome da opção: dê a cada uma um campo `codigo` seu. Aí você renomeia à vontade.
