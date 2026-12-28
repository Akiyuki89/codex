> [!definicao]
>
> Uma **função assíncrona** é uma função que pode **parar no meio, esperar e continuar** de onde estava. Ela leva a palavra **`async`** na declaração. Quem a chama escreve **`await`**, que quer dizer “aqui pode haver uma espera”.

> [!analogia] A roupa na lavanderia
>
> Você deixa a roupa na lavanderia e recebe um papelzinho. Ninguém fica duas horas em pé no balcão: você **vai fazer outra coisa**. Quando a roupa fica pronta, você volta e **continua** o plano do dia, agora com a camisa limpa. O balcão, enquanto isso, atendeu outras pessoas. O `await` é o momento de entregar o papelzinho.

```animacao
roupa-na-lavanderia-sw
```

## O primeiro exemplo

O Minha Horta quer saber a temperatura antes de sugerir uma rega. A resposta vem da internet e demora. Aqui, a demora é de mentira, feita com `Task.sleep`:

```swift main.swift
func buscarTemperatura(em cidade: String) async -> Int {
    print("pedido enviado para", cidade)
    try? await Task.sleep(for: .milliseconds(200))
    return 31
}

print("abri o aplicativo")
let graus = await buscarTemperatura(em: "Recife")
print("chegou:", graus)
```

```text
abri o aplicativo
pedido enviado para Recife
chegou: 31
```

Leia o `await` como “**só passe daqui quando a resposta chegar**”. A linha de baixo pode usar `graus` com tranquilidade, porque o valor já existe.

## Por que não esperar do jeito comum

A tela de um aplicativo é cuidada por **uma** linha de execução, a principal. Ela desenha e também ouve os toques. Se ela ficar parada esperando a internet, a tela **congela**: o botão não afunda, a lista não rola.

O `await` resolve isso porque a função **sai do caminho** enquanto espera. O Swift guarda o que ela já tinha feito, libera a linha de execução e a retoma depois. Este é o nome técnico: **suspender** (*suspend*). Suspender é diferente de **bloquear**, que é ficar parado ocupando o lugar.

Veja duas histórias se alternando em uma só linha de execução:

```swift main.swift
@MainActor func regar(_ planta: String) async {
    print(planta, "- abrir a torneira")
    await Task.yield()
    print(planta, "- fechar a torneira")
}

let salsa = Task { await regar("salsa") }
let menta = Task { await regar("menta") }
await salsa.value
await menta.value
```

```text
salsa - abrir a torneira
menta - abrir a torneira
salsa - fechar a torneira
menta - fechar a torneira
```

`Task.yield()` quer dizer “posso dar a vez”. Quando a salsa deu a vez, a menta andou.

## Esperar e falhar

Rede falha. Uma função pode ser `async` **e** `throws`. A ordem é fixa: `async throws` na declaração, `try await` na chamada.

```swift main.swift
enum ErroDoClima: Error { case semSinal }

func buscarTemperatura(em cidade: String) async throws -> Int {
    try await Task.sleep(for: .milliseconds(50))
    guard cidade != "Serra" else { throw ErroDoClima.semSinal }
    return 31
}

for cidade in ["Recife", "Serra"] {
    do {
        print(cidade, try await buscarTemperatura(em: cidade))
    } catch {
        print(cidade, "sem resposta:", error)
    }
}
```

```text
Recife 31
Serra sem resposta: semSinal
```

O `do` e o `catch` são os mesmos de [sempre](/conceitos/throws-try-e-catch-em-swift). Antes do `async`, o erro chegava dentro de um bloco passado como parâmetro, e era fácil esquecer de tratá-lo.

## De onde posso chamar

Uma função comum não sabe parar no meio. Por isso o compilador recusa:

```swift Botao.swift
func buscarTemperatura() async -> Int { 31 }

func tocouNoBotao() {
    let graus = buscarTemperatura()
    print(graus)
}
```

```text
Botao.swift:4:17: error: 'async' call in a function that does not support concurrency
1 | func buscarTemperatura() async -> Int { 31 }
2 |
3 | func tocouNoBotao() {
  |      `- note: add 'async' to function 'tocouNoBotao()' to make it asynchronous
4 |     let graus = buscarTemperatura()
  |                 `- error: 'async' call in a function that does not support concurrency
5 |     print(graus)
6 | }
```

A saída é abrir uma [`Task`](/conceitos/task-e-cancelamento-em-swift), que cria um lugar onde esperar é permitido:

```swift Botao.swift
func buscarTemperatura() async -> Int { 31 }

func tocouNoBotao() {
    Task {
        print("graus:", await buscarTemperatura())
    }
    print("botão liberado")
}

tocouNoBotao()
try await Task.sleep(for: .milliseconds(100))
```

```text
botão liberado
graus: 31
```

“Botão liberado” saiu primeiro. A função comum terminou, e a tarefa seguiu por conta própria. No SwiftUI, o modificador [`.task`](/conceitos/task-onappear-e-onchange-em-swift) já abre essa porta para você.

## O await não faz duas coisas ao mesmo tempo

```swift main.swift
func buscar(_ planta: String) async -> String {
    try? await Task.sleep(for: .milliseconds(200))
    return planta
}

let relogio = ContinuousClock()
let tempo = await relogio.measure {
    _ = await buscar("salsa")
    _ = await buscar("menta")
}
print("levou os dois tempos somados?", tempo >= .milliseconds(400))
```

```text
levou os dois tempos somados? true
```

A segunda busca só começou quando a primeira terminou. Para pedir as duas juntas, existe o [`async let`](/conceitos/async-let-e-taskgroup-em-swift).

> [!sim] Use await quando a linha de baixo depende da de cima
>
> Primeiro o endereço, depois o clima daquele endereço. A ordem é parte da lógica, e o código se lê como uma receita, de cima para baixo.

> [!nao] Não ponha async por enfeite
>
> Uma função que só soma números não espera ninguém. Marcá-la com `async` obriga todos os que a chamam a escrever `await`, e não a deixa mais rápida.

> [!atencao] Depois do await, o mundo pode ter mudado
>
> A função parou, e o resto do aplicativo andou. A planta que estava na lista antes do `await` pode ter sido apagada durante a espera. Confira de novo o que importa. O artigo sobre [reentrância](/conceitos/reentrancia-em-actors-em-swift) mostra o estrago.
