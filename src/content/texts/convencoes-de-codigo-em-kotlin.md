> [!definicao]
>
> **Convenções** são combinados de escrita: como dar nome, onde quebrar a linha, quantos espaços usar. O compilador aceita quase tudo. Quem ganha é a **pessoa** que lê.

> [!analogia] As placas de trânsito
>
> Você dirige numa cidade onde nunca esteve e entende tudo. A placa de pare é vermelha e tem oito lados em todo lugar. Ninguém precisa explicar. Um código que segue as convenções é assim: quem chega **lê sem perguntar**.

```animacao
placas-de-transito-kt
```

## Nomes

| O quê | Jeito | Exemplo |
| --- | --- | --- |
| Classe, interface, objeto | Cada palavra com maiúscula | `RotaDoParque` |
| Função e variável | Começa minúscula | `calcularPreco`, `minutosExtras` |
| Constante | Maiúsculas e `_` | `MINUTOS_POR_BLOCO` |
| Pacote | Tudo minúsculo, sem `_` | `br.passeador.agenda` |
| Arquivo com uma classe | Nome da classe | `Cao.kt` |
| Arquivo com funções soltas | O assunto, com maiúscula | `CalculoDePreco.kt` |

O jeito `calcularPreco` chama-se *camelCase*, por causa das corcovas do camelo.

Um bom nome diz **o que é**, sem precisar de comentário:

> [!nao] Evite
>
> `val d = 30` e `fun proc(x: List<Cao>)`. Ninguém sabe se `d` são dias, dinheiro ou distância.

> [!sim] Prefira
>
> `val duracaoEmMinutos = 30` e `fun caesDaManha(agenda: List<Cao>)`. O nome já responde.

## Formato

```kotlin Passeio.kt
const val MINUTOS_POR_BLOCO = 15

data class Passeio(
    val cao: String,
    val minutos: Int,
    val rota: String = "Parque",
)

fun blocos(passeio: Passeio): Int = passeio.minutos / MINUTOS_POR_BLOCO

fun main() {
    val passeio = Passeio(cao = "Rex", minutos = 45)

    if (passeio.minutos > 30) {
        println("${passeio.cao}: passeio longo, ${blocos(passeio)} blocos")
    }
}
```

```text
Rex: passeio longo, 3 blocos
```

O que este arquivo respeita:

- **quatro espaços** para entrar um nível, e nunca *tab*;
- a chave `{` abre no **fim da linha**, e a `}` fecha numa linha só dela;
- espaço em volta de `=` e `>`; nenhum espaço antes de `:` no tipo;
- quando os parâmetros não cabem, vai **um por linha**;
- **vírgula no último** item. Assim, acrescentar um campo muda uma linha só no histórico do Git;
- sem ponto e vírgula.

## O que é jeito Kotlin

Além do formato, há o hábito. Este código funciona:

```kotlin antes
var total = 0
val minutos = listOf(30, 45, 20)
for (i in 0..minutos.size - 1) {
    total = total + minutos[i]
}
println("Total: " + total + " minutos")
```

```text
Total: 95 minutos
```

E este diz a mesma coisa do jeito que a linguagem oferece:

```kotlin depois
val minutos = listOf(30, 45, 20)
val total = minutos.sum()
println("Total: $total minutos")
```

```text
Total: 95 minutos
```

Quem escreve o segundo é chamado de *idiomático*: fala a língua como um nativo. Preferir `val` a `var`, usar [modelos de texto](/conceitos/textos-e-modelos-de-string-em-kotlin) e usar funções prontas de lista resolve a maior parte.

## Deixe a máquina cuidar

Discutir espaço em revisão de código cansa e não melhora o aplicativo. Combine uma vez:

1. No IntelliJ, em **Settings → Editor → Code Style → Kotlin**, use **Set from…** e escolha **Kotlin style guide**.
2. Formate com **Ctrl+Alt+L** (no Mac, **⌥⌘L**).
3. No servidor de testes, uma ferramenta como o [ktlint](/conceitos/lint-detekt-e-formatacao-em-kotlin) recusa o que fugir do combinado.

> [!atencao] Compose quebra uma regra de propósito
>
> Você vai ver funções com letra maiúscula, como `ListaDeCaes()`, nas telas do Jetpack Compose. Não é descuido. Funções que **desenham** algo na tela levam nome de coisa, com maiúscula, por combinado do próprio Compose. Se a ferramenta reclamar, há uma opção para liberar esse caso.
