> [!definicao]
>
> **Combine** é a biblioteca da Apple, do iOS 13, para lidar com **valores que chegam com o tempo**. Um **publisher** (quem publica) manda valores. Um **subscriber** (quem assina) os recebe. No meio, **operadores** mudam o que passa.

> [!analogia] Os canos da casa
>
> A água sai da **caixa**, passa por canos e chega à **torneira**. No caminho, você encaixa peças: um filtro tira a areia, um aquecedor esquenta, uma junta une dois canos. Cada peça faz uma coisa e não conhece as outras. E a água **só corre com a torneira aberta**: feche o registro, e tudo para.

```animacao
canos-e-filtros-sw
```

## O caso em que ele brilha

A busca do Minha Horta. A cada letra digitada, viria um pedido à rede. O certo é esperar a pessoa **parar de digitar**:

```swift Busca.swift
import Combine

final class Busca: ObservableObject {
    @Published var texto = ""
    @Published private(set) var achadas: [String] = []
    private var ligacoes = Set<AnyCancellable>()

    init(catalogo: [String]) {
        $texto
            .debounce(for: .milliseconds(300), scheduler: DispatchQueue.main)
            .removeDuplicates()
            .map { texto in catalogo.filter { $0.localizedStandardContains(texto) } }
            .sink { [weak self] in self?.achadas = $0 }
            .store(in: &ligacoes)
    }
}
```

De cima para baixo, é o cano:

1. `$texto` publica cada mudança do campo.
2. `debounce` segura o valor até passarem 300 milésimos sem outro.
3. `removeDuplicates` barra o que é igual ao anterior.
4. `map` troca o texto pela lista de plantas achadas.
5. `sink` é a **torneira**: recebe o resultado.
6. `store(in:)` guarda a ligação.

## A ligação que some

`sink` devolve um `AnyCancellable`. Quando esse objeto é apagado, a ligação **é cancelada**. Esquecer de guardá-lo é o defeito mais comum de quem começa: nada dá erro, e nada chega.

A regra é fácil de ver com um modelo pequeno, feito em Swift comum:

```swift main.swift
final class Ligacao {
    private let desligar: () -> Void
    init(_ desligar: @escaping () -> Void) { self.desligar = desligar }
    deinit { desligar() }
}

final class Cano<Valor> {
    private var torneiras: [Int: (Valor) -> Void] = [:]
    private var proxima = 0

    func mandar(_ valor: Valor) { torneiras.values.forEach { $0(valor) } }

    func abrir(_ torneira: @escaping (Valor) -> Void) -> Ligacao {
        let id = proxima
        proxima += 1
        torneiras[id] = torneira
        return Ligacao { [weak self] in self?.torneiras[id] = nil }
    }
}

let umidade = Cano<Int>()
var ligacao: Ligacao? = umidade.abrir { print("recebi", $0) }
umidade.mandar(62)
ligacao = nil
umidade.mandar(48)
print("o 48 não chegou")
```

```text
recebi 62
o 48 não chegou
```

O Combine de verdade faz bem mais: trata erros, fim e ritmo. A ideia da ligação é esta.

Note o `[weak self]` no `sink` da busca. O objeto guarda a ligação, a ligação guarda o bloco, e o bloco usaria o objeto. Seria um [ciclo](/conceitos/closures-que-prendem-objetos-em-swift).

## As caixas-d'água

| Origem | O que faz |
| --- | --- |
| `PassthroughSubject` | Repassa o que você `send`. Quem abre depois perde o que passou |
| `CurrentValueSubject` | Guarda o último valor, e quem abre já recebe |
| `@Published` | Publica as mudanças de uma propriedade |
| `Timer.publish(every:on:in:)` | Um valor a cada intervalo |
| `Just(x)` | Um valor e fim, bom em testes |

## Combine ou o jeito novo?

| Para | Hoje, prefira |
| --- | --- |
| Uma resposta da rede | [`async`/`await`](/conceitos/funcoes-assincronas-em-swift) |
| Avisar a tela de mudanças | [`@Observable`](/conceitos/observable-e-environment-em-swift) |
| Valores com o tempo | [`AsyncSequence`](/conceitos/asyncsequence-em-swift) ou [`AsyncStream`](/conceitos/asyncstream-em-swift) |
| Juntar e atrasar vários fluxos | Combine, ou o pacote `swift-async-algorithms` |

A Apple não marcou o Combine como obsoleto. A própria documentação dele, porém, sugere `async` e `await` no lugar dos usos de uma resposta só. Aplicativo que o usa bem pode continuar.

Dá para misturar. Todo publisher tem `values`, que vira laço, a partir do iOS 15:

```swift Ponte.swift
.task {
    for await texto in busca.$texto.values {
        print("digitou:", texto)
    }
}
```

> [!sim] Guarde a ligação no dono da tela
>
> `Set<AnyCancellable>` no mesmo objeto que usa os valores. Quando ele é apagado, todas as torneiras se fecham juntas.

> [!nao] Não escreva um cano de doze peças
>
> O erro de tipo aparece longe da peça errada, e o depurador para no meio da biblioteca. Quebre em dois, com nomes, ou use um laço comum.

> [!atencao] Ele não sabe do modo Swift 6
>
> O Combine veio antes dos [atores](/conceitos/actors-em-swift). `.receive(on: DispatchQueue.main)` entrega na thread principal, e o compilador **não sabe** disso. Se ele reclamar dentro do `sink`, a ponte com `values` em uma função `@MainActor` costuma ser a saída mais limpa.
