> [!definicao]
>
> Uma lista longa fica fluida quando três coisas acontecem: ela **só monta o que vai aparecer**, reconhece cada linha por um **id que não muda** e recebe os dados **já prontos**. `List` e `LazyVStack` cuidam da primeira. As outras duas são com você.

> [!analogia] O trenzinho com poucos trilhos
>
> A criança tem um trem e **doze** pedaços de trilho. Mesmo assim ele atravessa a casa. Ela tira o pedaço que ficou para trás e encaixa na frente, sempre a tempo. Ninguém precisa de trilho para a casa toda, montado de uma vez. Só há dois jeitos de estragar: encaixar **devagar**, e o trem para; ou perder a conta de qual pedaço é qual, e **desmontar tudo** para recomeçar.

```animacao
trenzinho-poucos-trilhos-sw
```

## Quem monta o quê

O diário da Minha Horta tem 5 mil regas.

| | `VStack` em `ScrollView` | `LazyVStack` em `ScrollView` | `List` |
| --- | --- | --- | --- |
| Linhas montadas ao abrir | 5 mil | As que cabem na tela, e um pouco mais | As que cabem na tela, e um pouco mais |
| O que já passou | Continua | Pode continuar | É reaproveitado |
| Aparência | Livre | Livre | A do sistema, com ajustes |
| Deslizar para apagar, seções, seleção | Você faz | Você faz | Pronto |
| Bom para | Até algumas dezenas | Cartões e desenhos próprios | Muitas linhas parecidas |

Comece por `List`. Vá para `LazyVStack` quando o desenho pedir. E a Apple sugere o contrário do exagero: com poucas linhas, a pilha comum é melhor, porque conhece o tamanho de todas e posiciona com precisão.

A preguiça custa um detalhe: a lista **estima** a altura do que ainda não montou. Por isso a barra de rolagem às vezes pula. Linhas de altura parecida diminuem o pulo.

## O id que muda a cada desenho

Este defeito passa em qualquer revisão distraída:

```swift Errado.swift
struct RegaNaTela: Identifiable {
    var id: UUID { UUID() }      // um id novo a cada leitura
    let texto: String
}
```

A cada atualização, a lista compara os ids de antes com os de agora. Se nenhum bate, **todas** as linhas saíram e outras entraram. O estado delas se perde, a animação fica estranha e tudo é montado outra vez. A comparação, com a ferramenta de diferença do próprio Swift:

```swift main.swift
import Foundation

struct Linha { let id: UUID; let texto: String }

func mudancas(de antes: [Linha], para depois: [Linha]) -> Int {
    depois.map(\.id).difference(from: antes.map(\.id)).count
}

let textos = (1...400).map { "rega \($0)" }

// O id nasce a cada montagem
let a = textos.map { Linha(id: UUID(), texto: $0) }
let b = (textos + ["rega 401"]).map { Linha(id: UUID(), texto: $0) }
print("id novo a cada vez:", mudancas(de: a, para: b), "mudanças")

// O id nasce uma vez, com a rega
let c = a + [Linha(id: UUID(), texto: "rega 401")]
print("id guardado:       ", mudancas(de: a, para: c), "mudança")
```

```text
id novo a cada vez: 801 mudanças
id guardado:        1 mudança
```

Uma rega nova virou 801 mudanças: 400 linhas saíram, e 401 entraram. O id precisa **nascer com o dado** e ser guardado com ele. O número da posição também não serve: apague a primeira linha, e todas trocam de id.

## Chegar pronto

A tela mostra as regas da mais nova para a mais velha, separadas por mês. A versão curta faz isso dentro do `body`:

```swift Curta.swift
var body: some View {
    List {
        ForEach(Dictionary(grouping: regas.sorted { $0.quando > $1.quando }, by: \.mes).sorted { $0.key > $1.key }, id: \.key) { mes, regas in
            Section(mes.formatted()) { ForEach(regas) { LinhaDaRega(rega: $0) } }
        }
    }
}
```

Toda vez que qualquer coisa mudar, até o texto da busca, a conta inteira se repete. Guarde o resultado e, quando chega **uma** rega, mexa só no lugar dela:

```swift Diario.swift
struct Rega: Identifiable, Sendable { let id: Int; let mes: Int; let segundo: Int }
struct Mes: Identifiable, Sendable { let id: Int; var regas: [Rega] }

func agrupar(_ regas: [Rega]) -> [Mes] {
    Dictionary(grouping: regas.sorted { $0.segundo > $1.segundo }, by: \.mes)
        .map { Mes(id: $0.key, regas: $0.value) }
        .sorted { $0.id > $1.id }
}

struct Diario {
    private(set) var meses: [Mes]
    init(_ regas: [Rega]) { meses = agrupar(regas) }

    mutating func incluir(_ rega: Rega) {
        guard let posicao = meses.firstIndex(where: { $0.id <= rega.mes }) else {
            meses.append(Mes(id: rega.mes, regas: [rega])); return
        }
        guard meses[posicao].id == rega.mes else {
            meses.insert(Mes(id: rega.mes, regas: [rega]), at: posicao); return
        }
        let lugar = meses[posicao].regas.firstIndex { $0.segundo <= rega.segundo }
        meses[posicao].regas.insert(rega, at: lugar ?? meses[posicao].regas.endIndex)
    }
}
```

```swift main.swift
import Foundation

let regas = (0..<5_000).map { numero in
    let segundo = numero * 7919 % 5_000 * 6_000            // fora de ordem, como vêm do banco
    return Rega(id: numero, mes: segundo / 2_592_000, segundo: segundo)
}
var diario = Diario(regas)
let relogio = ContinuousClock()

func mediana(_ trabalho: () -> Void) -> String {
    let tempos = (0..<51).map { _ in relogio.measure(trabalho) }.sorted()
    return (tempos[25] / .microseconds(1)).formatted(.number.precision(.fractionLength(1)).grouping(.never)) + " µs"
}

var contagem = 0
print("agrupar tudo no body:", mediana { contagem = agrupar(regas).count })
var id = 5_000
print("incluir uma rega:    ", mediana { diario.incluir(Rega(id: id, mes: 11, segundo: 30_000_000 + id)); id += 1 })
print(contagem, "meses; diário com", diario.meses.map(\.regas.count).reduce(0, +), "regas")
```

```text
agrupar tudo no body: 133.0 µs
incluir uma rega:     0.1 µs
12 meses; diário com 5051 regas
```

Medido no Linux (x86_64), com otimização. No telefone os números serão outros, e a conclusão é a mesma: a primeira linha entra na conta de **cada** atualização da tela, e a segunda acontece uma vez por rega.

## Buscar aos poucos

Se o histórico está no servidor, não traga 5 mil. Traga 50 e peça mais quando a pessoa se aproxima do fim. Dois cuidados: pedir **antes** da última linha, e não pedir **duas vezes** a mesma página.

```swift Paginador.swift
import Observation

@MainActor @Observable
final class Paginador<Item: Identifiable & Sendable> {
    private(set) var itens: [Item] = []
    private(set) var acabou = false
    @ObservationIgnored private var buscando = false
    @ObservationIgnored private let buscar: @Sendable (_ aPartirDe: Int) async throws -> [Item]

    init(buscar: @escaping @Sendable (Int) async throws -> [Item]) { self.buscar = buscar }

    /// A tela chama quando uma linha aparece.
    func apareceu(_ item: Item) async {
        guard let posicao = itens.lastIndex(where: { $0.id == item.id }), posicao >= itens.count - 10 else { return }
        await carregarMais()
    }

    func carregarMais() async {
        guard !buscando, !acabou else { return }
        buscando = true
        defer { buscando = false }
        guard let novos = try? await buscar(itens.count) else { return }   // na falha, a próxima linha tenta de novo
        acabou = novos.isEmpty
        itens += novos
    }
}
```

```swift main.swift
struct Rega: Identifiable, Sendable { let id: Int }
actor Servidor {
    private(set) var pedidos: [Int] = []
    func pagina(_ inicio: Int) async -> [Rega] {
        pedidos.append(inicio)
        try? await Task.sleep(for: .milliseconds(20))
        return (inicio..<min(inicio + 50, 120)).map(Rega.init)
    }
}

let servidor = Servidor()
let diario = Paginador { await servidor.pagina($0) }
await diario.carregarMais()
await diario.apareceu(diario.itens[5])                     // longe do fim: não pede
print("depois da linha 5:", diario.itens.count)

await withTaskGroup(of: Void.self) { grupo in              // cinco linhas aparecem juntas
    for linha in 41...45 { grupo.addTask { await diario.apareceu(Rega(id: linha)) } }
}
print("depois das linhas 41 a 45:", diario.itens.count)
while !diario.acabou { await diario.apareceu(diario.itens.last!) }
print("fim:", diario.itens.count, "| pedidos a partir de", await servidor.pedidos)
```

```text
depois da linha 5: 50
depois das linhas 41 a 45: 100
fim: 120 | pedidos a partir de [0, 50, 100, 120]
```

Na tela, é uma linha: `.task { await diario.apareceu(rega) }` em cada linha da lista.

## Linhas leves

- **Uma linha por item.** Um `if` direto dentro do `ForEach`, que às vezes não mostra nada, obriga a `List` a visitar todos os itens para saber quantas linhas existem. Filtre a coleção antes.
- **Foto do tamanho da linha.** É o motivo mais comum de rolagem ruim. Veja [imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-em-swift).
- **Sombra e desfoque** em cada linha pesam no [servidor de desenho](/conceitos/os-8-milissegundos-de-cada-quadro-em-swift), que não aparece no seu código.

> [!nao] LazyVStack dentro de LazyVStack
>
> A pilha de fora só sabe a altura da de dentro se a montar inteira, e a preguiça acaba. Use uma pilha só, com `Section` para separar os grupos.

> [!atencao] Teste com o diário de dois anos
>
> Com 30 regas, tudo é fluido, até o `VStack`. Tenha um comando de testes que cria 5 mil. O defeito aparece no primeiro arrastar de dedo.
