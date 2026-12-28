> [!definicao]
>
> Um ator atende um por vez, **mas só entre um `await` e outro**. Quando o código dentro dele **espera**, a porta se abre e outro pedido **entra**. Isso se chama **reentrância**. Quando você volta, os campos podem estar diferentes.

> [!analogia] A vaga vista antes da volta
>
> Você passa e vê uma vaga. Resolve dar a volta na quadra para entrar de frente. Quando chega, **há um carro lá**. Você não mentiu: a vaga existia **quando você olhou**. O erro foi decidir com uma informação velha. Dois jeitos funcionam: **parar na hora**, ou **olhar de novo** antes de virar o volante.

```animacao
vaga-antes-da-volta-sw
```

## O defeito

Só há uma muda de lavanda. O pagamento demora, e por isso há um `await`:

```swift main.swift
actor Viveiro {
    private var mudas = 1

    func comprar(_ cliente: String) async -> String {
        guard mudas > 0 else { return "\(cliente): acabou" }
        await cobrar(cliente)
        mudas -= 1
        return "\(cliente): comprou, restam \(mudas)"
    }

    private func cobrar(_ cliente: String) async {
        try? await Task.sleep(for: .milliseconds(50))
    }
}

let viveiro = Viveiro()
let ana = Task { await viveiro.comprar("Ana") }
try await Task.sleep(for: .milliseconds(10))
let rui = Task { await viveiro.comprar("Rui") }
print(await ana.value)
print(await rui.value)
```

```text
Ana: comprou, restam 0
Rui: comprou, restam -1
```

Restam **menos uma**. Os dois passaram pelo `guard` quando havia uma muda. Não houve corrida de dados: cada linha rodou sozinha, e o compilador não tem do que reclamar. A **decisão** é que envelheceu.

**O que aconteceu lá dentro**

```fluxo
Ana olha: há 1 muda
Ana espera a cobrança, e o ator fica livre
Rui olha: ainda há 1 muda
Rui espera a cobrança
Ana volta e tira uma: 0
Rui volta e tira outra: -1
```

## Conserto 1: parar na hora

Mude o estado **antes** de esperar. Se a cobrança falhar, devolva:

```swift main.swift
actor Viveiro {
    private var mudas = 1

    func comprar(_ cliente: String, cartaoBom: Bool) async -> String {
        guard mudas > 0 else { return "\(cliente): acabou" }
        mudas -= 1
        guard await cobrar(cartaoBom) else {
            mudas += 1
            return "\(cliente): cartão recusado"
        }
        return "\(cliente): comprou, restam \(mudas)"
    }

    private func cobrar(_ cartaoBom: Bool) async -> Bool {
        try? await Task.sleep(for: .milliseconds(50))
        return cartaoBom
    }
}

let viveiro = Viveiro()
print(await viveiro.comprar("Bia", cartaoBom: false))
let ana = Task { await viveiro.comprar("Ana", cartaoBom: true) }
let rui = Task { await viveiro.comprar("Rui", cartaoBom: true) }
let respostas = [await ana.value, await rui.value]
print("vendas:", respostas.count { $0.contains("comprou") })
```

```text
Bia: cartão recusado
vendas: 1
```

Entre o `guard` e o `mudas -= 1` não há `await`. **Um trecho sem `await` nunca é interrompido** dentro do ator. É essa a ferramenta.

## Conserto 2: olhar de novo

Às vezes a informação só vem depois da espera. Então confira outra vez, como primeira coisa ao voltar:

```swift Recarregar.swift
actor Previsao {
    private var cidade = "Recife"
    private var graus: Int?

    func mudar(para nova: String) { cidade = nova; graus = nil }

    func atualizar() async {
        let pedida = cidade
        let resposta = await buscar(pedida)
        guard pedida == cidade else { return }
        graus = resposta
    }

    private func buscar(_ cidade: String) async -> Int { cidade == "Recife" ? 31 : 14 }
}
```

Sem o `guard`, a tela mostraria os 31 graus do Recife com o nome de Gramado em cima.

## O mesmo trabalho duas vezes

O cache de fotos é o caso clássico. Duas telas pedem a mesma foto. A primeira está baixando. A segunda olha o cache, não acha nada e **baixa de novo**. A solução é guardar **a tarefa**, e não só o resultado:

```swift main.swift
actor CacheDeFotos {
    private var tarefas: [String: Task<String, Never>] = [:]
    private(set) var downloads = 0

    func foto(_ nome: String) async -> String {
        if let andando = tarefas[nome] { return await andando.value }
        let nova = Task { await baixar(nome) }
        tarefas[nome] = nova
        return await nova.value
    }

    private func baixar(_ nome: String) async -> String {
        downloads += 1
        try? await Task.sleep(for: .milliseconds(50))
        return "foto de \(nome)"
    }
}

let cache = CacheDeFotos()
async let lista = cache.foto("salsa")
async let detalhe = cache.foto("salsa")
print(await lista, "|", await detalhe)
print("downloads:", await cache.downloads)
```

```text
foto de salsa | foto de salsa
downloads: 1
```

A tarefa entrou no dicionário **antes** do primeiro `await`. Quem chegou depois encontrou o recibo e esperou o mesmo download. Num aplicativo de verdade, tire do dicionário as que falharam, para poder tentar de novo.

## Por que o Swift escolheu assim

Se o ator ficasse trancado durante a espera, dois atores que se chamam travariam **para sempre**, um esperando o outro. A reentrância evita esse nó. O preço é a atenção ao `await`.

> [!sim] Leia o await como uma porta aberta
>
> Em cada `await` dentro de um ator, pergunte: “o que eu conferi lá em cima ainda vale?”. Se não souber, confira.

> [!nao] Não resolva com um semáforo
>
> Bloquear a thread dentro do ator traz de volta o nó que a reentrância evita, e pode congelar outros trabalhos que não têm nada a ver.

> [!atencao] Na tela também acontece
>
> O [`@MainActor`](/conceitos/mainactor-em-swift) é um ator. Dois toques rápidos em **Enviar** rodam a mesma função duas vezes, porque o primeiro parou no `await`. Marque `enviando = true` **antes** dele e desligue o botão.
