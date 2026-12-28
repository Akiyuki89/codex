> [!definicao]
>
> Um **protocolo** é uma **lista de exigências**: quais propriedades e métodos um tipo deve ter. Ele não traz o conteúdo. O tipo que cumpre a lista **segue** (ou adota) o protocolo. Outras linguagens chamam algo parecido de *interface*.

> [!analogia] O anúncio da vaga
>
> “Precisa-se de motorista: **ter** carteira D, **saber** dirigir ônibus.” O anúncio não descreve uma pessoa. Descreve o que ela precisa **cumprir**. Pode ser a Ana, pode ser o Beto, cada um com o seu jeito. A empresa de ônibus só quer saber se quem chegou atende à lista.

```animacao
anuncio-de-vaga-sw
```

## Escrever e cumprir

O Minha Horta guarda plantas. Hoje, na memória. Amanhã, num arquivo. O resto do aplicativo não deveria se importar:

```swift Deposito.swift
protocol Deposito {
    var quantidade: Int { get }
    mutating func guardar(_ planta: String)
}

struct NaMemoria: Deposito {
    private var plantas: [String] = []
    var quantidade: Int { plantas.count }

    mutating func guardar(_ planta: String) { plantas.append(planta) }
}

struct SoConta: Deposito {
    private(set) var quantidade = 0
    mutating func guardar(_ planta: String) { quantidade += 1 }
}
```

- `{ get }` quer dizer “precisa dar para **ler**”. Com `{ get set }`, precisa dar para mudar também.
- `mutating` no protocolo permite que uma struct mude a si mesma ao cumprir. Uma classe cumpre sem escrever a palavra.
- O protocolo não diz se `quantidade` é guardada ou calculada. As duas formas acima valem.

## Usar sem saber qual é

```swift main.swift
func importar(_ nomes: [String], para deposito: inout some Deposito) {
    for nome in nomes { deposito.guardar(nome) }
    print("Agora são", deposito.quantidade)
}

var memoria = NaMemoria()
var contador = SoConta()

importar(["Salsa", "Alecrim"], para: &memoria)
importar(["Cacto"], para: &contador)
```

```text
Agora são 2
Agora são 1
```

`importar` só usa o que está na lista de exigências. Um depósito que grave em disco, escrito daqui a um ano, entra aqui **sem mudar** uma linha. O `some Deposito` se lê “algum tipo que siga `Deposito`”. A alternativa, `any`, é explicada em [some e any](/conceitos/some-e-any-em-swift).

## Faltou algo

```swift main.swift
protocol Deposito {
    var quantidade: Int { get }
    mutating func guardar(_ planta: String)
}

struct Quebrado: Deposito {
    let quantidade = 0
}
```

```text
main.swift:6:8: error: type 'Quebrado' does not conform to protocol 'Deposito'
1 | protocol Deposito {
2 |     var quantidade: Int { get }
3 |     mutating func guardar(_ planta: String)
  |                   `- note: protocol requires function 'guardar' with type '(String) -> ()'
4 | }
5 |
6 | struct Quebrado: Deposito {
  |        |- error: type 'Quebrado' does not conform to protocol 'Deposito'
  |        `- note: add stubs for conformance
7 |     let quantidade = 0
8 | }
```

O compilador diz **o que** falta. No Xcode, o botão **Fix** escreve o esqueleto para você preencher.

## Vários de uma vez

```swift main.swift
protocol Regavel { func regar() -> String }
protocol Podavel { func podar() -> String }

struct Roseira: Regavel, Podavel, Equatable {
    let cor: String
    func regar() -> String { "água na roseira \(cor)" }
    func podar() -> String { "corte na roseira \(cor)" }
}

func cuidar(de planta: some Regavel & Podavel) {
    print(planta.regar(), "/", planta.podar())
}

cuidar(de: Roseira(cor: "branca"))
```

```text
água na roseira branca / corte na roseira branca
```

O `&` pede os dois ao mesmo tempo. É a saída para o que a [herança](/conceitos/heranca-e-final-em-swift) não faz, que é ter duas origens. Protocolos pequenos combinam bem. Um protocolo com vinte exigências quase ninguém cumpre direito.

## Os que você já usa

| Protocolo | Promete |
| --- | --- |
| `Equatable`, `Hashable`, `Comparable` | [Comparar, achar e ordenar](/conceitos/hashable-equatable-e-comparable-em-swift) |
| `Identifiable` | Ter um `id` |
| `Codable` | [Virar JSON e voltar](/conceitos/codable-em-swift) |
| `CustomStringConvertible` | Saber se descrever em texto |
| `Error` | [Ser lançado com `throw`](/conceitos/erros-proprios-e-erros-com-tipo-em-swift) |
| `View` | Ser um pedaço de tela no SwiftUI |

Alguns, como `Equatable`, o compilador cumpre por você quando todos os campos permitem.

## Para que serve, no dia a dia

O uso mais valioso é **trocar uma peça nos testes**. A tela pede “algo que saiba buscar o clima”. No aplicativo, vai o que consulta a internet. No teste, vai um que responde sempre “sol”, na hora. É a [injeção de dependência](/conceitos/injecao-de-dependencia-em-swift).

> [!sim] Dê nome de papel
>
> Para o que o tipo **é**, um substantivo: `Deposito`, `FonteDeClima`. Para o que ele **pode**, uma terminação: `Regavel`, como em `Equatable` e `Codable`.

> [!nao] Não crie um protocolo para cada tipo
>
> `PlantaProtocol` com um único tipo que o segue só dobra o número de arquivos. Espere o segundo caso de verdade, que muitas vezes é o do teste.

> [!atencao] Só para classes
>
> Alguns protocolos só fazem sentido para objetos, como os que serão guardados com [weak](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift). Escreva `protocol AvisoDaTela: AnyObject`. Sem isso, `weak var` não compila, porque uma struct não pode ser referência fraca.
