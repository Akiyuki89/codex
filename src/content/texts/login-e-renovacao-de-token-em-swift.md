> [!definicao]
>
> Depois do login, o servidor entrega um **token de acesso**, um texto que prova quem você é e **vence logo**. Junto vem um **token de renovação**, que dura mais e só serve para pedir outro token de acesso. Assim a senha é digitada uma vez.

> [!analogia] O crachá de visitante que vence
>
> Na portaria, você mostra o documento e ganha um **crachá que vale até meio-dia**. Dentro do prédio, ninguém pede o documento: olham o crachá. Passou do meio-dia, a porta apita. Você volta à portaria com o **canhoto** e pega outro. Se o grupo todo venceu junto, **um só** desce e traz os crachás de todos. E, se alguém rouba um crachá, ele para de valer sozinho.

```animacao
cracha-que-vence-sw
```

## Os dois tokens

| | Acesso | Renovação |
| --- | --- | --- |
| Vai em | **Todo** pedido, no cabeçalho `Authorization` | Só no pedido de renovação |
| Dura | Minutos, em geral | Dias ou semanas |
| Se vazar | O estrago tem hora para acabar | É grave: o servidor precisa cancelá-lo |
| Guarde em | [Keychain](/conceitos/keychain-em-swift) | [Keychain](/conceitos/keychain-em-swift) |

Os prazos são escolha do servidor. Não os escreva no aplicativo: use o que a resposta disser.

## Quem cuida da sessão

Cinco partes da tela podem pedir dados ao mesmo tempo. Se o token venceu, as cinco levam um **401**, “não sei quem é você”. Sem cuidado, saem cinco renovações, e muitos servidores cancelam o token de renovação depois do primeiro uso. Quatro falham, e a pessoa é deslogada sem motivo.

Um [`actor`](/conceitos/actors-em-swift) resolve, porque guarda a renovação **em andamento**:

```swift Sessao.swift
import Foundation

struct Tokens: Codable, Sendable {
    var acesso: String
    var renovacao: String
}

enum FalhaDeSessao: Error { case encerrada }

actor Sessao {
    private var tokens: Tokens?
    private var emAndamento: Task<Tokens, any Error>?
    private let renovar: @Sendable (String) async throws -> Tokens

    init(tokens: Tokens?, renovar: @escaping @Sendable (String) async throws -> Tokens) {
        self.tokens = tokens
        self.renovar = renovar
    }

    func acesso() throws -> String {
        guard let tokens else { throw FalhaDeSessao.encerrada }
        return tokens.acesso
    }

    func acessoNovo(recusado: String) async throws -> String {
        guard let tokens else { throw FalhaDeSessao.encerrada }
        if tokens.acesso != recusado { return tokens.acesso }
        if let emAndamento { return try await emAndamento.value.acesso }

        let tarefa = Task { [renovar] in try await renovar(tokens.renovacao) }
        emAndamento = tarefa
        defer { emAndamento = nil }
        do {
            let novos = try await tarefa.value
            self.tokens = novos
            return novos.acesso
        } catch FalhaDeSessao.encerrada {
            self.tokens = nil
            throw FalhaDeSessao.encerrada
        }
    }
}
```

Leia o `acessoNovo` como três perguntas:

1. **O token que falhou ainda é o atual?** Se não, alguém já trocou. Use o novo.
2. **Já há alguém na portaria?** Se há, espere o mesmo resultado.
3. **Ninguém foi?** Então vá, e deixe a tarefa à vista para os próximos.

Sem a segunda pergunta, o `actor` não bastaria. No `await`, ele [deixa outros entrarem](/conceitos/reentrancia-em-actors-em-swift), e cada um abriria a própria renovação.

## Tentar, renovar, tentar de novo


```swift Autenticado.swift
struct Autenticado: Sendable {
    let sessao: Sessao

    func buscar(_ caminho: String) async throws -> (Data, Int) {
        let token = try await sessao.acesso()
        let primeira = try await enviar(caminho, token)
        guard primeira.1 == 401 else { return primeira }

        let novo = try await sessao.acessoNovo(recusado: token)
        return try await enviar(caminho, novo)
    }

    private func enviar(_ caminho: String, _ token: String) async throws -> (Data, Int) {
        var pedido = URLRequest(url: servidor.appending(path: caminho))
        pedido.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        let (dados, resposta) = try await URLSession.shared.data(for: pedido)
        return (dados, (resposta as? HTTPURLResponse)?.statusCode ?? 0)
    }
}
```

O pedido repetido **não tem laço**. Se o token novo também leva 401, a resposta sai como está. Um laço aqui viraria um pedido infinito.

Agora, cinco pedidos juntos, com um token vencido:

```swift main.swift
@Sendable func renovarNoServidor(_ renovacao: String) async throws -> Tokens {
    var pedido = URLRequest(url: servidor.appending(path: "token"))
    pedido.httpMethod = "POST"
    pedido.httpBody = try JSONEncoder().encode(["renovacao": renovacao])
    let (dados, resposta) = try await URLSession.shared.data(for: pedido)
    guard (resposta as? HTTPURLResponse)?.statusCode != 401 else { throw FalhaDeSessao.encerrada }
    return try JSONDecoder().decode(Tokens.self, from: dados)
}

let vencido = Tokens(acesso: "t1", renovacao: "r1")
let api = Autenticado(sessao: Sessao(tokens: vencido, renovar: renovarNoServidor))

let status = try await withThrowingTaskGroup(of: Int.self) { grupo in
    for _ in 1...5 { grupo.addTask { try await api.buscar("regas").1 } }
    var todos: [Int] = []
    for try await um in grupo { todos.append(um) }
    return todos
}
print("status dos cinco:", status)

let (contagem, _) = try await URLSession.shared.data(from: servidor.appending(path: "contagem"))
let vezes = try JSONDecoder().decode([String: Int].self, from: contagem)
print("renovações no servidor:", vezes["/token"] ?? 0)

let expulso = Autenticado(sessao: Sessao(
    tokens: Tokens(acesso: "t1", renovacao: "cancelado"), renovar: renovarNoServidor))
do { _ = try await expulso.buscar("regas") } catch { print("renovação recusada:", error) }
```

```text
status dos cinco: [200, 200, 200, 200, 200]
renovações no servidor: 1
renovação recusada: encerrada
```

Cinco pedidos, **uma** renovação. No último caso, o servidor recusou o canhoto. A sessão se encerra, e o aplicativo mostra a tela de login.

## Sair de verdade

Ao tocar em **Sair**:

- Apague os tokens da Keychain.
- Avise o servidor, para ele cancelar o token de renovação. Apagar só no aparelho não invalida uma cópia.
- Limpe os dados daquela pessoa: banco local, imagens, pedidos na fila.

> [!sim] Só deslogue quando o servidor recusar
>
> Renovar também falha **sem internet**. Isso não é sessão encerrada. No nosso código, só o 401 da renovação apaga os tokens. Quem deslogar em qualquer erro vai expulsar gente dentro do elevador.

> [!nao] Não peça a senha para guardar
>
> O aplicativo não precisa dela depois do login. Guardar a senha “para entrar sozinho” transforma um vazamento pequeno em um grande. Para entrar rápido, há o [Face ID](/conceitos/face-id-e-touch-id-em-swift) e as chaves de acesso.

> [!atencao] O relógio do aparelho mente
>
> Conferir o vencimento no aplicativo economiza uma ida e volta, mas a pessoa pode ter mudado a hora. Trate isso como adiantamento, e deixe o **401** ser quem decide.
