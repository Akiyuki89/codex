> [!definicao]
>
> **Serializar** é transformar um objeto num formato que viaja ou se guarda, quase sempre **JSON**. **Desserializar** é reconstruir o objeto. A **kotlinx.serialization** é a biblioteca oficial do Kotlin: a anotação **`@Serializable`** faz um plugin do compilador **gerar** esse código para a sua classe.

> [!analogia] A barraca desmontada na sacola
>
> A barraca montada não cabe no carro. Você a **desmonta**: varetas, lona, estacas, cada peça com a sua **etiqueta**, tudo numa sacola. No acampamento, segue as etiquetas e a barraca reaparece, igual. Faltou uma estaca? Se há uma reserva, segue. Se era a vareta principal, é melhor saber **ali**, na chegada, do que às três da manhã.

```animacao
barraca-na-sacola-kt
```

## Ir e voltar

```kotlin Cao.kt
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class Cao(
    val id: Int,
    @SerialName("nome_completo") val nome: String,
    val quilos: Double? = null,
    val apelidos: List<String> = emptyList(),
)
```

```kotlin IrEVoltar.kt
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

fun main() {
    val texto = Json.encodeToString(Cao(7, "Rex", quilos = 12.5))
    println(texto)
    println(Json.decodeFromString<Cao>(texto))
}
```

```text
{"id":7,"nome_completo":"Rex","quilos":12.5}
Cao(id=7, nome=Rex, quilos=12.5, apelidos=[])
```

**`@SerialName`** liga o nome do JSON ao seu. Os `apelidos` não foram escritos, porque estavam no valor padrão. Na volta, o padrão os refez.

O plugin entra no módulo com `kotlin("plugin.serialization")`, na mesma versão do Kotlin, mais a biblioteca `kotlinx-serialization-json`.

## Quando o JSON não é o combinado

```kotlin Estranhos.kt
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

fun tentar(json: Json, texto: String) = try {
    println("  " + json.decodeFromString<Cao>(texto))
} catch (e: SerializationException) {
    println("  " + e.message!!.lineSequence().first())
}

fun main() {
    val tolerante = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
    }
    println("campo a mais:")
    tentar(Json, """{"id":7,"nome_completo":"Rex","cor":"preto"}""")
    tentar(tolerante, """{"id":7,"nome_completo":"Rex","cor":"preto"}""")

    println("null onde não pode, com padrão:")
    tentar(Json, """{"id":7,"nome_completo":"Rex","apelidos":null}""")
    tentar(tolerante, """{"id":7,"nome_completo":"Rex","apelidos":null}""")

    println("campo obrigatório faltando:")
    tentar(tolerante, """{"id":7}""")
}
```

```text
campo a mais:
  Unexpected JSON token at offset 31: Encountered an unknown key 'cor' at path: $
  Cao(id=7, nome=Rex, quilos=null, apelidos=[])
null onde não pode, com padrão:
  Unexpected JSON token at offset 41: Expected start of the array '[', but had 'n' instead at path: $.apelidos
  Cao(id=7, nome=Rex, quilos=null, apelidos=[])
campo obrigatório faltando:
  Field 'nome_completo' is required for type with serial name 'Cao', but it was missing at path: $
```

| Opção | Faz | Use |
| --- | --- | --- |
| `ignoreUnknownKeys` | Ignora campo que você não declarou | Ao ler de servidor, **sempre** |
| `coerceInputValues` | Troca `null` indevido pelo valor padrão | Com servidor desleixado |
| `encodeDefaults` | Escreve também os valores padrão | Se o servidor precisa ver todos |
| `prettyPrint` | Quebra linhas e recua | Para olhar, e não para enviar |

A última linha da saída continuou sendo erro, e é bom que seja. Um cão sem nome não deve nascer.

## Vários tipos na mesma lista

Uma [sealed interface](/conceitos/sealed-class-e-sealed-interface-em-kotlin) viaja com uma etiqueta que diz qual é qual:

```kotlin Avisos.kt
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
sealed interface Aviso {
    @Serializable @SerialName("chuva")
    data class Chuva(val hora: String) : Aviso

    @Serializable @SerialName("vacina")
    data class Vacina(val caoId: Int) : Aviso
}

fun main() {
    val texto = """[{"type":"chuva","hora":"15h"},{"type":"vacina","caoId":7}]"""
    Json.decodeFromString<List<Aviso>>(texto).forEach(::println)
}
```

```text
Chuva(hora=15h)
Vacina(caoId=7)
```

O nome da etiqueta é `type`, e muda com `classDiscriminator = "tipo"` na configuração.

## Tipos que não são seus

`LocalDate` não tem `@Serializable`, e você não pode abri-la. Escreva o tradutor:

```kotlin Datas.kt
import java.time.LocalDate
import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.descriptors.PrimitiveKind
import kotlinx.serialization.descriptors.PrimitiveSerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder
import kotlinx.serialization.json.Json

object DataSerializer : KSerializer<LocalDate> {
    override val descriptor = PrimitiveSerialDescriptor("Data", PrimitiveKind.STRING)
    override fun serialize(encoder: Encoder, value: LocalDate) = encoder.encodeString(value.toString())
    override fun deserialize(decoder: Decoder): LocalDate = LocalDate.parse(decoder.decodeString())
}

@Serializable
data class Vacina(
    val nome: String,
    @Serializable(with = DataSerializer::class) val dia: LocalDate,
)

fun main() {
    val vacina = Json.decodeFromString<Vacina>("""{"nome":"raiva","dia":"2027-03-10"}""")
    println("${vacina.nome}, em ${vacina.dia.dayOfWeek}")
}
```

```text
raiva, em WEDNESDAY
```

## Por que não o Gson

O **Gson** está em muito projeto antigo. Ele é de Java e não conhece as regras do Kotlin: com o JSON `{"id":7}`, cria um `Cao` com `nome` **nulo**, num campo que o tipo jura que não é. O erro estoura longe dali. A biblioteca do Kotlin recusa na porta, com o nome do campo. E, como o código é gerado, não há busca por nomes ao rodar, o que ajuda quando o [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) os encurta.

> [!nao] Um Json em cada arquivo
>
> `Json { ignoreUnknownKeys = true }` criado dentro de uma função refaz o trabalho a cada chamada, e um deles vai ficar sem a opção. Crie **um** e entregue por [injeção](/conceitos/injecao-de-dependencia-com-hilt).

> [!atencao] Campo novo sempre com padrão
>
> O JSON guardado no aparelho por uma versão antiga não tem o campo que você criou ontem. Sem valor padrão, a leitura falha **só** para quem já usava o aplicativo, e nunca no seu celular de teste, recém-instalado. Vale para DataStore, para a pilha de navegação e para tudo o que se guarda.
