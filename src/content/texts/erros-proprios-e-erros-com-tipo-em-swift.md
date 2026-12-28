> [!definicao]
>
> Um **erro próprio** é um tipo seu que segue o protocolo **`Error`**. Ele diz **o que** falhou, com os detalhes. Um **erro com tipo** (*typed throws*) vai além: a função declara **qual** tipo de erro pode lançar.

> [!analogia] A etiqueta do conserto
>
> Você leva o liquidificador à assistência. Uma etiqueta com “**não funciona**” obriga o técnico a recomeçar do zero. Uma que diz “**liga, faz barulho, a lâmina não gira**” já aponta a peça. E a loja que só conserta liquidificador pode prometer: “aqui, o defeito é sempre um destes cinco”.

```animacao
etiqueta-do-conserto-sw
```

## Um enum com os detalhes

```swift ErroAoSalvar.swift
import Foundation

enum ErroAoSalvar: Error {
    case semEspaco(faltam: Int)
    case nomeRepetido(String)
    case somenteLeitura
}
```

O protocolo `Error` não exige nada. Um enum combina bem com ele: as falhas são uma lista conhecida, e cada uma leva o que ajuda a consertar. “Faltam 12 MB” é útil. “Erro 4” não é.

## Duas plateias

O nome do caso é para **você**. A pessoa com o celular na mão precisa de outra frase. É o papel do `LocalizedError`:

```swift main.swift
extension ErroAoSalvar: LocalizedError {
    var errorDescription: String? {
        switch self {
        case .semEspaco(let faltam): "Não há espaço no aparelho. Libere \(faltam) MB."
        case .nomeRepetido(let nome): "Já existe uma planta chamada \(nome)."
        case .somenteLeitura: "Esta horta não pode ser alterada."
        }
    }
}

let falha: any Error = ErroAoSalvar.semEspaco(faltam: 12)
print("para a pessoa:", falha.localizedDescription)
print("para você:    ", falha)
```

```text
para a pessoa: Não há espaço no aparelho. Libere 12 MB.
para você:     semEspaco(faltam: 12)
```

Sem essa extensão, `localizedDescription` devolve uma frase genérica:

```swift main.swift
let falha: any Error = ErroAoSalvar.somenteLeitura
print(falha.localizedDescription)
```

```text
The operation could not be completed. (main.ErroAoSalvar error 2.)
```

Atenção ao **`?`** de `errorDescription: String?`. Com `String`, sem a interrogação, **compila**, e a pessoa volta a ver a frase genérica: para o Swift, aquilo é outra propriedade, que não atende ao protocolo. Se a sua mensagem não aparece, olhe ali primeiro.

## Dizer qual erro sai dali

`throws` sozinho quer dizer “pode sair **qualquer** erro”. Com um tipo entre parênteses, a promessa fica exata:

```swift main.swift
enum ErroDeUmidade: Error {
    case foraDaFaixa(Int), sensorDesligado
}

func ler(_ valor: Int?) throws(ErroDeUmidade) -> Int {
    guard let valor else { throw .sensorDesligado }
    guard (0...100).contains(valor) else { throw .foraDaFaixa(valor) }
    return valor
}

do {
    print(try ler(45))
    print(try ler(140))
} catch {
    switch error {
    case .foraDaFaixa(let valor): print("valor estranho:", valor)
    case .sensorDesligado: print("ligue o sensor")
    }
}
```

```text
45
valor estranho: 140
```

Duas diferenças: o `throw .sensorDesligado` dispensa o nome do tipo, e o `switch` dentro do `catch` é **completo**, sem `default`. Se nascer um terceiro caso, o compilador mostra onde falta tratar.

Lançar outra coisa é recusado:

```swift main.swift
enum ErroDeUmidade: Error { case sensorDesligado }
struct SemBateria: Error {}

func ler() throws(ErroDeUmidade) -> Int {
    throw SemBateria()
}
```

```text
main.swift:5:11: error: thrown expression type 'SemBateria' cannot be converted to error type 'ErroDeUmidade'
3 |
4 | func ler() throws(ErroDeUmidade) -> Int {
5 |     throw SemBateria()
  |           `- error: thrown expression type 'SemBateria' cannot be converted to error type 'ErroDeUmidade'
6 | }
7 |
```

## Com ou sem tipo?

| Situação | Prefira |
| --- | --- |
| Código de aplicativo em geral | `throws` |
| Uma função que chama banco, rede e arquivo | `throws`: os erros vêm de todo lado |
| Uma parte pequena e fechada, em que quem chama trata **todos** os casos | `throws(MeuErro)` |
| Embedded Swift, em chips pequenos | `throws(MeuErro)`, que não precisa de caixa na memória |
| Uma função genérica que só repassa o erro da closure | `throws(E)` |

A recomendação dos autores da linguagem é manter `throws` sem tipo como padrão. O motivo é o futuro: a lista de falhas de uma função **cresce**, e, com o tipo na assinatura, cada mudança quebra quem a usa.

> [!sim] Guarde o erro de baixo
>
> Ao traduzir um erro técnico, leve o original junto: `case falhaAoGravar(motivo: any Error)`. A pessoa vê a frase simples, e o [registro](/conceitos/registro-de-logs-com-oslog-em-swift) mostra a causa.

> [!nao] Não ponha dado pessoal na mensagem
>
> O texto do erro vai parar em registros e relatórios de falha. “Senha 1234 incorreta” é um vazamento.

> [!atencao] Um throws esconde o outro
>
> Se um `do` tem chamadas com tipos de erro **diferentes**, o `error` do `catch` volta a ser `any Error`, e o `switch` completo deixa de compilar sem `default`. Separe em dois `do`, ou aceite o caso geral.
