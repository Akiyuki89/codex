> [!definicao]
>
> **Escopo** é o trecho do código em que um nome **existe**. Em Kotlin, ele vai da linha em que o nome foi criado até a chave `}` que fecha aquele bloco. Uma **função local** é uma função criada **dentro** de outra, e só vale ali.

> [!analogia] A ferramenta que não sai da garagem
>
> A furadeira fica na **garagem**. Quem está lá dentro usa à vontade. Quem está na sala nem sabe que ela existe, e por isso ninguém tropeça nela. Mas quem está na garagem continua podendo usar o que é da casa toda: a água, a luz. **De dentro se vê o que está fora. De fora não se vê o que está dentro.**

```animacao
ferramenta-da-garagem-kt
```

## Onde o nome existe

```kotlin Main.kt
fun main() {
    val chovendo = true

    if (chovendo) {
        val aviso = "Leve a capa"
        println(aviso)
    }
    println(aviso)
}
```

```text
Main.kt:8:13: error: unresolved reference 'aviso'.
    println(aviso)
            ^^^^^
```

`aviso` nasceu dentro do `if` e acabou com ele. A última linha está do lado de fora. O `chovendo` vale nos dois lugares, porque foi criado antes, no bloco de fora.

Se você precisa do valor depois, crie-o fora, de preferência com o [if como expressão](/conceitos/if-e-when-como-expressoes-em-kotlin):

```kotlin Main.kt
fun main() {
    val chovendo = true
    val aviso = if (chovendo) "Leve a capa" else "Bom passeio"
    println(aviso)
}
```

```text
Leve a capa
```

## Os níveis

| Onde foi criado | Quem vê |
| --- | --- |
| Fora de tudo, no topo do arquivo | O arquivo, e outros, conforme a [visibilidade](/conceitos/pacotes-imports-e-visibilidade-em-kotlin) |
| Dentro da classe | A classe inteira |
| Parâmetro | A função |
| Dentro de `{ }` de um `if`, `for`, `when` | Só aquele bloco |
| Variável do `for` | Só o laço |

Regra de conforto: crie o nome **o mais perto possível** de onde ele é usado. Quem lê não precisa carregá-lo na cabeça desde o começo da função.

## Função dentro de função

```kotlin Main.kt
fun validarCadastro(nome: String, tutor: String, telefone: String): List<String> {
    val problemas = mutableListOf<String>()

    fun exigir(campo: String, valor: String) {
        if (valor.isBlank()) problemas.add("$campo está vazio")
    }

    exigir("Nome", nome)
    exigir("Tutor", tutor)
    exigir("Telefone", telefone)
    return problemas
}

fun main() {
    println(validarCadastro("Rex", "", " "))
}
```

```text
[Tutor está vazio, Telefone está vazio]
```

`exigir` só faz sentido aqui, então mora aqui. E ela enxerga `problemas`, que é da função de fora, sem precisar receber por parâmetro. Uma função que usa variáveis de onde nasceu tem nome: **closure**.

Sem ela, você repetiria o mesmo `if` três vezes, ou criaria uma função no arquivo que qualquer um poderia chamar.

## Função local ou `private`?

| Situação | Prefira |
| --- | --- |
| Duas ou três linhas, usa variáveis da função | Local |
| Usada por duas funções do arquivo | `private fun` no arquivo |
| Você quer testá-la sozinha | Fora, com nome próprio |
| Passou de dez linhas | Fora |

Função local demais deixa a de fora comprida. Se você precisa rolar a tela para achar onde a de fora realmente começa, tire-a dali.

## Nome repetido

```kotlin Main.kt
fun main() {
    val minutos = 30
    if (minutos > 10) {
        val minutos = 5
        println(minutos)
    }
    println(minutos)
}
```

```text
5
30
```

São **duas** variáveis com o mesmo nome, e a de dentro **esconde** a de fora. Isso se chama sombreamento (*shadowing*). O compilador 2.5.0 aceita sem dizer nada, e costuma ser engano: a pessoa queria mudar a primeira. Dê outro nome.

> [!atencao] O que a função local captura continua vivo
>
> Uma lambda ou função local que usa uma variável de fora **segura** essa variável na memória enquanto ela mesma existir. Dentro de uma função comum isso some no fim. Mas se você entregar a lambda a algo que dura muito, como um ouvinte de localização, tudo o que ela enxerga fica preso junto. É uma origem clássica de [vazamento de memória](/conceitos/vazamentos-com-leakcanary-em-kotlin) no Android.
