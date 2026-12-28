> [!definicao]
>
> Uma **feature flag** (chave de funcionalidade) é um valor que decide, **com o aplicativo já instalado**, se uma parte dele aparece. O código novo vai para a loja **desligado**. Você liga para 5% das pessoas, observa, e aumenta. Se algo quebrar, desliga em minutos, sem esperar a loja.

> [!analogia] A mesa de som do show
>
> O guitarrista já está no palco, com tudo **plugado**. Só que o canal dele está **baixo** na mesa de som. Na hora do solo, o técnico sobe o botão. Se começar a apitar, baixa na hora, e o show continua. Ninguém precisa subir ao palco e puxar o cabo na frente do público.

```animacao
mesa-de-som-kt
```

## Por que no celular ela vale mais

Num site, você corrige e todos recebem. No celular, a versão com defeito já está em milhares de aparelhos. A correção passa pela loja, e parte das pessoas demora semanas para atualizar. A flag é o freio que **já está no carro**.

## Uma chave com nome e padrão

```kotlin Flags.kt
enum class Flag(val chave: String, val padrao: Boolean) {
    MapaNovo(chave = "mapa_novo", padrao = false),
    PagarPeloApp(chave = "pagar_pelo_app", padrao = false),
}

fun interface Flags {
    fun ligada(flag: Flag): Boolean
}
```

O **padrão** vale na primeira abertura, no metrô, e no dia em que o servidor caiu. Ele deve ser o caminho **já conhecido**. Reunir todas num `enum` mostra, numa olhada, quantas existem.

## De onde vem o valor

Uma fonte por cima da outra, da mais forte para a mais fraca:

```kotlin FlagsEmCamadas.kt
class FlagsEmCamadas(
    private val deTeste: Map<String, Boolean> = emptyMap(),
    private val doServidor: () -> Map<String, Boolean>,
) : Flags {
    override fun ligada(flag: Flag): Boolean =
        deTeste[flag.chave] ?: doServidor()[flag.chave] ?: flag.padrao
}

fun main() {
    var servidor = emptyMap<String, Boolean>()
    val flags = FlagsEmCamadas { servidor }

    println("sem resposta do servidor: ${flags.ligada(Flag.MapaNovo)}")
    servidor = mapOf("mapa_novo" to true)
    println("servidor ligou:           ${flags.ligada(Flag.MapaNovo)}")

    val doTestador = FlagsEmCamadas(deTeste = mapOf("mapa_novo" to false)) { servidor }
    println("testador forçou:          ${doTestador.ligada(Flag.MapaNovo)}")
}
```

```text
sem resposta do servidor: false
servidor ligou:           true
testador forçou:          false
```

Na vida real, o mapa do servidor é buscado em segundo plano e guardado no [DataStore](/conceitos/datastore-em-kotlin). O aplicativo abre com **o último valor conhecido**, sem esperar a internet. Serviços prontos, como o Firebase Remote Config e o LaunchDarkly, fazem essa parte.

## Ligar para 10%

Sortear a cada abertura faria a novidade aparecer e sumir. Transforme o id da pessoa num número de 0 a 99, **sempre o mesmo**:

```kotlin Fatia.kt
import java.util.zip.CRC32

fun fatia(flag: String, pessoa: String): Int =
    (CRC32().apply { update("$flag:$pessoa".toByteArray()) }.value % 100).toInt()

fun main() {
    val pessoas = (1..10_000).map { "pessoa-$it" }
    val com10 = pessoas.filter { fatia("mapa_novo", it) < 10 }.toSet()
    val com30 = pessoas.filter { fatia("mapa_novo", it) < 30 }.toSet()
    val outra = pessoas.filter { fatia("pagar_pelo_app", it) < 10 }.toSet()

    println("10%: ${com10.size} pessoas")
    println("30%: ${com30.size} pessoas")
    println("quem estava nos 10% continua: ${com30.containsAll(com10)}")
    println("mesmas pessoas em outra flag: ${(com10 intersect outra).size}")
}
```

```text
10%: 943 pessoas
30%: 2941 pessoas
quem estava nos 10% continua: true
mesmas pessoas em outra flag: 97
```

O nome da flag entra na conta para que os azarados não sejam **sempre os mesmos**. E, ao subir de 10% para 30%, ninguém perde o que já tinha.

Essa divisão costuma ser feita no servidor. A conta é a mesma.

## Onde perguntar

Num lugar só, o mais alto possível:

```kotlin Rota.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun RotaDoMapa(flags: Flags) {
    if (flags.ligada(Flag.MapaNovo)) MapaNovo() else MapaDeSempre()
}

@Composable fun MapaNovo() = Text("mapa novo")
@Composable fun MapaDeSempre() = Text("mapa de sempre")
```

Se `if (flags.ligada(MapaNovo))` aparece em quinze arquivos, desligar pela metade é questão de tempo. Com a escolha na rota, apagar a versão velha é apagar **uma linha** e um arquivo.

Leia o valor **uma vez** por tela aberta. Trocar o mapa enquanto a pessoa o usa é pior que qualquer dos dois mapas.

## Quatro usos

| Tipo | Exemplo | Vive |
| --- | --- | --- |
| Lançamento | Mapa novo para 10% | Semanas |
| Experimento | Dois textos no botão, medir qual funciona | Semanas |
| Disjuntor | Desligar o chat quando o fornecedor cai | Anos |
| Permissão | Recurso só do plano pago | Anos. Mas confira no servidor |

> [!nao] Flag como segurança
>
> O valor está no aparelho, e quem quiser muda. Esconder o botão “apagar todos” com uma flag não protege nada. O **servidor** precisa recusar o pedido.

> [!atencao] A flag que ninguém apagou
>
> Dez flags são mais de mil combinações, e ninguém testou todas. Quando a novidade chega a 100% e passam duas semanas tranquilas, **apague** a flag e o código velho. Anote a data de validade ao lado dela no `enum`, e escreva um teste que falha quando ela vence.
