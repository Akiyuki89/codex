> [!definicao]
>
> Um **segredo** deixa de ser segredo quando é entregue a todo mundo. O aplicativo instalado é uma **cópia** que está com a pessoa, e ela pode abri-la. Uma chave de pagamento, a senha de um banco ou o token de um serviço pago não podem estar ali, por mais escondidos que pareçam. Eles ficam num **servidor seu**.

> [!analogia] A chave debaixo do tapete
>
> A família viaja e deixa a chave **debaixo do tapete**. Alguém sugere um lugar melhor: no vaso, na caixa de luz. Um primo propõe **partir** a chave em duas e esconder cada metade num lugar. Todas as ideias têm o mesmo defeito: a chave está **na porta de casa**. O certo é deixar com a vizinha, que abre para quem ela conhece.

```animacao
chave-do-tapete-kt
```

## Achar em um segundo

Aqui estão três jeitos de “esconder” uma chave, e um programa que lê o arquivo compilado e lista os textos de dentro dele:

```kotlin Cacador.kt
object Config {
    const val CHAVE = "sk_teste_51Rex"
    private val pedaco1 = "sk_teste_"
    private val pedaco2 = "77Bia"
    fun montada() = pedaco1 + pedaco2
    fun deTras() = "rohT99_etset_ks".reversed()
}

fun textosDe(classe: Class<*>): List<String> {
    val nome = classe.name.substringAfterLast('.') + ".class"
    val bytes = classe.getResourceAsStream(nome)!!.readBytes()
    return Regex("[\\x20-\\x7e]{5,}").findAll(bytes.toString(Charsets.ISO_8859_1)).map { it.value }.toList()
}

fun main() {
    val textos = textosDe(Config::class.java)
    println(textos.filter { "sk_" in it || "_ks" in it || "Bia" in it })
}
```

```text
[rohT99_etset_ks, sk_teste_, 77Bia, sk_teste_51Rex]
```

O programa não executou nada. Só leu os bytes. Os pedaços estão lá, e juntar dois textos é trabalho de um minuto. O terceiro nem precisa ser entendido: quem quiser chama a função e **olha o resultado**.

Com um aplicativo é igual. O APK é um arquivo **zip**, e há ferramentas gratuitas que o abrem e mostram um código bem legível. O [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) troca nomes de classes, e **não** os textos.

## Lugares que parecem seguros

| Onde puseram | Por que não serve |
| --- | --- |
| `BuildConfig` | Vira uma constante no código |
| `strings.xml` | É um texto num arquivo do APK |
| `local.properties`, e daí para o `BuildConfig` | Só protege o **repositório**. No APK, a chave está lá |
| Biblioteca em C++ | Os textos aparecem do mesmo jeito |
| Cifrada, com a chave junto | É a chave do tapete dentro de outro tapete |
| Baixada na primeira abertura | Quem pede é qualquer um que imite o aplicativo |
| No [Keystore](/conceitos/android-keystore) | Ótimo para o que **nasce** no aparelho. O que veio no APK já foi visto |

O `local.properties` continua sendo boa ideia, para a chave não ir para o Git. Só não confunda as duas proteções.

## O servidor no meio

O aplicativo não fala com o serviço pago. Fala com **você**. O seu servidor confere quem é, limita e só então usa a chave:

```kotlin Intermediario.kt
import kotlin.time.Duration.Companion.hours
import kotlin.time.Instant

class Recusado(val codigo: Int) : Exception("$codigo")

class RotaDoPasseio(
    private val chaveDeMapas: String,
    private val quemE: (token: String) -> String?,
    private val servicoDeMapas: (chave: String, de: String, ate: String) -> String,
) {
    private val usos = mutableMapOf<String, MutableList<Instant>>()

    fun calcular(token: String, de: String, ate: String, agora: Instant): String {
        val pessoa = quemE(token) ?: throw Recusado(401)
        val recentes = usos.getOrPut(pessoa) { mutableListOf() }
        recentes.removeAll { it < agora - 1.hours }
        if (recentes.size >= 3) throw Recusado(429)
        recentes += agora
        return servicoDeMapas(chaveDeMapas, de, ate)
    }
}

fun main() {
    val rota = RotaDoPasseio(
        chaveDeMapas = System.getenv("CHAVE_DE_MAPAS") ?: "só-no-servidor",
        quemE = { token -> if (token == "tok-ana") "ana" else null },
        servicoDeMapas = { _, de, ate -> "$de até $ate: 12 min" },
    )
    val agora = Instant.parse("2027-03-10T09:00:00Z")
    fun pedir(token: String) =
        println(runCatching { rota.calcular(token, "praça", "portão", agora) }.getOrElse { "recusado: ${it.message}" })

    pedir("tok-qualquer")
    repeat(4) { pedir("tok-ana") }
}
```

```text
recusado: 401
praça até portão: 12 min
praça até portão: 12 min
praça até portão: 12 min
recusado: 429
```

A chave vem de uma **variável de ambiente** do servidor. Mesmo que alguém copie o token da Ana, consegue **três** rotas por hora no nome dela, e não a sua conta inteira. Um servidor desses cabe em poucas linhas de [Ktor](/conceitos/ktor).

Para enviar fotos direto a um serviço de arquivos, há um meio-termo comum: o servidor entrega um **endereço assinado**, que vale por poucos minutos e para **um** arquivo.

## As que podem ir

Nem tudo com nome de *key* é segredo. Algumas só **identificam** o aplicativo:

- **A chave do Google Maps para Android.** Vai no manifesto, à vista. No painel do Google, **restrinja** ao nome do seu pacote e à impressão do seu certificado (SHA-1), e só às APIs que usa.
- **O `google-services.json` do Firebase.** Também só identifica. O que protege os dados são as **regras de segurança** do lado do servidor.
- **Chaves públicas**, como as de pagamento que começam com `pk_` ou o endereço da sua API.

A pergunta que separa: *se um desconhecido tiver isto, o que ele consegue fazer?* Se a resposta for “gastar meu dinheiro” ou “ler dados dos outros”, é segredo.

**Quando vaza**

```fluxo
Crie uma chave nova no serviço
Troque no servidor e confira que funciona
Cancele a antiga
Olhe o que foi feito com ela
Só então limpe o histórico do Git
```

Apagar a linha e fazer um novo commit não adianta: ela continua no **histórico**, e robôs varrem repositórios públicos em minutos. O que resolve é a chave antiga **parar de valer**.

> [!nao] E se não houver servidor?
>
> Prefira serviços feitos para clientes, com regras por usuário. Ou use uma função em nuvem, que é um servidor de uma rota só. O [Play Integrity](/conceitos/play-integrity-em-kotlin) ajuda esse servidor a saber se o pedido veio do seu aplicativo de verdade.

> [!atencao] “É só até o lançamento”
>
> A chave de teste no código vira a de produção numa sexta-feira. Ponha no repositório uma ferramenta que recusa o commit com cara de segredo. Leva dez minutos, e é o único item desta página que funciona enquanto todos dormem.
