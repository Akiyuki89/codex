> [!definicao]
>
> O **Android vitals** é o painel de saúde do seu aplicativo, dentro da **Play Console**, o site em que se publica no Google Play. O próprio Android anota falhas, travadas, bateria e memória nos aparelhos de quem **aceitou** compartilhar. Se um número essencial passa do limite, a loja pode **mostrar menos** o aplicativo.

> [!analogia] O boletim com nota de corte
>
> O boletim traz muitas matérias. Em **português** e **matemática** há nota de corte: abaixo dela, chamam os pais. Nas outras, a nota serve de aviso. Uma prova ruim não reprova ninguém, porque vale a **média** do bimestre. Pelo mesmo motivo, tirar dez amanhã não apaga o mês passado.

```animacao
boletim-com-corte-kt
```

## As que têm nota de corte

O Google chama estas de **core vitals**. Acima do limite, o comportamento é considerado ruim:

| Medida | O que conta | Geral | Por modelo |
| --- | --- | --- | --- |
| **Falhas percebidas** | Pessoas ativas no dia que viram o aplicativo fechar | 1,09% | 8% |
| **ANR percebido** | Pessoas ativas no dia com um toque [sem resposta](/conceitos/anr-quando-o-aplicativo-trava-em-kotlin) | 0,47% | 8% |
| **Wake lock excessivo** | Sessões com o aparelho [preso acordado](/conceitos/rede-bateria-e-segundo-plano-em-kotlin) por 2 h ou mais | 5% | não há |
| **Memória** | Quanto o processo ocupa | depende do aparelho | |
| **Memória de imagens** | [Bitmaps](/conceitos/imagens-e-memoria-em-kotlin) com o aplicativo fora da tela | 200 MB | |

São os valores da [página do Android vitals](https://developer.android.com/topic/performance/vitals) em dezembro de 2026. Confira lá antes de decidir algo: eles mudam. Relógios têm limites próprios.

**Percebida** é a falha que acontece com a pessoa usando: há uma tela aberta ou um serviço em primeiro plano. Uma falha numa tarefa escondida aparece no painel, mas não entra nessa conta.

O limite **por modelo** existe por um bom motivo. O aplicativo pode ir bem no geral e quebrar sempre num aparelho específico. Quem tem aquele aparelho pode ver um **aviso** na página da loja.

## Memória, a novidade

O limite de memória cresce com a memória do aparelho. Para aplicativos que não são jogos:

| Memória do aparelho | Na tela | Em segundo plano |
| --- | --- | --- |
| 4 GB | 2,00 GB | 1,00 GB |
| 6 GB | 2,25 GB | 1,25 GB |
| 8 GB | 2,25 GB | 1,50 GB |
| 12 GB | 3,25 GB | 1,75 GB |
| 16 GB | 4,25 GB | 2,00 GB |

Os números são altos de propósito. Quem passa deles costuma ter um [vazamento](/conceitos/vazamentos-com-leakcanary-em-kotlin). Os dois limites de memória, e o de código [otimizado pelo R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), podem afetar a visibilidade a partir de **fevereiro de 2027**.

## Fazer a mesma conta

“1,09% das pessoas” é fácil de confundir com “1,09% das vezes”. A diferença aparece num dia do Passeador:

```kotlin Vitals.kt
class Dia(val pessoa: String, val aberturas: Int, val falhas: Int)

fun main() {
    val dia = List(98) { Dia("pessoa $it", aberturas = 5, falhas = 0) } +
        Dia("Ana", aberturas = 5, falhas = 5) +
        Dia("Beto", aberturas = 5, falhas = 1)

    val porPessoa = 100.0 * dia.count { it.falhas > 0 } / dia.size
    val porAbertura = 100.0 * dia.sumOf { it.falhas } / dia.sumOf { it.aberturas }
    println("por pessoa: $porPessoa%")
    println("por abertura: $porAbertura%")
}
```

```text
por pessoa: 2.0%
por abertura: 1.2%
```

O Android vitals conta **pessoas**. Ana e Beto pesam igual, embora Ana não tenha conseguido usar o aplicativo nenhuma vez. Muitos serviços de relatório contam por **sessão**. Por isso, os números não batem, e nenhum está errado.

Com 1.000 pessoas por dia, o limite de 1,09% são **10** pessoas. É menos do que parece.

## Trabalhar com o painel

**Da lista ao conserto**

```fluxo
Abra a medida e filtre pela última versão
Ordene os grupos por pessoas atingidas
Veja se um modelo ou uma versão do Android domina
Leia a pilha e conserte o maior grupo
Publique aos poucos e compare com a versão anterior
```

- **Os dados demoram.** A nota usa a média dos últimos **28 dias**. Um conserto publicado hoje derruba o número devagar.
- **Os dados faltam.** Com pouca gente usando, o painel não mostra nada, para não identificar ninguém. Também só entram instalações feitas **pelo Google Play**.
- **Há como ser avisado.** Ligue os avisos por e-mail. Um problema novo aparece como *emerging issue* depois de 7 dias, o que deixa 21 para resolver.

Publique em **etapas**: 5% das pessoas, depois 20%, depois todas. Se a falha aparecer nos 5%, pare ali.

## Ver sem abrir o painel

A **Play Developer Reporting API** entrega os mesmos números a um programa, e o Android Studio os mostra em **App Quality Insights**, ao lado da linha culpada. Para medir a fluidez dentro do aplicativo, na sua própria conta, há a biblioteca [JankStats](/conceitos/os-16-milissegundos-de-cada-quadro-em-kotlin).

> [!nao] Passar não é estar bom
>
> O limite marca o **ruim**. Entre ele e um aplicativo agradável há muito espaço. Uma abertura a frio só preocupa o painel a partir de **5 segundos**, dez vezes a meta. Para o que você quer de verdade, faça um [orçamento](/conceitos/orcamento-de-performance-no-android).

> [!atencao] Engolir a exceção para baixar o número
>
> Um `catch` que esconde tudo tira a falha do gráfico e deixa a pessoa numa tela que não faz nada. Ela não vira estatística. Vira uma nota 1 na loja. Trate o [erro de ponta a ponta](/conceitos/erros-de-ponta-a-ponta-em-kotlin), ou deixe quebrar e conserte.
