> [!definicao]
>
> **SOLID** são cinco princípios, um por letra, que ajudam a escrever classes **trocáveis e testáveis**. Os conceitos gerais estão em [SOLID](/conceitos/solid). Aqui, cada um aparece num defeito comum de aplicativo Android, com o antes e o depois.

> [!analogia] O canivete e a caixa de ferramentas
>
> O **canivete suíço** faz dez coisas, todas mais ou menos. Se a tesoura quebra, o canivete **inteiro** vai para o conserto. Na **caixa de ferramentas**, cada uma faz a sua. Quebrou a chave de fenda, troca-se a chave de fenda. E qualquer martelo serve no lugar do martelo, porque todos prometem a mesma coisa: bater prego.

```animacao
canivete-e-caixa-kt
```

## S: um motivo só para mudar

*Single responsibility*, responsabilidade única. A pergunta: **quem** pediria para mudar esta classe?

```kotlin S-antes.kt
class RelatorioDeAntes(private val minutos: List<Int>) {
    fun total() = minutos.sum()
    fun texto() = "Total: ${total()} min"
    fun salvar() = java.io.File("relatorio.txt").writeText(texto())
}
```

Três pessoas: quem define a conta, quem define o texto e quem define onde se guarda. Separe:

```kotlin S-depois.kt
class Resumo(minutos: List<Int>) {
    val total = minutos.sum()
}

fun Resumo.texto() = "Total: $total min"

class GuardaTexto(private val pasta: java.io.File) {
    fun salvar(nome: String, texto: String) = java.io.File(pasta, nome).writeText(texto)
}
```

“Uma responsabilidade” não é “uma função”. `Resumo` pode ganhar média e maior passeio, e continua com um motivo só.

## O: acrescentar sem abrir

*Open/closed*, aberto para extensão e fechado para mudança. O preço muda conforme o plano:

```kotlin O-antes.kt
fun precoDeAntes(plano: String, minutos: Int): Int = when (plano) {
    "avulso" -> minutos * 2
    "mensal" -> minutos * 2 * 80 / 100
    else -> error("Plano desconhecido: $plano")
}
```

Cada plano novo abre a função que calcula **todos** os outros. Com uma interface, o novo entra ao lado:

```kotlin O-depois.kt
fun interface Plano {
    fun preco(minutos: Int): Int
}

val avulso = Plano { it * 2 }
val mensal = Plano { it * 2 * 80 / 100 }
val primeiroGratis = Plano { (it - 30).coerceAtLeast(0) * 2 }

fun cobrar(plano: Plano, minutos: Int) = "R$ ${plano.preco(minutos)},00"
```

```text
avulso:          R$ 120,00
mensal:          R$ 96,00
primeiro grátis: R$ 60,00
```

Em Kotlin há uma segunda resposta: uma `sealed interface` com `when`. Nela, o plano novo obriga a mexer no `when`, e o **compilador** mostra onde. Use a interface quando quem acrescenta é outra pessoa ou outro módulo. Use `sealed` quando a lista é sua e pequena.

## L: o filho cumpre a promessa

*Liskov*, o sobrenome de quem o descreveu. Onde se espera o tipo pai, qualquer filho tem de servir **sem surpresa**:

```kotlin L-antes.kt
interface Agenda {
    /** Guarda o passeio. */
    fun marcar(passeio: String)
}

class AgendaLocal : Agenda {
    override fun marcar(passeio: String) = println("guardado: $passeio")
}

class AgendaDeConsulta : Agenda {
    override fun marcar(passeio: String) = throw UnsupportedOperationException("só leitura")
}

fun repetirSemana(agenda: Agenda) = agenda.marcar("Rex às 8h")

fun main() {
    repetirSemana(AgendaLocal())
    runCatching { repetirSemana(AgendaDeConsulta()) }.onFailure { println("caiu: ${it.message}") }
}
```

```text
guardado: Rex às 8h
caiu: só leitura
```

`repetirSemana` está certa, compila, e cai. O defeito é da herança: uma agenda só de leitura **não é** uma `Agenda` que marca. A saída é a próxima letra.

## I: não obrigue a conhecer o que não usa

*Interface segregation*, separar interfaces:

```kotlin I.kt
interface LeAgenda {
    fun doDia(dia: Int): List<String>
}

interface MarcaNaAgenda {
    fun marcar(passeio: String)
}

class AgendaCompleta : LeAgenda, MarcaNaAgenda {
    private val lista = mutableListOf<String>()
    override fun doDia(dia: Int): List<String> = lista
    override fun marcar(passeio: String) { lista += passeio }
}

class Widget(private val agenda: LeAgenda) {
    fun texto() = agenda.doDia(5).firstOrNull() ?: "Nenhum passeio"
}
```

O `Widget` **não consegue** marcar nada: o tipo não oferece. O teste dele precisa de uma função, e não de doze.

## D: dependa da ideia

*Dependency inversion*, inversão de dependência. Se a classe cria as próprias ferramentas, ninguém consegue trocá-las:

```kotlin D.kt
fun interface Relogio {
    fun hora(): Int
}

class SaudacaoDeAntes {
    fun texto() = if (java.time.LocalTime.now().hour < 12) "Bom dia" else "Boa tarde"
}

class Saudacao(private val relogio: Relogio) {
    fun texto() = if (relogio.hora() < 12) "Bom dia" else "Boa tarde"
}

fun main() {
    println(Saudacao { 8 }.texto())
    println(Saudacao { 15 }.texto())
}
```

```text
Bom dia
Boa tarde
```

Testar `SaudacaoDeAntes` à tarde exige esperar a tarde. A versão para o projeto inteiro desta letra é a [regra da dependência](/conceitos/a-regra-da-dependencia-em-kotlin).

## O resumo em perguntas

| Letra | Pergunte à classe |
| --- | --- |
| S | Quantas pessoas diferentes pediriam para mudar você? |
| O | Para acrescentar um caso, preciso abrir você? |
| L | Algum filho seu lança “não suportado”? |
| I | Alguém implementa você deixando funções vazias? |
| D | Você constrói aquilo de que depende? |

> [!nao] SOLID como meta
>
> Aplicado a um programa de cinquenta linhas, ele vira doze arquivos e nenhum ganho. Os princípios são **remédio**: procure a dor primeiro. Uma classe que ninguém precisou mudar em um ano está ótima do jeito que está.

> [!atencao] O Kotlin já paga parte da conta
>
> Classes nascem fechadas para herança, `val` é o hábito, uma função pode ser parâmetro, e `by` [delega](/conceitos/composicao-no-lugar-de-heranca-em-kotlin) sem herdar. Muito do que livros antigos resolvem com três classes cabe aqui numa `fun interface` e uma lambda.
