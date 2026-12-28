> [!definicao]
>
> Um **relatório de falha** (*crash report*) é o que o iPhone escreve quando o aplicativo **fecha sozinho**: o motivo, o aparelho, a versão e a **pilha**, a lista das funções que estavam abertas naquele instante. Com a permissão da pessoa, ele chega até você pelo Xcode.

> [!analogia] O detetive e as pegadas
>
> O detetive chega depois. Ninguém viu nada, mas há **pegadas**: de onde vieram, onde pararam, qual foi a última. Só que elas estão marcadas em coordenadas, “passo 6623 a partir da porta”. Com a **planta da casa** certa, viram “cozinha, ao lado da pia”. Com a planta da casa vizinha, viram bobagem. A pilha são as pegadas. O dSYM é a planta.

```animacao
pegadas-e-planta-sw
```

## De onde ele vem

| Caminho | Quem aparece | O que é preciso |
| --- | --- | --- |
| **Xcode > Organizer > Crashes** | Loja e TestFlight | Que a pessoa aceite dividir dados com desenvolvedores |
| **TestFlight** | Quem testa, com comentário | Nada: já vem ligado |
| [MetricKit](/conceitos/metrickit-e-xcode-organizer) | Quem usa a sua versão | Código seu, que manda para o seu servidor |
| O aparelho | O seu iPhone de teste, ou alguém que lhe envie o arquivo `.ips` | O aplicativo Device Hub no Mac, ou Ajustes > Privacidade e Segurança > Análise e Melhorias |
| Serviço de terceiros | Quem usa a sua versão | Uma biblioteca, e uma linha na ficha de [privacidade](/conceitos/manifesto-de-privacidade-em-swift) |

O Organizer é de graça e não pede código. Ele junta as falhas iguais e diz quantas pessoas cada uma atingiu.

## Endereços

Para diminuir o aplicativo, a versão da loja vai **sem os nomes** das funções. Este programa tem um defeito conhecido, a posição que não existe:

```text main.swift
struct Planta { var nome: String; var regas: [Int] }

@inline(never) func ultimaRega(_ planta: Planta) -> Int {
    planta.regas[planta.regas.count - 1]
}

@inline(never) func mostrarHorta(_ plantas: [Planta]) {
    for planta in plantas {
        print(planta.nome, "dia", ultimaRega(planta))
    }
}

mostrarHorta([Planta(nome: "Hortelã", regas: [3, 7]), Planta(nome: "Alecrim", regas: [])])
```

Montamos no Linux, retiramos os símbolos do arquivo e o deixamos cair. O formato do iPhone é outro; a ideia é a mesma. As linhas que são **nossas**:

```text A pilha, sem símbolos
3  horta   início + 6623
4  horta   início + 5835
5  horta   início + 8014
```

Nada disso ajuda. Agora, com a cópia que tinha os símbolos, guardada **antes** de retirá-los:

```text A mesma pilha, traduzida
3  ultimaRega(_:)     main.swift:4
4  mostrarHorta(_:)   main.swift:9
5  main               main.swift:13
```

Leia de cima para baixo: caiu em `ultimaRega`, linha 4, chamada por `mostrarHorta`, linha 9. O Alecrim nunca foi regado, e `count - 1` dá −1. Em um minuto, o conserto está claro: `planta.regas.last`, que devolve um [optional](/conceitos/o-que-e-um-optional-em-swift).

Essa tradução se chama **simbolizar**.

## O dSYM

Nos aplicativos da Apple, a cópia com os símbolos é o arquivo **dSYM**. O Xcode o cria a cada *Archive*, e cada um traz um código que casa com **um único** build. Se você montar de novo o mesmo programa com outro Xcode ou outro ajuste, o código muda, e a planta não serve mais.

- No envio, deixe marcada a opção de mandar os símbolos. O Organizer passa a mostrar os nomes sozinho.
- **Guarde o arquivo `.xcarchive`** de toda versão publicada. É ali que o dSYM mora.
- Se usa um serviço de terceiros, mande o dSYM a ele no mesmo [passo do servidor](/conceitos/ci-cd-com-xcode-cloud).

Recebeu um `.ips` por mensagem? Abra-o no Xcode e escolha o projeto. No terminal:

```bash
xcrun crashlog MinhaHorta.ips
```

## O tipo da falha

| No relatório | Quer dizer | Costuma ser |
| --- | --- | --- |
| `EXC_BREAKPOINT (SIGTRAP)` | O Swift parou de propósito | [`!`](/conceitos/o-perigo-da-exclamacao-em-swift) em valor ausente, posição que não existe, `fatalError` |
| `EXC_BAD_ACCESS` | Mexeu em memória que não é sua | Código C, ponteiro, corrida entre threads |
| `EXC_CRASH (SIGABRT)` | Um erro do Objective-C não foi tratado | Lista atualizada com contagem errada |
| `EXC_CRASH (SIGKILL)` e `0x8badf00d` | O sistema encerrou: a tela não respondeu | [Trabalho pesado na thread principal](/conceitos/trabalho-pesado-fora-da-thread-principal-em-swift) |
| `Termination Reason` com privacidade | Pediu acesso sem explicar | [Texto da permissão](/conceitos/permissoes-e-privacidade-em-swift) faltando |

O código `0x8badf00d` se lê *ate bad food*, “comeu comida estragada”. É o **cão de guarda** do sistema.

Falta uma: quando o aparelho fica sem **memória**, o sistema encerra o aplicativo, e isso **não** gera um relatório de falha comum. Procure em *Terminations*, no Organizer.

## Ler em quatro perguntas

1. **Qual thread caiu?** Está marcada como `Crashed`.
2. **Qual é a primeira linha com o nome do seu aplicativo?** As de cima são do sistema, e quase nunca a culpa é delas.
3. **O que as pessoas têm em comum?** Só iPad? Só uma versão do iOS? Só quem veio da versão 1?
4. **Desde qual build?** Compare a lista de mudanças daquele dia.

## Juntar as iguais

Mil relatórios não são mil defeitos. O que identifica um defeito é **a pilha do seu código**, sem os endereços e sem o aparelho. É assim que os serviços agrupam:

```swift main.swift
struct Quadro { var modulo: String; var funcao: String }
struct Relato { var pessoa: Int; var tipo: String; var build: Int; var pilha: [Quadro] }

func assinatura(_ r: Relato, do modulo: String = "MinhaHorta") -> String {
    let meus = r.pilha.filter { $0.modulo == modulo }.prefix(2).map(\.funcao)
    return ([r.tipo] + meus).joined(separator: " < ")
}
func caso(_ pessoa: Int, _ tipo: String, _ build: Int, _ funcoes: String...) -> Relato {
    Relato(pessoa: pessoa, tipo: tipo, build: build, pilha: [Quadro(modulo: "libswiftCore", funcao: "erro interno")]
        + funcoes.map { Quadro(modulo: "MinhaHorta", funcao: $0) })
}

let relatos = [
    caso(1, "SIGTRAP", 57, "ultimaRega", "mostrarHorta"), caso(2, "SIGTRAP", 58, "ultimaRega", "mostrarHorta"),
    caso(3, "SIGKILL", 58, "lerFotos", "abrirAlbum"), caso(3, "SIGKILL", 58, "lerFotos", "abrirAlbum"),
    caso(3, "SIGKILL", 58, "lerFotos", "abrirAlbum"), caso(3, "SIGKILL", 58, "lerFotos", "abrirAlbum"),
    caso(4, "SIGTRAP", 57, "ultimaRega", "resumoDoMes"), caso(5, "SIGTRAP", 58, "ultimaRega", "mostrarHorta"),
]
let grupos = Dictionary(grouping: relatos) { assinatura($0) }.map { nome, casos in
    (nome: nome, pessoas: Set(casos.map(\.pessoa)).count, quedas: casos.count, desde: casos.map(\.build).min()!)
}
for g in grupos.sorted(by: { ($0.pessoas, $0.quedas) > ($1.pessoas, $1.quedas) }) {
    print("pessoas: \(g.pessoas), quedas: \(g.quedas), desde o build \(g.desde): \(g.nome)")
}
```

```text
pessoas: 3, quedas: 3, desde o build 57: SIGTRAP < ultimaRega < mostrarHorta
pessoas: 1, quedas: 4, desde o build 58: SIGKILL < lerFotos < abrirAlbum
pessoas: 1, quedas: 1, desde o build 57: SIGTRAP < ultimaRega < resumoDoMes
```

O grupo com mais **quedas** é o do álbum, e é **uma pessoa** tentando quatro vezes. O da última rega atingiu três. Ordene por pessoas.

## As migalhas

A pilha diz onde caiu, e não **como se chegou lá**. Registre os passos com o [`Logger`](/conceitos/registro-de-logs-com-oslog-em-swift): “abriu o álbum”, “apagou planta”, “voltou do segundo plano”. São as migalhas (*breadcrumbs*). Nunca o conteúdo: nome da planta pode; e-mail, texto e localização, não.

## O que não é queda

Um erro tratado, uma lista que não carrega, um botão que não responde. Nada disso aparece aqui, e a pessoa desinstala do mesmo jeito. Conte também os **erros tratados** que chegam à tela, e os travamentos do [Organizer](/conceitos/metrickit-e-xcode-organizer).

> [!sim] Transforme em teste
>
> Achou a causa? Escreva antes o [teste](/conceitos/swift-testing) que cai: uma planta sem regas. Depois conserte.

> [!sim] Olhe todo dia por uma semana
>
> Durante a [liberação em fases](/conceitos/liberacao-em-fases-em-swift), cinco minutos por dia. É a hora em que o relatório ainda evita alguma coisa.

> [!nao] Não tape com `try?`
>
> Trocar a queda por um silêncio só muda o sintoma: a rega não é guardada e ninguém fica sabendo. Se não dá para continuar, avise a pessoa.

> [!atencao] Zero falhas pode ser falta de relato
>
> Só chega o que as pessoas autorizaram. Se o número despencou de um dia para o outro, desconfie do envio antes de comemorar.
