> [!definicao]
>
> A **liberação gradual** (*staged rollout*) entrega uma atualização a uma **porcentagem** das pessoas, sorteadas, e deixa você aumentar ou **parar**. A **volta atrás** é o plano para quando a versão é ruim. No celular ela não desfaz nada: é uma versão **nova**, com o conteúdo da antiga.

> [!analogia] A comporta da represa
>
> O operador não abre a comporta inteira de uma vez. Abre um **palmo** e olha o rio lá embaixo. Subiu como devia? Mais um palmo. Se a água vem barrenta, ele **fecha**. Mas a que já passou não volta: ela está no rio, a caminho da cidade. Por isso há um **plano para a água que saiu**, escrito antes de alguém tocar na manivela.

```animacao
comporta-da-represa-kt
```

## Como funciona na loja

- Vale para **atualizações**. A primeira publicação sai para todos.
- As pessoas são **sorteadas** a cada versão, e não são avisadas.
- A porcentagem **não sobe sozinha**. Alguém precisa ir lá.
- Ao parar e retomar, o grupo é o **mesmo**.
- Dá para começar só em alguns países. Depois de começar, não se tira país da lista.

Um ritmo comum para um aplicativo pequeno: 5% na segunda, 20% na terça, 50% na quarta, 100% na quinta. Ninguém começa na sexta.

## Quanta gente basta?

Zero quedas em 50 aparelhos parece ótimo. Prova pouco. Há uma conta de bolso para isso, a **regra dos três**: sem nenhuma queda em `n` aparelhos, a taxa real ainda pode ser de até `3 / n`.

Escrevemos a decisão antes de liberar, com os números combinados:

```kotlin Comporta.kt
enum class Decisao { AUMENTAR, ESPERAR, PARAR }

data class Medida(val aparelhos: Int, val comQueda: Int) {
    /** A pior taxa que ainda combina com o que vimos. Com zero quedas, é a regra dos três. */
    val teto: Double
        get() {
            val n = aparelhos.toDouble()
            return (comQueda + 1.5 + 1.96 * Math.sqrt(comQueda + 0.6)).coerceAtMost(n) / n
        }
    val taxa get() = comQueda.toDouble() / aparelhos
}

fun decidir(nova: Medida, limite: Double): Decisao = when {
    nova.taxa > limite && nova.comQueda >= 3 -> Decisao.PARAR
    nova.teto <= limite -> Decisao.AUMENTAR
    else -> Decisao.ESPERAR
}

fun main() {
    val limite = 0.0109 // 1,09%, o limite de mau comportamento da loja
    val dias = listOf(
        "50 aparelhos, nenhuma queda" to Medida(50, 0),
        "400 aparelhos, 1 queda" to Medida(400, 1),
        "400 aparelhos, 9 quedas" to Medida(400, 9),
        "3.000 aparelhos, 12 quedas" to Medida(3_000, 12),
    )
    for ((dia, medida) in dias) {
        println("%-28s taxa %.2f%%, até %.2f%%: %s".format(dia, medida.taxa * 100, medida.teto * 100, decidir(medida, limite)))
    }
}
```

```text
50 aparelhos, nenhuma queda  taxa 0,00%, até 6,04%: ESPERAR
400 aparelhos, 1 queda       taxa 0,25%, até 1,24%: ESPERAR
400 aparelhos, 9 quedas      taxa 2,25%, até 4,14%: PARAR
3.000 aparelhos, 12 quedas   taxa 0,40%, até 0,68%: AUMENTAR
```

Repare na primeira linha: nenhuma queda, e a resposta é **esperar**. Uma versão que derruba 1 em cada 20 pessoas ainda teria 8% de chance de não mostrar nenhuma queda em 50 aparelhos.

> O 1,09% é o ponto em que a loja passa a **esconder** um aplicativo, visto no [Android vitals](/conceitos/android-vitals). Para o seu sinal de alarme, compare com a versão **anterior**: se ela tinha 0,2% e a nova tem 0,8%, algo piorou, mesmo abaixo do limite.

## Deu ruim. E agora?

**Os primeiros quinze minutos**

```fluxo
Pare a liberação | Mais ninguém recebe a versão.
Desligue a função nova | Se ela tem uma chave remota, vale para quem já recebeu.
Escolha o conserto | Uma correção pequena, ou o código da versão anterior.
Publique com número maior | Começa de novo em poucos por cento.
```

Parar **não conserta** quem já recebeu. Para eles, há dois remédios: a [feature flag](/conceitos/feature-flags-em-kotlin), que age em minutos, e uma versão nova, que passa pela revisão.

## Voltar é andar para a frente

O Android recusa instalar um `versionCode` **menor** que o atual. É uma proteção, para ninguém ser empurrado de volta a uma versão com falhas de segurança. Então a volta se faz assim:

| Versão | `versionCode` | Código |
| --- | --- | --- |
| 2.3.0 | 41 | Bom |
| 2.4.0 | 42 | Ruim |
| 2.4.1 | **43** | O da 2.3.0, com número novo |

No Git, `git revert` das mudanças ruins, e não um novo galho a partir da 2.3.0. Assim o histórico conta o que houve.

## O que a volta não leva junto

O código volta. **Os dados, não.** A 2.4.0 mudou o banco para a versão 7. A 2.4.1, com o código antigo, só conhece a 6. Ao abrir, o [Room](/conceitos/migracoes-do-room) encontra um banco do futuro e fecha o aplicativo, **só** no celular de quem recebeu a versão ruim.

A saída é dividir a mudança em duas versões:

1. A primeira **acrescenta** a coluna nova, e continua preenchendo a antiga.
2. A segunda, semanas depois, para de usar a antiga.

Se a primeira sair ruim, a volta mantém o banco na versão 7 e só desfaz o resto. A mesma regra vale para o servidor, que atende versões velhas do aplicativo por **meses**.

## Pelo computador

Quem usa a [API de publicação](/conceitos/ci-cd-para-android) diz a mesma coisa num JSON:

```json
{ "releases": [{ "versionCodes": ["42"], "userFraction": 0.05, "status": "inProgress" }] }
```

Para parar, o `status` vira `halted`. Para liberar a todos, `completed`.

> [!nao] Decidir no calor da hora
>
> Às dez da noite, com o chefe ao telefone, 0,9% de quedas vira “acho que dá”. Escreva **antes** o número que faz parar, quem aperta o botão e onde ele fica. Depois é só obedecer.

> [!atencao] Os primeiros a atualizar não são a média
>
> Quem recebe cedo costuma ter aparelho ligado na tomada, com internet boa. As quedas dos aparelhos fracos chegam nos dias seguintes. Dê pelo menos **um dia inteiro** a cada passo, com um fim de semana no meio se o seu público passeia no sábado.
