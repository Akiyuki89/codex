> [!definicao]
>
> Uma **função de extensão** é uma função sua que você chama **como se fosse** do próprio tipo: `"rex".comMaiuscula()`. A classe `String` não mudou. Você só ganhou um jeito mais natural de chamar.

> [!analogia] O reboque engatado
>
> O carro saiu da fábrica sem lugar para a prancha. Você não abre o motor nem solda nada: **engata um reboque**. Agora o carro leva a prancha. Quem olha vê uma coisa só. O carro continua original, e o reboque usa apenas o engate de fora. Ele não mexe no que está debaixo do capô.

```animacao
reboque-no-carro-kt
```

## Criar uma

```kotlin Main.kt
fun String.comMaiuscula(): String = this.replaceFirstChar { it.uppercase() }

fun Int.emHoras(): String = "${this / 60}h${(this % 60).toString().padStart(2, '0')}"

fun main() {
    println("rex".comMaiuscula())
    println(95.emHoras())
}
```

```text
Rex
1h35
```

- Antes do ponto vai o **tipo** que recebe a função: `String`, `Int`.
- **`this`** é o objeto em que ela foi chamada. Pode ser omitido, como no resto da linguagem.

Compare a leitura. `emHoras(95)` funciona igual. `95.emHoras()` aparece **sozinho** quando você digita `95.` na IDE, e isso faz a função ser encontrada.

## O caso mais útil: traduzir entre partes

O servidor manda um formato, e a tela quer outro. Uma extensão faz a ponte sem sujar nenhum dos dois:

```kotlin Main.kt
data class CaoDaApi(val nome_completo: String, val min: Int?)
data class Cao(val nome: String, val minutos: Int)

fun CaoDaApi.paraCao(): Cao = Cao(nome = nome_completo, minutos = min ?: 30)

fun main() {
    val recebido = CaoDaApi("Rex da Silva", null)
    println(recebido.paraCao())
}
```

```text
Cao(nome=Rex da Silva, minutos=30)
```

`Cao` não precisa saber que existe um servidor. Isso é a base de [mapear dados entre camadas](/conceitos/mapear-dados-entre-camadas-em-kotlin).

## Em cima do que pode ser nulo

```kotlin Main.kt
fun String?.ouAnonimo(): String = if (isNullOrBlank()) "Sem nome" else this

fun main() {
    val apelido: String? = null
    println(apelido.ouAnonimo())
    println("Rex".ouAnonimo())
}
```

```text
Sem nome
Rex
```

Uma função comum não pode ser chamada em `null`. Uma extensão de `String?` pode, porque ela recebe o valor e decide o que fazer.

## Propriedade de extensão

```kotlin Main.kt
data class Passeio(val minutos: Int)

val Passeio.longo: Boolean get() = minutos > 30

fun main() {
    println(Passeio(45).longo)
}
```

```text
true
```

Só vale para algo **calculado**. Não dá para guardar um campo novo: o reboque não põe peça dentro do motor.

## Por dentro

A extensão é um truque de escrita. O compilador a transforma numa função comum, com o objeto como **primeiro parâmetro**. Daí saem as três regras que surpreendem:

**1. Não enxerga o que é `private`.** Ela está do lado de fora.

**2. A função da classe vence.** Se a classe já tem uma igual, a sua nunca roda, e o compilador avisa.

**3. Vale o tipo escrito.**

```kotlin Main.kt
open class Animal
class Cao : Animal()

fun Animal.som() = "..."
fun Cao.som() = "Au!"

fun main() {
    val bicho: Animal = Cao()
    println(bicho.som())
}
```

```text
...
```

O objeto é um `Cao`, e a variável foi declarada como `Animal`. A escolha foi feita **na compilação**, olhando a declaração. Se cada tipo precisa do seu comportamento, use uma função da classe, com [override](/conceitos/heranca-e-interfaces-em-kotlin).

> [!sim] Use para
>
> Tradução entre tipos, formatação e atalhos sobre tipos que não são seus.

> [!nao] Evite
>
> Pôr regra de negócio em `String` ou `Int`. `"rex@mail.com".cadastrarTutor()` aparece para **todo** texto do projeto. Regra importante merece um tipo próprio.

> [!atencao] Junte por assunto, não por tipo
>
> Um arquivo `StringExtensions.kt` com quarenta funções vira gaveta de bagunça. Ponha cada extensão **perto de quem usa**, e `private` sempre que só um arquivo precisar. As que sobrarem públicas serão poucas, e boas.
