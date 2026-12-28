> [!definicao]
>
> **Migrar aos poucos** é trocar a estrutura de um aplicativo **em uso** por pedaços pequenos, cada um publicável, com o velho e o novo convivendo. O contrário é parar tudo e **reescrever**, e torcer para o mundo esperar.

> [!analogia] A reforma com a família em casa
>
> Ninguém se muda. Então a reforma vai **por cômodo**: hoje o banheiro, com a família usando o outro. A água só é desligada por uma hora, e **antes** se confere qual registro fecha o quê. Se o azulejo novo não servir, só um cômodo está em obras. Derrubar a casa e morar no hotel por um ano parece mais limpo, e quase nunca termina no prazo.

```animacao
reforma-com-gente-kt
```

## O ponto de partida

Uma Activity de verdade, dessas com oito anos. Tudo misturado, e com uma regra que ninguém lembra:

```kotlin Cobranca.kt
class CobrancaActivity {
    var textoTotal = ""

    fun calcular(minutos: Int, caes: Int, fimDeSemana: Boolean) {
        var v = 0.0
        if (minutos > 0) {
            v = minutos * 0.5
            if (caes > 1) v = v + v * (caes - 1) * 0.5
            if (fimDeSemana) v = v * 1.2
            if (v < 10) v = 10.0
        }
        textoTotal = "Total: R$ " + "%.2f".format(v)
    }
}
```

## Passo 1: fotografar o que existe

Antes de mudar qualquer linha, registre o que o código **faz hoje**, certo ou errado. É o **teste de caracterização**:

```kotlin Fotografia.kt
fun fotografia(calcular: (Int, Int, Boolean) -> String): Map<String, String> = buildMap {
    for (minutos in listOf(0, 10, 30, 60))
        for (caes in 1..3)
            for (fds in listOf(false, true))
                put("$minutos min, $caes cães, fds=$fds", calcular(minutos, caes, fds))
}

fun main() {
    val hoje = fotografia { m, c, f -> CobrancaActivity().apply { calcular(m, c, f) }.textoTotal }
    println("${hoje.size} casos guardados")
    listOf("0 min, 1 cães, fds=false", "10 min, 1 cães, fds=false", "60 min, 3 cães, fds=true").forEach { println("$it → ${hoje[it]}") }
}
```

```text
24 casos guardados
0 min, 1 cães, fds=false → Total: R$ 0,00
10 min, 1 cães, fds=false → Total: R$ 10,00
60 min, 3 cães, fds=true → Total: R$ 72,00
```

Surpresa: zero minuto custa **zero**, e dez minutos custam o mínimo de **dez reais**. A regra do mínimo não estava em documento nenhum. Numa reescrita, ela teria sumido, e o dono descobriria no fim do mês.

## Passo 2: tirar a regra

A conta vai para uma classe sem Android. A Activity **continua lá**, chamando a nova:

```kotlin Preco.kt
class CalcularPreco {
    /** Em centavos, para não somar dinheiro com Double. */
    operator fun invoke(minutos: Int, caes: Int, fimDeSemana: Boolean): Long {
        if (minutos <= 0) return 0
        var centavos = minutos * 50L
        centavos += centavos * (caes - 1) / 2
        if (fimDeSemana) centavos = centavos * 120 / 100
        return centavos.coerceAtLeast(MINIMO)
    }

    private companion object { const val MINIMO = 1_000L }
}

fun Long.emReais() = "Total: R$ %d,%02d".format(this / 100, this % 100)
```

E a fotografia diz se algo mudou:

```kotlin Compara.kt
fun main() {
    val antes = fotografia { m, c, f -> CobrancaActivity().apply { calcular(m, c, f) }.textoTotal }
    val depois = fotografia { m, c, f -> CalcularPreco()(m, c, f).emReais() }
    val diferentes = antes.filter { (caso, valor) -> depois[caso] != valor }
    println("${antes.size} casos, ${diferentes.size} diferentes")
}
```

```text
24 casos, 0 diferentes
```

Agora há uma regra testada, com nome, que o widget também pode usar. Este passo sozinho já pode ir para a loja.

## Passo 3: uma porta para os dados

Crie a interface do [repositório](/conceitos/repositorios-e-fontes-de-dados-em-kotlin) e, por trás dela, ponha o código **velho** do jeito que está. As telas passam a falar com a interface. Depois, com calma, troque o recheio pelo Room.

**Dentro da porta**

```fluxo
Telas chamam a interface Cobrancas
Atrás dela, o SQLiteOpenHelper de sempre
Nasce CobrancasNoRoom, com os mesmos testes
Uma feature flag escolhe qual das duas
A velha é apagada
```

## Passo 4: a tela por último

Com a regra e os dados fora, a Activity ficou magra. O estado vai para um [ViewModel](/conceitos/viewmodel-em-kotlin), e a tela é [trocada por Compose](/conceitos/compose-e-telas-antigas-juntos), peça por peça.

Por que nessa ordem? A regra é a mais valiosa e a que menos depende da moda. Quem começa pela tela fica com uma tela linda em cima da mesma confusão.

## Por onde começar

Não pela pior classe. Pela que **vai mudar** de qualquer jeito. Cruze duas perguntas:

| | Muda toda semana | Ninguém toca |
| --- | --- | --- |
| **Código ruim** | Comece aqui | Deixe em paz |
| **Código bom** | Mantenha | Mantenha |

O Git responde a primeira: `git log --since="6 months ago" --name-only --pretty=format: | sort | uniq -c | sort -rn | head` lista os arquivos que mais mudaram. Um arquivo horrível que ninguém abre há dois anos **funciona**.

## Regras de convivência

- Código **novo** nasce no padrão novo. O velho muda quando for tocado.
- Limpeza e novidade vão em **commits separados**. Quem revisa precisa saber qual é qual.
- Combine o destino por escrito, em uma página, e ponha um [teste de arquitetura](/conceitos/regras-de-arquitetura-testadas-em-kotlin) que impeça o velho de crescer.
- Conte: “telas migradas, 14 de 52”. Sem número, a migração morre no meio, e o projeto fica com **dois** padrões para sempre.

> [!nao] Congelar tudo para reescrever
>
> Durante seis meses, o aplicativo antigo não recebe nada, e o concorrente recebe. O novo só pode ser lançado quando tiver **tudo**, então ninguém o usa até o último dia. E as regras esquecidas voltam como reclamação. Reescrever de uma vez só se defende em aplicativo pequeno, ou quando a tecnologia de base deixou de existir.

> [!atencao] O teste errado que está certo
>
> A fotografia guardou também os **defeitos**. Se um caso parece errado, não o corrija no meio da mudança: anote, termine o passo com a saída idêntica, e só depois corrija num commit só dele. Pode ser que alguém dependa daquele defeito.
