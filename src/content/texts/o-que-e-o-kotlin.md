> [!definicao]
>
> **Kotlin** é uma linguagem de programação: um jeito de escrever ordens que o computador e o celular conseguem seguir. Ela foi feita para dizer muito **com pouco texto** e para achar enganos **antes** de o aplicativo chegar na mão de alguém.

> [!analogia] O bilhete no portão
>
> Você viaja e deixa um bilhete para quem vai passear com o seu cachorro. Um bilhete de três páginas repete tudo, e a pessoa se perde. Um bilhete **curto e claro** diz: “Rex, às 8h, 30 minutos, não solte da guia”. Kotlin é o segundo bilhete. E ainda tem alguém que o lê antes e avisa: “você esqueceu de dizer onde está a guia”. Esse alguém é o **compilador**.

```animacao
bilhete-no-portao-kt
```

## Como é a cara dela

Nesta trilha vamos montar aos poucos o **Passeador**, um aplicativo para quem passeia com cães: tutores, cães, rotas e horários. Este é o primeiro pedacinho:

```kotlin Main.kt
data class Cao(val nome: String, val minutos: Int)

fun main() {
    val agenda = listOf(Cao("Rex", 30), Cao("Bia", 45))

    for (cao in agenda) {
        println("${cao.nome}: ${cao.minutos} minutos")
    }
}
```

```text
Rex: 30 minutos
Bia: 45 minutos
```

Mesmo sem saber programar, dá para seguir a história:

1. `data class Cao` cria uma **ficha**: todo cão tem nome e minutos de passeio.
2. `fun main()` marca **onde o programa começa**.
3. `val agenda` guarda uma lista com dois cães.
4. `for` repete a ordem de dentro **para cada cão**.
5. `println` escreve uma linha na tela.

## De onde veio

A empresa **JetBrains**, que faz programas para programadores, começou o Kotlin em 2010. A versão 1.0 saiu em fevereiro de 2016. Em 2019, o Google anunciou que o Android passaria a ser *Kotlin-first*: bibliotecas, exemplos e documentação pensados primeiro para Kotlin. Hoje o Google diz que mais de 60% dos programadores profissionais de Android usam a linguagem.

O nome vem de uma ilha perto de São Petersburgo. A trilha usa a versão **2.5.0**, de dezembro de 2026.

## As três ideias que se repetem

| Ideia | O que muda para você |
| --- | --- |
| **Concisa** | O compilador escreve a parte repetitiva. A ficha do cão coube em uma linha |
| **Segura** | “Pode não ter valor” faz parte do tipo, e o esquecimento vira erro de compilação |
| **Conversa com Java** | Tudo o que já existe em Java pode ser usado, no mesmo projeto |

**Compilador** é o programa que lê o seu texto, confere tudo e o transforma em algo que a máquina executa. Se você trocar um número por uma palavra, é ele que reclama:

```kotlin Main.kt
data class Cao(val nome: String, val minutos: Int)

fun main() {
    val rex = Cao("Rex", "trinta")
    println(rex)
}
```

```text
Main.kt:4:26: error: argument type mismatch: actual type is 'String', but 'Int' was expected.
    val rex = Cao("Rex", "trinta")
                         ^^^^^^^^
```

O aplicativo nem chega a existir com esse engano dentro. Numa linguagem que só confere durante o uso, quem descobriria seria a pessoa com o celular na mão.

## Kotlin não é o Android

É comum misturar as duas coisas. **Kotlin** é a língua. **Android** é o sistema do celular, com telas, câmera e notificações. Você usa a língua para falar com o sistema.

Por isso a trilha vai nesta ordem: primeiro a língua, que roda em qualquer computador; depois o Android e o Compose, a ferramenta de telas; por fim, arquitetura, desempenho e publicação na loja.

> [!sim] Serve bem para
>
> Aplicativos de Android, servidores que já usam o mundo Java e código que Android e iPhone vão dividir.

> [!nao] Não é a primeira escolha para
>
> Um roteiro de dez linhas no terminal, treinar modelos de aprendizado de máquina ou mexer no núcleo de um sistema operacional. Python, no primeiro e no segundo caso, e Rust ou C, no terceiro, têm mais ferramentas prontas.

> [!atencao] Curto não quer dizer cifrado
>
> Kotlin permite escrever coisas muito compactas, e é tentador colocar tudo numa linha só. A própria equipe da linguagem pede o contrário nas [convenções](/conceitos/convencoes-de-codigo-em-kotlin): o código é lido muito mais vezes do que é escrito. Corte a repetição, e deixe a ideia visível.
