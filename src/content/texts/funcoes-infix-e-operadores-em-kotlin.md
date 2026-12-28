> [!definicao]
>
> Uma função **`infix`** pode ser escrita **entre** os dois valores, sem ponto e sem parênteses: `"Rex" to 30`. Um **operador** é um sinal, como `+`, que chama uma função com nome combinado. Com **`operator`**, você ensina esse sinal aos seus tipos.

> [!analogia] Os sinais do juiz
>
> O juiz de futebol não para o jogo para fazer um discurso. Ele **levanta um cartão**, e o estádio inteiro entende. Funciona porque o significado é combinado há anos. Se ele inventasse um gesto novo no meio da partida, ninguém saberia o que houve. Operador é isso: poderoso quando é óbvio, e confuso quando é invenção sua.

```animacao
sinais-do-juiz-kt
```

## O `infix` que você já usou

```kotlin Main.kt
fun main() {
    val minutos = mapOf("Rex" to 30, "Bia" to 45)
    println(minutos)

    val par = "Rex".to(30)
    println(par)
}
```

```text
{Rex=30, Bia=45}
(Rex, 30)
```

`to` não é uma palavra da linguagem. É uma **função** da biblioteca, marcada com `infix`, que cria um par. As duas escritas fazem a mesma coisa. `until`, `downTo` e `step` também são assim.

Criar a sua:

```kotlin Main.kt
data class Cao(val nome: String)
data class Dupla(val a: Cao, val b: Cao)

infix fun Cao.passeiaCom(outro: Cao): Dupla = Dupla(this, outro)

fun main() {
    val dupla = Cao("Rex") passeiaCom Cao("Bia")
    println("${dupla.a.nome} e ${dupla.b.nome}")
}
```

```text
Rex e Bia
```

As exigências: ser da classe ou de [extensão](/conceitos/funcoes-de-extensao-em-kotlin), e ter **um** parâmetro, sem valor padrão.

## Ensinar o `+`

Somar dinheiro com `a.somar(b)` cansa. Com `operator`:

```kotlin Dinheiro.kt
data class Dinheiro(val centavos: Long) : Comparable<Dinheiro> {
    operator fun plus(outro: Dinheiro) = Dinheiro(centavos + outro.centavos)
    operator fun minus(outro: Dinheiro) = Dinheiro(centavos - outro.centavos)
    operator fun times(vezes: Int) = Dinheiro(centavos * vezes)

    override fun compareTo(other: Dinheiro) = centavos.compareTo(other.centavos)
    override fun toString() = "R$ ${centavos / 100},${(centavos % 100).toString().padStart(2, '0')}"
}
```

```kotlin Main.kt
fun main() {
    val passeio = Dinheiro(25_90)
    val banho = Dinheiro(40_00)

    println(passeio * 3 + banho)
    println(banho - passeio)
    println(banho > passeio)
}
```

```text
R$ 117,70
R$ 14,10
true
```

O `*` foi feito antes do `+`, como na escola. A **ordem** das contas é da linguagem, e você não a muda. O `>` funciona porque a classe tem `compareTo`.

E como só existe `Dinheiro + Dinheiro`, somar dinheiro com minutos por engano **não compila**. Foi um ganho de graça.

## A tabela de sinais

| Você escreve | O Kotlin chama |
| --- | --- |
| `a + b`, `a - b`, `a * b`, `a / b`, `a % b` | `plus`, `minus`, `times`, `div`, `rem` |
| `-a`, `!a` | `unaryMinus`, `not` |
| `a++` | `inc` |
| `a += b` | `plusAssign`, ou `a = a + b` |
| `a[i]` e `a[i] = x` | `get` e `set` |
| `a in b` | `b.contains(a)` |
| `a..b`, `a..<b` | `rangeTo`, `rangeUntil` |
| `a > b` | `a.compareTo(b) > 0` |
| `a == b` | `equals` |
| `a()` | `invoke` |

Não dá para criar um sinal novo, como `<=>`.

## Colchetes e `in`

```kotlin Main.kt
class Agenda(private val caes: List<String>) {
    operator fun get(posicao: Int): String = caes[posicao - 1]
    operator fun contains(nome: String): Boolean = nome in caes
}

fun main() {
    val agenda = Agenda(listOf("Rex", "Bia"))
    println(agenda[1])
    println("Thor" in agenda)
}
```

```text
Rex
false
```

Aqui `agenda[1]` é o **primeiro** cão. Cabe na conversa com o tutor, mas contraria tudo o que quem programa espera de colchetes. É um bom exemplo do que **não** fazer: prefira uma função com nome, `agenda.primeiro()`.

> [!sim] Dê um sinal quando
>
> O tipo se comporta como número ou coleção: dinheiro, distância, duração, ponto na tela.

> [!nao] Não dê quando
>
> Alguém precisaria abrir o código para saber o que acontece. `cao + tutor` é o quê? Um cadastro? Uma família? Escreva `cadastrar(cao, tutor)`.

> [!atencao] invoke deixa o objeto parecer função
>
> Com `operator fun invoke(...)`, você escreve `calcularPreco(passeio)` mesmo que `calcularPreco` seja um **objeto**. É o costume em [casos de uso](/conceitos/entidades-e-casos-de-uso-em-kotlin) nos projetos Android com arquitetura limpa. Ao ver uma “função” que recebeu coisas no construtor, já sabe: é o `invoke`.
