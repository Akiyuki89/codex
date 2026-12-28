> [!definicao]
>
> **`async let`** e **`TaskGroup`** começam vários trabalhos **ao mesmo tempo** e juntam os resultados. Os trabalhos são **filhos** da função que os abriu: ela só termina depois deles. Isso se chama **concorrência estruturada**.

> [!analogia] Os amigos no mercado
>
> O churrasco é hoje. Um vai buscar o carvão, outro o pão, outro a carne, **todos ao mesmo tempo**. O combinado é claro: **ninguém vai para casa** antes de todos voltarem ao ponto de encontro. Se um liga dizendo que o churrasco foi cancelado, os outros largam os carrinhos.

```animacao
amigos-no-mercado-sw
```

## Dois ou três pedidos: async let

```swift main.swift
func clima() async -> String { try? await Task.sleep(for: .milliseconds(200)); return "sol" }
func plantas() async -> Int { try? await Task.sleep(for: .milliseconds(200)); return 7 }

let relogio = ContinuousClock()
let inicio = relogio.now

async let ceu = clima()
async let quantas = plantas()
print(await "\(quantas) plantas, \(ceu)")

print("bem menos que a soma?", relogio.now - inicio < .milliseconds(350))
```

```text
7 plantas, sol
bem menos que a soma? true
```

O trabalho começa na linha do `async let`. O `await` fica para **quando você usa** o valor. As duas esperas de 200 milésimos correram lado a lado.

## Uma lista de pedidos: TaskGroup

Com uma lista, você não sabe quantas linhas escrever. O grupo aceita quantas filhas forem precisas:

```swift main.swift
func altura(de planta: String) async -> Int {
    try? await Task.sleep(for: .milliseconds(planta.count * 30))
    return planta.count * 5
}

let nomes = ["manjericão", "menta", "salsa roxa"]

let alturas = await withTaskGroup(of: (String, Int).self) { grupo in
    for nome in nomes {
        grupo.addTask { (nome, await altura(de: nome)) }
    }
    var resultado: [String: Int] = [:]
    for await (nome, cm) in grupo {
        resultado[nome] = cm
    }
    return resultado
}

for nome in nomes { print(nome, alturas[nome] ?? 0) }
```

```text
manjericão 50
menta 25
salsa roxa 50
```

Repare no tipo da filha: `(String, Int)`. Ela devolve **o nome junto com a resposta**, porque os resultados chegam **na ordem em que terminam**, e não na ordem da lista. Guardar em um dicionário resolve.

## Uma falhou, e agora?

`withThrowingTaskGroup` aceita filhas que falham. Quando o erro **sai** do grupo, as outras recebem o pedido de cancelamento:

```swift main.swift
enum Falha: Error { case fotoCorrompida }

func enviar(_ foto: Int) async throws {
    do {
        try await Task.sleep(for: .milliseconds(foto == 2 ? 30 : 500))
    } catch {
        print("foto \(foto) largou o carrinho")
        throw error
    }
    if foto == 2 { throw Falha.fotoCorrompida }
}

do {
    try await withThrowingTaskGroup(of: Void.self) { grupo in
        for foto in [1, 2] { grupo.addTask { try await enviar(foto) } }
        for try await _ in grupo {}
    }
} catch {
    print("o envio parou:", error)
}
```

```text
foto 1 largou o carrinho
o envio parou: fotoCorrompida
```

O laço `for try await` recebe a falha assim que ela acontece. Cuidado com o parente dele, `waitForAll()`: no nosso ensaio, ele esperou a foto 1 terminar inteira, e só depois lançou o erro.

Quer que as outras continuem? Trate o erro **dentro** da filha e devolva um [`Result`](/conceitos/result-em-swift).

## Não chame cem amigos

Cem fotos viram cem pedidos de rede de uma vez, com a memória que isso custa. Abra poucas filhas e ponha **uma nova a cada uma que termina**:

```swift main.swift
actor Placar {
    private var agora = 0
    private(set) var pico = 0
    func entrou() { agora += 1; pico = max(pico, agora) }
    func saiu() { agora -= 1 }
}

let placar = Placar()

func baixar(_ foto: Int) async {
    await placar.entrou()
    try? await Task.sleep(for: .milliseconds(20))
    await placar.saiu()
}

await withTaskGroup(of: Void.self) { grupo in
    var fila = (1...20).makeIterator()
    for _ in 1...4 {
        if let foto = fila.next() { grupo.addTask { await baixar(foto) } }
    }
    while await grupo.next() != nil {
        if let foto = fila.next() { grupo.addTask { await baixar(foto) } }
    }
}
print("máximo ao mesmo tempo:", await placar.pico)
```

```text
máximo ao mesmo tempo: 4
```

O primeiro laço abre quatro. O segundo espera uma terminar e põe outra no lugar.

## Qual escolher

| Situação | Use |
| --- | --- |
| Um pedido, e o próximo depende dele | `await` comum |
| Dois ou três, conhecidos | `async let` |
| Uma lista | `withTaskGroup` |
| Muitas filhas sem resultado, por muito tempo | `withDiscardingTaskGroup`, iOS 17 |
| Um trabalho que deve sobreviver à função | [`Task { }`](/conceitos/task-e-cancelamento-em-swift) |

> [!sim] Prefira os filhos à Task solta
>
> Eles são cancelados junto com o pai, e a função não termina sem eles. Com a `Task { }`, cancelar e esperar ficam por sua conta.

> [!nao] Não divida conta pequena
>
> Abrir uma tarefa tem custo. Somar mil números em mil filhas é mais lento que somar em um laço. Divida **esperas** ou pedaços grandes de conta.

> [!atencao] O async let sem await não fica para trás
>
> Se a função termina e você nunca leu o valor, a filha é **cancelada**, e a função ainda **espera** por ela antes de sair. Um pedido demorado que ninguém lê pode segurar a sua tela sem motivo aparente.
