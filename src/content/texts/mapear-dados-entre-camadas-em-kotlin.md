> [!definicao]
>
> **Mapear** é traduzir uma classe em outra na passagem de uma camada para a próxima. A classe que vem do servidor se chama **DTO** (*data transfer object*, objeto de transporte). O banco tem a sua, chamada de **entidade do banco**. E o domínio tem a dele, com a cara do negócio.

> [!analogia] O intérprete entre dois países
>
> Na reunião, um fala japonês e o outro, português. O **intérprete** fica no meio. Ele não repete palavra por palavra: “vou pensar com carinho”, dito de certo jeito, quer dizer **não**, e é isso que ele traduz. Se o japonês mudar de expressão, só o intérprete precisa aprender. Sem ele, cada pessoa da empresa teria de falar as duas línguas.

```animacao
interprete-kt
```

## Três caras do mesmo cão

O servidor manda isto:

```json resposta do servidor
{ "pet_id": 7, "full_name": "Rex  ", "weight_g": 12500, "status": "A", "tags": null }
```

```kotlin Tres.kt
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/** Como o servidor escreve. */
@Serializable
data class CaoDto(
    @SerialName("pet_id") val id: Int,
    @SerialName("full_name") val nome: String? = null,
    @SerialName("weight_g") val gramas: Int? = null,
    val status: String = "A",
    val tags: List<String>? = null,
)

/** Como o banco guarda. */
data class LinhaCao(val id: Int, val nome: String, val gramas: Int?, val ativo: Boolean, val tags: String)

/** Como o aplicativo pensa. */
data class Cao(val id: CaoId, val nome: String, val peso: Peso?, val ativo: Boolean, val tags: Set<String>)

@JvmInline value class CaoId(val valor: Int)

@JvmInline value class Peso(val gramas: Int) {
    val quilos get() = gramas / 1000.0
}
```

Compare a última com a primeira. Não há nome vazio, o peso tem unidade, `"A"` virou sim ou não, e a lista nunca é nula. As telas só conhecem essa.

## O tradutor

Uma [função de extensão](/conceitos/funcoes-de-extensao-em-kotlin), na camada de **dados**:

```kotlin Mapas.kt
fun CaoDto.paraDominio(): Cao? {
    val nomeLimpo = nome?.trim().orEmpty()
    if (nomeLimpo.isEmpty()) return null

    return Cao(
        id = CaoId(id),
        nome = nomeLimpo,
        peso = gramas?.takeIf { it > 0 }?.let(::Peso),
        ativo = status == "A",
        tags = tags.orEmpty().toSet(),
    )
}

fun Cao.paraLinha() = LinhaCao(id.valor, nome, peso?.gramas, ativo, tags.sorted().joinToString(","))

fun LinhaCao.paraDominio() =
    Cao(CaoId(id), nome, gramas?.let(::Peso), ativo, tags.split(",").filter { it.isNotEmpty() }.toSet())
```

```kotlin UsaMapas.kt
import kotlinx.serialization.json.Json

val json = Json { ignoreUnknownKeys = true }

fun main() {
    val resposta = """
        [
          { "pet_id": 7, "full_name": "Rex  ", "weight_g": 12500, "status": "A", "tags": null },
          { "pet_id": 8, "full_name": "", "weight_g": 0, "cor": "preto" }
        ]
    """
    val dtos = json.decodeFromString<List<CaoDto>>(resposta)
    val caes = dtos.mapNotNull { it.paraDominio() }

    println(caes)
    println("${caes.first().peso?.quilos} kg")
    println("ida e volta: ${caes.first().paraLinha().paraDominio() == caes.first()}")
}
```

```text
[Cao(id=CaoId(valor=7), nome=Rex, peso=Peso(gramas=12500), ativo=true, tags=[])]
12.5 kg
ida e volta: true
```

O segundo registro veio sem nome e foi **descartado na porta**. Sem o tradutor, ele chegaria até uma tela, que mostraria um cartão em branco.

A última linha confere a **ida e volta**: traduzir para o banco e trazer de volta tem de dar o mesmo cão. É um teste barato que acha campo esquecido.

## Para que lado aponta

`CaoDto.paraDominio()` mora em **dados**, que conhece os dois. Se `Cao` tivesse uma função `deDto(...)`, o domínio passaria a conhecer o servidor, e a [seta](/conceitos/a-regra-da-dependencia-em-kotlin) viraria.

## A classe da tela

Às vezes há uma quarta: o que a tela mostra, já pronto para ler. `LinhaDaAgenda(texto = "08:00 Bia")`. Ela nasce no ViewModel. Vale quando há formatação ou junção de dados. Se a tela mostra o nome e só, use `Cao` direto.

## Três classes sempre?

| Situação | Quantas |
| --- | --- |
| Servidor de outra equipe, que muda sem avisar | DTO separado, sempre |
| Banco com índices, relações, texto com vírgulas | Linha separada |
| Protótipo de duas telas | Uma, e separe quando doer |

O custo é real: um campo novo passa por três classes e dois tradutores. O ganho aparece no dia em que o servidor troca `weight_g` por `weight_kg`, e a mudança cabe em **uma linha**.

> [!nao] Trocar valor estranho por padrão em silêncio
>
> `gramas ?: 0` faz um cão pesar zero quilos, e a dose do remédio sai errada. “Não sei” é uma informação: deixe `null`, e a tela mostra “peso não informado”. Só ponha padrão quando ele for **verdade**.

> [!atencao] Parâmetro com nome é a rede de segurança
>
> `Cao(id, nome, null, true, tags)` aceita dois textos trocados de lugar sem reclamar. Com `nome = ...`, a troca fica visível. E não dê valor padrão aos campos do domínio: sem ele, um campo novo faz **cada** tradutor parar de compilar até você decidir o que pôr ali.
