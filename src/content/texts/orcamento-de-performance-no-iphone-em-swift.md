> [!definicao]
>
> Um **orçamento de performance** é uma lista curta de **limites** que o aplicativo se compromete a respeitar: abre em até tanto, ocupa até tanto. Como o do dinheiro, ele não serve para saber quanto se gastou. Serve para **decidir** antes de gastar.

> [!analogia] A mesada dividida em envelopes
>
> No começo do mês, a família divide o dinheiro em **envelopes**: mercado, transporte, lazer. No dia 20, alguém quer ir ao cinema, e o envelope do lazer está vazio. Dá para ir? Dá, **tirando de outro**, com todos sabendo. Sem envelope, cada um gasta um pouquinho, ninguém fez nada de errado, e o mês acaba no dia 22.

```animacao
mesada-em-envelopes-sw
```

## Como um aplicativo fica lento

Quase nunca é de uma vez. É uma biblioteca aqui (+40 ms na abertura), uma foto maior ali (+3 MB), uma conta no `body` acolá. Cada mudança, sozinha, parece aceitável. Vinte delas depois, o aplicativo é lento, e não há **uma** culpada para desfazer. O orçamento faz a conversa acontecer na primeira.

## Os envelopes da Minha Horta

| O que | Limite | De onde veio | Onde se mede |
| --- | --- | --- | --- |
| Resposta a um toque | 100 ms | A Apple diz que, a partir daí, se nota | Instruments, trilha *Hangs* |
| Trabalho por quadro na rolagem | 5 ms | Sugestão da Apple para telas de 120 | Teste de engasgos |
| Engasgos ao rolar o diário | 10 ms por segundo | Faixa “boa” do Organizer | Teste e Organizer |
| Abertura fria, iPhone mais antigo | 1.200 ms | Medida de hoje, menos 10% | Teste de abertura |
| Memória com 30 fotos na grade | 150 MB | Medida de hoje, com folga | Teste de memória |
| Download | 40 MB | Decisão nossa | Relatório de tamanho |

Os três primeiros vêm de como as pessoas percebem o tempo, e valem para qualquer aplicativo. Os três últimos são **exemplos**: os seus saem das suas medidas.

Repare no que a tabela tem, e uma meta solta não teria: **onde** se mede, em **que aparelho**, com **quantos** dados.

## Escolher o número

**Do zero ao limite**

```fluxo
Meça hoje, no aparelho mais antigo que você aceita
Veja se a pessoa já reclama disso
Se está bom, o limite é o de hoje, com uma folga pequena
Se está ruim, o limite é o de hoje, e baixa um pouco a cada versão
Escreva no repositório, ao lado do código
```

Um limite impossível é ignorado na primeira semana. Um limite igual ao que você já tem parece pouco ambicioso, e é o que mais funciona: ele **impede de piorar**.

## A máquina que confere

O orçamento mora num arquivo do repositório, e um programa pequeno compara. As medidas saem dos seus [testes de performance](/conceitos/testes-de-performance-com-xctest-em-swift) e do relatório de tamanho:

```json orcamento.json
[
  { "medida": "abertura-fria-ms", "limite": 1200, "folga": 0.05, "dono": "Ana" },
  { "medida": "engasgos-diario-ms-por-s", "limite": 10, "folga": 0, "dono": "Ana" },
  { "medida": "memoria-grade-mb", "limite": 150, "folga": 0.05, "dono": "Rui" },
  { "medida": "download-mb", "limite": 40, "folga": 0, "dono": "Rui" }
]
```

```swift Conferir.swift
import Foundation

struct Envelope: Codable { let medida: String; let limite: Double; let folga: Double; let dono: String }

enum Veredito: Equatable {
    case cabe(sobra: Int), noLimite, estourou(por: Int), semMedida

    var bloqueia: Bool {
        switch self {
        case .estourou, .semMedida: true
        case .cabe, .noLimite: false
        }
    }
}

func conferir(_ envelope: Envelope, _ medidas: [String: Double]) -> Veredito {
    guard let valor = medidas[envelope.medida] else { return .semMedida }
    let uso = valor / envelope.limite
    if uso <= 1 { return .cabe(sobra: Int(((1 - uso) * 100).rounded())) }
    if uso <= 1 + envelope.folga { return .noLimite }
    return .estourou(por: Int(((uso - 1) * 100).rounded()))
}
```

```swift main.swift
let orcamento = try JSONDecoder().decode([Envelope].self, from: Data(#"""
[{"medida":"abertura-fria-ms","limite":1200,"folga":0.05,"dono":"Ana"},
 {"medida":"engasgos-diario-ms-por-s","limite":10,"folga":0,"dono":"Ana"},
 {"medida":"memoria-grade-mb","limite":150,"folga":0.05,"dono":"Rui"},
 {"medida":"download-mb","limite":40,"folga":0,"dono":"Rui"}]
"""#.utf8))

let medidas = ["abertura-fria-ms": 1235.0, "engasgos-diario-ms-por-s": 6, "download-mb": 43]

var bloqueados = 0
for envelope in orcamento {
    let veredito = conferir(envelope, medidas)
    if veredito.bloqueia { bloqueados += 1 }
    let texto = switch veredito {
    case .cabe(let sobra): "cabe, sobram \(sobra)%"
    case .noLimite: "passou um pouco, dentro da folga"
    case .estourou(let por): "ESTOUROU em \(por)%, fale com \(envelope.dono)"
    case .semMedida: "SEM MEDIDA, fale com \(envelope.dono)"
    }
    print("\(envelope.medida): \(texto)")
}
print(bloqueados == 0 ? "pode publicar" : "\(bloqueados) bloqueiam a publicação")
```

```text
abertura-fria-ms: passou um pouco, dentro da folga
engasgos-diario-ms-por-s: cabe, sobram 40%
memoria-grade-mb: SEM MEDIDA, fale com Rui
download-mb: ESTOUROU em 7%, fale com Rui
2 bloqueiam a publicação
```

As medidas do exemplo são inventadas. Repare na terceira linha: **não ter** a medida também bloqueia. Senão, basta o teste quebrar em silêncio para o orçamento estar sempre em dia.

Na [integração contínua](/conceitos/ci-cd-com-xcode-cloud), o programa termina com `exit(1)` quando algo bloqueia, e a mudança não entra.

## Estourou. E agora?

Três saídas honestas, nesta ordem:

1. **Consertar** o que a mudança acrescentou.
2. **Tirar de outro lugar**: entrou uma biblioteca, sai outra; carrega depois da primeira tela.
3. **Aumentar o limite**, com uma linha no histórico dizendo quem decidiu e por quê.

A terceira existe, e não é derrota. Um recurso pode valer 200 ms. O que o orçamento proíbe é gastar os 200 ms **sem que ninguém tenha decidido**.

## O campo manda mais

O laboratório pega a piora cedo, num aparelho só. Quem dá a palavra final são os números das pessoas, no [Xcode Organizer](/conceitos/metrickit-e-xcode-organizer). A cada versão, compare os dois. Se o laboratório diz 1,1 s e o campo diz 2,8, o seu ensaio está fácil demais: faltam dados, falta um disco cheio, falta um aparelho mais velho.

> [!sim] Comece com três envelopes
>
> Abertura, rolagem da tela principal e tamanho do download. Quando esses três estiverem respeitados há alguns meses, pense no quarto.

> [!nao] Não copie a tabela de ninguém
>
> Um editor de vídeo e um diário de plantas têm vidas diferentes. O limite de outro aplicativo não diz nada sobre o seu.

> [!atencao] Dê um dono, e não um culpado
>
> O nome ao lado do limite é de quem **ajuda** a resolver quando estoura, e não de quem errou. Envelope sem nome vira enfeite.
