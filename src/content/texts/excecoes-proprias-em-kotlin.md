> [!definicao]
>
> Uma **exceção própria** é uma classe sua que herda de `Exception`. Ela dá um **nome** ao problema e carrega os **dados** dele, para quem captura saber o que fazer.

> [!analogia] Os códigos da máquina de lavar
>
> A máquina para e mostra **E3**. No manual: “E3, porta aberta”. Você fecha a porta, e pronto. Se ela mostrasse só “**erro**”, você chamaria o técnico. O código não conserta nada. Ele diz **qual** foi o problema, para cada um ter a sua solução.

```animacao
codigo-da-lavadora-kt
```

## Uma linha basta

```kotlin Main.kt
class CaoNaoEncontrado(val codigo: Int) : Exception("não há cão com o código $codigo")

fun buscar(codigo: Int): String =
    mapOf(1 to "Rex")[codigo] ?: throw CaoNaoEncontrado(codigo)

fun main() {
    try {
        println(buscar(1))
        println(buscar(9))
    } catch (e: CaoNaoEncontrado) {
        println("Cadastrar o cão ${e.codigo}?")
    }
}
```

```text
Rex
Cadastrar o cão 9?
```

O `codigo` está numa **propriedade**. Quem captura não precisa recortar o texto da mensagem, que pode mudar amanhã.

## Traduzir, sem perder a origem

O cadastro não deveria saber se os dados vêm de um arquivo ou da internet. Então quem fala com o arquivo **traduz** a exceção técnica para uma do assunto:

```kotlin Main.kt
import java.io.IOException

class AgendaIndisponivel(causa: Throwable) :
    Exception("não foi possível abrir a agenda", causa)

fun lerArquivo(): String = throw IOException("disco removido")

fun abrirAgenda(): String = try {
    lerArquivo()
} catch (e: IOException) {
    throw AgendaIndisponivel(e)
}

fun main() {
    abrirAgenda()
}
```

```text
Exception in thread "main" AgendaIndisponivel: não foi possível abrir a agenda
	at MainKt.abrirAgenda(Main.kt:11)
	at MainKt.main(Main.kt:15)
	at MainKt.main(Main.kt)
Caused by: java.io.IOException: disco removido
	at MainKt.lerArquivo(Main.kt:6)
	at MainKt.abrirAgenda(Main.kt:9)
	... 2 more
```

O segundo parâmetro de `Exception` é a **causa** (*cause*). Graças a ele, o relatório mostra `Caused by`, com o disco removido e a linha exata. Sem ele, você saberia que a agenda não abriu, e nunca saberia por quê.

> [!nao] Trocar sem a causa
>
> `throw AgendaIndisponivel()` dentro de um `catch`, jogando fora o `e`, apaga a única pista que existia. É um dos erros que mais custam horas em produção.

## Uma família

Exceções do mesmo assunto podem ter uma mãe. Quem quer tratar todas captura a mãe. Quem quer uma captura a filha:

```kotlin Main.kt
sealed class ErroDeAgenda(mensagem: String) : Exception(mensagem)
class HorarioOcupado(val sugestao: String) : ErroDeAgenda("horário ocupado")
class CaoSemVacina(val vacina: String) : ErroDeAgenda("falta a vacina $vacina")

fun agendar(hora: String): Nothing =
    if (hora == "8h") throw HorarioOcupado("9h") else throw CaoSemVacina("raiva")

fun main() {
    for (hora in listOf("8h", "10h")) {
        try {
            agendar(hora)
        } catch (e: ErroDeAgenda) {
            val conselho = when (e) {
                is HorarioOcupado -> "tente às ${e.sugestao}"
                is CaoSemVacina -> "vacine contra ${e.vacina}"
            }
            println("${e.message}: $conselho")
        }
    }
}
```

```text
horário ocupado: tente às 9h
falta a vacina raiva: vacine contra raiva
```

Como a mãe é [sealed](/conceitos/sealed-class-e-sealed-interface-em-kotlin), o `when` não precisa de `else`. Se surgir uma terceira filha, o compilador mostra onde falta tratar.

## Quando criar, e quando não

| Situação | Use |
| --- | --- |
| Quem chamou passou um valor absurdo | `require`, que lança `IllegalArgumentException` |
| O objeto não está pronto | `check`, que lança `IllegalStateException` |
| Alguém vai **agir diferente** por causa deste erro | Exceção própria |
| O erro é parte normal do uso, como senha errada | Um [resultado](/conceitos/erros-com-sealed-class-em-kotlin), sem exceção |

> [!atencao] A mensagem vai parar em outros lugares
>
> Relatórios de queda, registros e, às vezes, a tela. Ponha o código do cadastro, e nunca a senha, o documento ou o endereço. E escreva o texto da tela **na tela**: a mensagem da exceção é para quem desenvolve.
