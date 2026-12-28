> [!definicao]
>
> Um **plano de teste** (*test plan*) é um arquivo `.xctestplan` do projeto que diz **quais testes** rodar e **em que condições**: idioma, região, ordem, vigias de memória. A **cobertura** (*code coverage*) é a medida de quais linhas do aplicativo foram executadas pelos testes.

> [!analogia] O mapa do varredor
>
> O varredor sai com um mapa do bairro e pinta cada rua por onde passou. No fim do dia, o mapa mostra na hora **a rua em branco**: ali, com certeza, ninguém varreu. Mas a rua pintada só diz que ele **passou** por ela. Pode ter passado com a vassoura no ombro. A cobertura é o mapa pintado.

```animacao
mapa-do-varredor-sw
```

## Um plano para cada hora

Rodar tudo a cada mudança cansa, e quem cansa para de rodar. Separe:

| Plano | O que entra | Quando roda |
| --- | --- | --- |
| **Rápido** | Unidade e integração, sem os lentos | A cada mudança, no seu computador |
| **Completo** | Tudo, com testes de tela e de imagem | Em cada pedido de revisão |
| **Vigias** | Unidade, com os detectores de memória e de concorrência | Toda noite |

No Xcode: *Product > Test Plan > New Test Plan*. O arquivo vai para o Git, e todos passam a rodar a mesma coisa.

Quem separa os testes são as **tags** do [Swift Testing](/conceitos/swift-testing). O plano tem dois campos, um para incluir e outro para excluir:

```swift Tags.swift
import Testing

extension Tag {
    @Tag static var lento: Self
    @Tag static var dinheiro: Self
}

@Test("importa um caderno de cinco anos", .tags(.lento)) func importa() {
    let dias = Array(1...(5 * 365))
    #expect(dias.count == 1_825)
}
@Test("assinatura vencida não libera fotos extras", .tags(.dinheiro)) func vencida() {
    let diasRestantes = -1
    #expect(diasRestantes < 0)
}
```

```text
✔ Test "assinatura vencida não libera fotos extras" passed after 0.001 seconds.
✔ Test "importa um caderno de cinco anos" passed after 0.001 seconds.
✔ Test run with 2 tests in 0 suites passed after 0.001 seconds.
```

No plano **Rápido**, escreva `lento` em *Exclude Tags*. O teste continua no projeto e só entra no **Completo**.

## Configurações: a mesma bateria, outro mundo

Um plano pode ter várias **configurações**. O Xcode roda os testes **uma vez para cada**. É assim que se descobre o que só quebra em outro lugar:

| Ajuste | O que revela |
| --- | --- |
| *Application Language* e *Region* | Vírgula e ponto trocados, texto que estoura em alemão |
| *Execution Order: Random* | Teste que só passa porque outro rodou antes |
| *Thread Sanitizer* | Duas threads no mesmo dado |
| *Address Sanitizer* | Memória usada depois de solta, em código C ou com ponteiros |
| *Main Thread Checker* | Tela alterada fora da thread principal |
| *Test Timeouts* | Teste que nunca termina |
| *Test Repetition Mode* | Teste que falha “às vezes”: repita até falhar |

O primeiro item não é raro. A mesma conta, em duas regiões:

```swift main.swift
import Foundation

let litros = 1234.5
for regiao in ["pt_BR", "en_US", "de_CH"] {
    let texto = litros.formatted(.number.locale(Locale(identifier: regiao)))
    print(regiao, texto, texto == "1.234,5" ? "passa" : "reprova")
}
```

```text
pt_BR 1.234,5 passa
en_US 1,234.5 reprova
de_CH 1’234.5 reprova
```

Um teste que compara com `"1.234,5"` passa no seu computador e reprova no servidor, que está em inglês. Ou você fixa a região no plano, ou, melhor, passa o `locale` na chamada.

## No terminal

O servidor não clica em menu. Ele usa o `xcodebuild`:

```bash
xcodebuild -scheme MinhaHorta -showTestPlans

xcodebuild test -scheme MinhaHorta \
  -testPlan Rapido \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  -enableCodeCoverage YES \
  -resultBundlePath Resultado.xcresult

xcrun xccov view --report Resultado.xcresult
```

O `Resultado.xcresult` guarda tudo: falhas, imagens, vídeos, cobertura. Abra no Xcode com dois cliques. O nome do simulador muda com o tempo: `xcodebuild -scheme MinhaHorta -showdestinations` lista os que você tem.

## O que a cobertura mostra

A regra de sempre, agora com a chuva:

```text Conselho.swift
func conselho(diasSemRega: Int, intervalo: Int, choveu: Bool) -> String {
    if choveu {
        return "a chuva regou"
    }
    if diasSemRega > intervalo {
        return "regar hoje"
    }
    return "pode esperar"
}
```

Dois testes passam: um com dez dias sem água, outro com a planta regada hoje. Aqui, a cobertura foi medida com as ferramentas do Swift no Linux. O número entre as barras é **quantas vezes** a linha rodou:

```text Cobertura com dois testes: 8 de 9 linhas, 88,89%
    1|      2|func conselho(diasSemRega: Int, intervalo: Int, choveu: Bool) -> String {
    2|      2|    if choveu {
    3|      0|        return "a chuva regou"
    4|      2|    }
    5|      2|    if diasSemRega > intervalo {
    6|      1|        return "regar hoje"
    7|      1|    }
    8|      1|    return "pode esperar"
    9|      2|}
```

O zero da linha 3 é a rua em branco. Ninguém testou a chuva. Um terceiro teste, com `choveu: true`, resolve:

```text Cobertura com três testes: 9 de 9 linhas, 100%
    1|      3|func conselho(diasSemRega: Int, intervalo: Int, choveu: Bool) -> String {
    2|      3|    if choveu {
    3|      1|        return "a chuva regou"
    4|      2|    }
    5|      2|    if diasSemRega > intervalo {
    6|      1|        return "regar hoje"
    7|      1|    }
    8|      1|    return "pode esperar"
    9|      3|}
```

**Cem por cento.** E a regra continua errada: a linha 5 devia ter `>=`, porque no dia combinado a planta já tem sede. Nenhum teste usou o dia combinado. A linha foi varrida com a vassoura no ombro.

## Como ler o número

- **Zero é informação.** A linha nunca executada não foi testada, com certeza.
- **Um não é.** A linha executada pode ter sido só atravessada, sem conferência.
- Olhe a cobertura **por arquivo**. Na regra que cobra dinheiro, 60% é pouco; numa tela, é normal.
- Mais útil que o total é a cobertura **do que mudou** neste pedido de revisão.

No Xcode, ligue em *Code Coverage*, nas configurações do plano, e escolha **só os alvos seus**: sem isso, as bibliotecas entram na média. O resultado aparece no painel *Coverage* do relatório, e o editor pinta de vermelho as linhas esquecidas.

> [!sim] Procure o teste que depende da ordem
>
> O Swift Testing já roda em paralelo. Para os de XCTest, ligue a ordem aleatória no plano. O que reprovar já estava errado antes.

> [!sim] Quebre de propósito
>
> Troque um `>` por `>=` e rode. Se nada reprova, falta um caso naquela linha, não importa a cobertura. Essa ideia, feita por uma ferramenta, se chama **teste de mutação**.

> [!nao] Não faça do número uma meta
>
> “Mínimo de 80%” produz testes que chamam a função e não conferem nada. O número sobe, e a confiança não.

> [!atencao] Repetir até passar esconde defeito
>
> O modo que repete **até passar** é bom para **medir** a instabilidade. Deixado ligado para sempre, transforma um defeito que aparece de vez em quando em defeito que ninguém vê.
