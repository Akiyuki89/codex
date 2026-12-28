> [!definicao]
>
> **Despacho** é decidir **qual função** uma chamada vai executar. No **estático**, o compilador decide antes de o programa rodar. No **dinâmico**, a decisão fica para a hora: o programa olha numa **tabela** qual é a função daquele tipo e então pula para ela.

> [!analogia] Ramal direto ou telefonista
>
> Na empresa, quem sabe o **ramal** disca e fala. Quem não sabe liga para a **telefonista**: “quero o responsável pela jardinagem”. Ela procura na lista e transfere. A telefonista é rápida, e a vantagem é grande: se a pessoa do cargo mudar, ninguém precisa saber. Mas, se você liga dez milhões de vezes, começa a querer o ramal anotado. E quem sabe a resposta de cor nem telefona.

```animacao
ramal-ou-telefonista-sw
```

## Os três caminhos

```swift Regras.swift
protocol Regra { func proxima(_ dias: Int) -> Int }

struct ACada: Regra {                       // struct: ninguém herda dela
    let passo: Int
    func proxima(_ dias: Int) -> Int { dias &+ passo }
}

struct NoVerao: Regra {
    let passo: Int
    func proxima(_ dias: Int) -> Int { dias &+ passo / 2 }
}

class Lembrete {                            // classe: alguém pode herdar e trocar
    let passo: Int
    init(_ passo: Int) { self.passo = passo }
    func proxima(_ dias: Int) -> Int { dias &+ passo }
}

class LembreteDobrado: Lembrete {
    override func proxima(_ dias: Int) -> Int { dias &+ passo &* 2 }
}
```

| Você escreve | Quem decide | Nome técnico |
| --- | --- | --- |
| `ACada(passo: 3).proxima(1)` | O compilador | Estático |
| `func f(_ regra: some Regra)` | O compilador, se puder ver as duas pontas | Estático, depois de **especializar** |
| `func f(_ lembrete: Lembrete)` | A tabela da classe, porque pode haver filha | Dinâmico, por *vtable* |
| `func f(_ regra: any Regra)` | A tabela do protocolo, dentro da caixa | Dinâmico, por *witness table* |

**Especializar** é fazer uma versão da função genérica para cada tipo usado: uma para `ACada`, outra para `NoVerao`. Em cada uma, a chamada fica direta.

## Ver a decisão do compilador

O Swift mostra a forma intermediária do seu código, chamada **SIL**. Não é preciso ler tudo. Basta procurar três palavras:

```bash
swiftc -emit-silgen Regras.swift | grep -E 'function_ref|class_method|witness_method'
```

| No SIL | Quer dizer |
| --- | --- |
| `function_ref` | Ramal direto: o endereço já está escrito |
| `class_method` | Pergunte à tabela da classe |
| `witness_method` | Pergunte à tabela do protocolo |

Uma função que recebe `some Regra` também sai com `witness_method`. É a versão genérica, que serve para qualquer tipo. A especialização vem depois, com a otimização ligada.

## Quanto custa

Cem mil chamadas por volta. Cada função só soma, o que é o **pior caso** para quem despacha: o trabalho útil é quase nada, e a diferença aparece inteira.

```swift Medir.swift
import Foundation

func nanos(_ nome: String, por quantas: Int, _ trabalho: () -> Int) {
    var resultado = 0
    let tempos = (0..<31).map { _ in ContinuousClock().measure { resultado &+= trabalho() } }.sorted()
    precondition(resultado != 0)
    print(nome, (tempos[15] / .nanoseconds(quantas)).formatted(.number.precision(.fractionLength(2))), "ns por chamada")
}

func rodarGenerico(_ regras: [some Regra]) -> Int { var dia = 1; for regra in regras { dia = regra.proxima(dia) }; return dia }
func rodarCaixas(_ regras: [any Regra]) -> Int { var dia = 1; for regra in regras { dia = regra.proxima(dia) }; return dia }
func rodarClasses(_ lembretes: [Lembrete]) -> Int { var dia = 1; for lembrete in lembretes { dia = lembrete.proxima(dia) }; return dia }
```

```swift main.swift
let quantas = 100_000
let iguais = (0..<quantas).map { ACada(passo: 1 + $0 % 7) }

let misturadas = (0..<quantas).map { numero -> any Regra in
    if numero.isMultiple(of: 2) { ACada(passo: 1 + numero % 7) } else { NoVerao(passo: 1 + numero % 7) }
}
let lembretes = (0..<quantas).map { numero -> Lembrete in
    if numero.isMultiple(of: 2) { Lembrete(1 + numero % 7) } else { LembreteDobrado(1 + numero % 7) }
}

nanos("some, tipo único:    ", por: quantas) { rodarGenerico(iguais) }
nanos("classe com herança:  ", por: quantas) { rodarClasses(lembretes) }
nanos("any, tipos variados: ", por: quantas) { rodarCaixas(misturadas) }
```

```text
some, tipo único:     0.10 ns por chamada
classe com herança:   1.36 ns por chamada
any, tipos variados:  1.88 ns por chamada
```

Medido no Linux (x86_64), com `-O`. Leia a tabela com a escala na cabeça: um **nanossegundo** é um milionésimo de milissegundo. Mil chamadas por `any` cabem centenas de vezes dentro de um [quadro](/conceitos/os-8-milissegundos-de-cada-quadro-em-swift).

E o ganho maior nem é evitar a tabela. Quando o compilador **sabe** qual é a função, ele pode copiar o corpo dela para dentro do laço (*inlining*), descobrir que é uma soma e somar **vários números de uma vez**. Com a tabela no meio, ele não enxerga o outro lado.

## Dar a pista ao compilador

- **`final class`**: ninguém herda, então o ramal é direto. Ponha `final` em toda classe que não foi feita para ter filhas. É de graça e ainda documenta a intenção.
- **`private`** e **`fileprivate`**: se não há filha no arquivo, o compilador conclui o `final` sozinho.
- **Whole Module Optimization**: ligada por padrão no Release, olha o módulo inteiro de uma vez e conclui o mesmo para o que é `internal`.
- **Fronteira de módulo**: entre pacotes, o compilador vê a assinatura `public`, e nem sempre o corpo. Marcar com `@inlinable` permite a cópia, ao preço de publicar o corpo.

```swift Final.swift
final class Agenda {
    private var dias: [Int] = []
    func marcar(_ dia: Int) { dias.append(dia) }
}
```

## some, any ou classe?

| Precisa de | Use |
| --- | --- |
| Um tipo só por vez, conhecido por quem chama | `some`, ou o tipo concreto |
| Lista com tipos misturados | `any` |
| Trocar a implementação no [teste](/conceitos/dubles-com-protocolos-em-swift) | `any`: é uma chamada por toque |
| Conjunto pequeno e fechado de variações | `enum` com `switch`, que é estático |

> [!sim] Procure no lugar certo
>
> Despacho só aparece em laços com milhões de voltas: pontos de uma imagem, amostras de som, linhas de um arquivo. Um view model com `any Repositorio` nunca será o gargalo.

> [!nao] Não apague protocolos por desempenho
>
> Um protocolo na fronteira entre [camadas](/conceitos/protocolos-como-portas-em-swift) custa nanossegundos e paga em testes e em trocas. Tirá-lo de lá não acelera nada que alguém perceba.

> [!atencao] extension de protocolo tem uma pegadinha
>
> Um método que existe **só** na `extension`, e não na lista do protocolo, é sempre estático. Chamado por uma variável `any Regra`, ele roda a versão da extension, mesmo que o tipo tenha a dele. Se quer que cada tipo possa trocar, declare o método no protocolo.
