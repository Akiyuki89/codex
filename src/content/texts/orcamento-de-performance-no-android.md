> [!definicao]
>
> Um **orçamento de performance** é uma lista curta de limites que o time combina **antes**: abrir em até 700 ms, rolar sem perder quadro, baixar até 25 MB. Cada mudança é medida contra ela. Quem quer gastar mais precisa **dizer**, em vez de descobrir seis meses depois.

> [!analogia] A mesada em envelopes
>
> A mesada chega e vai para **envelopes**: lanche, cinema, presente. Quer um tênis? Olha o envelope. Se não couber, espera, ou tira do cinema, **sabendo** que tirou. Sem envelopes, ninguém gasta tudo num dia só. É um lanche aqui, um suco ali, e no dia vinte acabou. Ninguém lembra em quê.

```animacao
mesada-em-envelopes-kt
```

## Um orçamento que cabe num bilhete

Este é o do Passeador. Os números são **nossa** escolha, para um aparelho barato combinado pelo time:

| O quê | Limite | De onde vem |
| --- | --- | --- |
| Abertura a frio, até o primeiro quadro | 700 ms, na mediana | [Macrobenchmark](/conceitos/macrobenchmark-e-microbenchmark-em-kotlin) |
| Rolagem da agenda | 16 ms de processador por quadro, no P95 | Macrobenchmark |
| Tamanho para baixar | 25 MB | O arquivo gerado |
| ANR percebido | 0,2% | [Android vitals](/conceitos/android-vitals) |

A **mediana** é o valor do meio. O **P95** é o que 95 de cada 100 quadros respeitam: ele enxerga as engasgadas que a média esconde.

Quatro linhas bastam. Um bom limite tem número, unidade, aparelho e **quem** cuida. “O aplicativo deve ser rápido” não serve, porque ninguém consegue reprovar uma mudança com isso.

Para escolher, meça como está **hoje** e ponha o limite um pouco abaixo. Um alvo três vezes melhor que o atual reprova tudo desde o primeiro dia, e na segunda semana alguém desliga a conferência.

## Como o tempo some

```kotlin Semanas.kt
fun main() {
    val limite = 700
    var abertura = 560
    val porSemana = listOf(12, 0, 18, 9, 0, 22, 15, 7, 25, 14, 11, 19)

    for ((semana, gasto) in porSemana.withIndex()) {
        abertura += gasto
        if (abertura > limite) {
            println("semana ${semana + 1}: $abertura ms, estourou")
            return
        }
    }
}
```

```text
semana 12: 712 ms, estourou
```

Os números são inventados, mas a cena é conhecida. Nenhuma semana passou de 25 ms, que ninguém nota. A que **estourou** não é a culpada: foi só a última a chegar. Por isso, guarde a medida de cada semana, e não só o “passou”.

## O fiscal

O Macrobenchmark grava os resultados num arquivo **JSON**. Um programa curto lê esse arquivo e confere os envelopes. Aqui, com um resultado de exemplo:

```kotlin Fiscal.kt
import kotlinx.serialization.json.*

class Limite(val teste: String, val medida: String, val campo: String, val maximo: Double)

val orcamento = listOf(
    Limite("aberturaAFrio", "timeToInitialDisplayMs", "median", 700.0),
    Limite("rolarAgenda", "frameDurationCpuMs", "P95", 16.0),
)

fun conferir(relatorio: String): List<String> {
    val testes = Json.parseToJsonElement(relatorio).jsonObject.getValue("benchmarks").jsonArray
        .associate { it.jsonObject.getValue("name").jsonPrimitive.content to it.jsonObject }

    return orcamento.mapNotNull { l ->
        val teste = testes[l.teste] ?: return@mapNotNull "${l.teste}: não foi medido"
        val medidas = teste["metrics"]!!.jsonObject + teste["sampledMetrics"]!!.jsonObject
        val valor = medidas.getValue(l.medida).jsonObject.getValue(l.campo).jsonPrimitive.double
        "${l.teste}: $valor ms, o limite é ${l.maximo}".takeIf { valor > l.maximo }
    }
}

fun main() {
    val relatorio = """
        {"benchmarks": [
          {"name": "aberturaAFrio", "sampledMetrics": {},
           "metrics": {"timeToInitialDisplayMs": {"minimum": 640.2, "median": 688.4, "maximum": 731.0}}},
          {"name": "rolarAgenda", "metrics": {},
           "sampledMetrics": {"frameDurationCpuMs": {"P50": 7.1, "P90": 13.9, "P95": 18.3, "P99": 31.5}}}
        ]}
    """
    val estouros = conferir(relatorio)
    estouros.forEach(::println)
    println(if (estouros.isEmpty()) "tudo no orçamento" else "código de saída: 1")
}
```

```text
rolarAgenda: 18.3 ms, o limite é 16.0
código de saída: 1
```

Terminar com um **código de saída** diferente de zero é o jeito universal de dizer “falhou” a um servidor de [integração contínua](/conceitos/ci-no-pull-request). Repare que “não foi medido” também reprova. Um teste que sumiu é pior que um número ruim.

## Ruído

Meça duas vezes sem mudar nada, e o número muda. Trocar “estourou” por “estourou por 2 ms, tente de novo” acaba com a confiança no aviso.

- **O mesmo aparelho, sempre.** Físico, e não emulador: a documentação do Android desaconselha o emulador, que mede o seu computador.
- **Muitas repetições**, e a mediana delas.
- **Duas perguntas.** Passou do limite? E piorou mais de 10% em relação às últimas medidas? A segunda pega a gotinha.
- **Fora de cada commit.** Medir em aparelho é lento. Uma vez por noite basta. O tamanho do arquivo, que é rápido e não tem ruído, confira sempre.

**Quando estoura**

```fluxo
Repita a medida para afastar o ruído
Compare com a última versão boa e ache a mudança
Dá para consertar agora? Conserte
Não dá? Tire de outro lugar
Vale o preço? Aumente o limite, por escrito
```

Aumentar o limite é uma saída legítima. O mapa novo pode mesmo valer 60 ms. O orçamento só exige que a troca seja uma **decisão**, com data e nome.

> [!nao] Também há orçamento de build
>
> O tempo que o time espera para ver uma mudança na tela merece o seu envelope. Veja [tempo de build do Gradle](/conceitos/tempo-de-build-do-gradle-em-kotlin).

> [!atencao] Medir só no laboratório
>
> O aparelho do time é um. O das pessoas são milhares, com pouca memória, bateria ruim e trinta aplicativos abertos. O fiscal avisa **antes** de publicar. O [Android vitals](/conceitos/android-vitals) conta o que aconteceu **depois**. Um não substitui o outro.
