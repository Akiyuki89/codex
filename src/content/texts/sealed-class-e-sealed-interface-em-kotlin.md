> [!definicao]
>
> **`sealed`** (selado) fecha uma família de tipos: só quem está **no mesmo pacote e no mesmo módulo** pode fazer parte. Quem lê, e quem compila, sabe **exatamente** quais são os casos possíveis.

> [!analogia] O cardápio fechado do dia
>
> A lousa diz: “hoje temos **peixe, massa ou salada**”. Acabou. O garçom sabe perguntar o certo de cada um: no peixe, o ponto; na massa, o molho; na salada, o tempero. Cada prato tem **perguntas próprias**. E se entrar um quarto prato, alguém reescreve a lousa e avisa todos os garçons.

```animacao
cardapio-fechado-kt
```

## O problema

Uma tela que carrega a agenda pode estar esperando, pronta ou com erro. O primeiro impulso é este:

```kotlin antes
data class EstadoDaTela(
    val carregando: Boolean = false,
    val caes: List<String>? = null,
    val erro: String? = null,
)
```

O que quer dizer `carregando = true` **com** `erro` preenchido? E tudo vazio? A classe aceita combinações que não existem na vida real, e cada tela precisa adivinhar.

## Só o que existe

```kotlin EstadoDaTela.kt
sealed interface EstadoDaTela {
    data object Carregando : EstadoDaTela
    data class Pronta(val caes: List<String>) : EstadoDaTela
    data class Falhou(val motivo: String) : EstadoDaTela
}
```

```kotlin Main.kt
fun desenhar(estado: EstadoDaTela): String = when (estado) {
    EstadoDaTela.Carregando -> "um círculo girando"
    is EstadoDaTela.Pronta -> "lista com ${estado.caes.size} cães"
    is EstadoDaTela.Falhou -> "aviso: ${estado.motivo}"
}

fun main() {
    println(desenhar(EstadoDaTela.Carregando))
    println(desenhar(EstadoDaTela.Pronta(listOf("Rex", "Bia"))))
    println(desenhar(EstadoDaTela.Falhou("sem internet")))
}
```

```text
um círculo girando
lista com 2 cães
aviso: sem internet
```

- São **três** situações, e nenhuma mistura.
- `caes` só existe em `Pronta`, e nunca é nulo.
- Dentro de cada caso, o [smart cast](/conceitos/smart-cast-em-kotlin) já libera os dados certos.
- `Carregando` não tem dados, então é um **`data object`**: existe um só. Por isso é comparado direto, sem `is`.

## O compilador cobra

Esqueceu um caso? Não compila:

```kotlin Main.kt
fun desenhar(estado: EstadoDaTela): String = when (estado) {
    EstadoDaTela.Carregando -> "um círculo girando"
    is EstadoDaTela.Pronta -> "lista"
}
```

```text
Main.kt:1:46: error: 'when' expression must be exhaustive. Add the 'is Falhou' branch or an 'else' branch.
fun desenhar(estado: EstadoDaTela): String = when (estado) {
                                             ^^^^
```

É o mesmo presente do [enum](/conceitos/enum-class-em-kotlin), agora com dados diferentes em cada caso. Não estrague com um `else`: ele engole os casos novos em silêncio.

## Interface ou class?

| | `sealed interface` | `sealed class` |
| --- | --- | --- |
| Pode guardar dados em comum | Não | Sim, no construtor |
| Um tipo pode estar em duas famílias | Sim | Não |
| Na dúvida | **Comece por esta** | Quando todos têm um campo igual |

```kotlin Evento.kt
sealed class Evento(val hora: Int) {
    class Saida(hora: Int) : Evento(hora)
    class Chegada(hora: Int, val metros: Int) : Evento(hora)
}

fun main() {
    val eventos = listOf(Evento.Saida(8), Evento.Chegada(9, 2400))
    println(eventos.map { it.hora })
}
```

```text
[8, 9]
```

Todo evento tem hora, então ela mora na mãe.

## Onde você vai encontrar

- **Estado da tela**: carregando, pronta, falhou.
- **Resultado** de uma operação: [erros com sealed class](/conceitos/erros-com-sealed-class-em-kotlin).
- **Ações** que a pessoa faz na tela, no estilo [MVI](/conceitos/mvi-em-kotlin).
- **Destinos** de navegação.

> [!sim] O sinal de que cabe uma
>
> Você tem uma classe com três campos que podem ser nulos, e um comentário explicando “quando este está cheio, aquele está vazio”. Cada combinação válida é um caso.

> [!nao] Quando não serve
>
> Se outras equipes ou outros módulos precisam criar os seus próprios casos, a família não é fechada. Use uma `interface` comum.

> [!atencao] Biblioteca que cresce quebra quem usa
>
> Acrescentar um caso a uma família selada pública faz o `when` dos outros **parar de compilar**. Dentro do seu aplicativo, isso é ótimo. Numa biblioteca, é uma mudança que obriga todo mundo a mexer. Quem publica costuma avisar ou deixar a família aberta.
