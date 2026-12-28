> [!definicao]
>
> Uma **chave de API** é uma senha que o seu programa apresenta para usar um serviço de outra empresa: mapas, clima, inteligência artificial. Quem tem a chave usa o serviço **na sua conta, por sua conta**. E um aplicativo publicado é um arquivo que qualquer pessoa baixa e abre.

> [!analogia] A chave embaixo do tapete
>
> A família sai de férias e deixa a chave embaixo do tapete, para o vizinho. Engenhoso. Só que **todo mundo** olha embaixo do tapete. Trocar pelo vaso de planta não melhora: é o segundo lugar da lista. O que funciona é a chave ficar **com o porteiro**, que conhece quem mora ali, abre a porta, anota quem entrou e pode dizer não.

```animacao
chave-no-tapete-sw
```

## Ver com os próprios olhos

Este programa tem uma chave no código, como a gente faria “só para testar”. Depois ele abre **o próprio arquivo compilado** e procura textos que pareçam chaves:

```swift main.swift
import Foundation

enum Servicos {
    static let clima = "sk_live_9fK2mQ7xTz4LrB8wHn3V"      // inventada
}
func cabecalho() -> String { "Bearer \(Servicos.clima)" }

let compilado = try Data(contentsOf: URL(filePath: "/proc/self/exe"))
let texto = String(decoding: compilado, as: UTF8.self)

for achado in texto.matches(of: /sk_live_[A-Za-z0-9]{16,}/) {
    print("achei no arquivo compilado:", achado.output)
}
_ = cabecalho()
```

```text
achei no arquivo compilado: sk_live_9fK2mQ7xTz4LrB8wHn3V
```

Poucas linhas, e nenhuma ferramenta especial. O caminho no iPhone é o mesmo: o `.ipa` da loja é um arquivo compactado, e quem tem um aparelho modificado tira dele o programa já sem a cifra da loja. Há ferramentas que fazem isso por milhares de aplicativos, sem ninguém olhando.

## Os tapetes de sempre

| O esconderijo | Por que não esconde |
| --- | --- |
| Uma constante no código | Você acabou de ver |
| O arquivo [`.xcconfig`](/conceitos/targets-schemes-e-configuracoes-em-swift) fora do Git | Some do repositório, e **vai para dentro do aplicativo** pelo `Info.plist` |
| O `Info.plist` ou um JSON nos recursos | É um arquivo de texto ali na pasta |
| Quebrar em pedaços, embaralhar | O programa precisa montá-la para usar. Montou, está na memória |
| Baixar do servidor na abertura e guardar na Keychain | Quem controla o aparelho lê na chegada |
| `https` | Protege o caminho. A própria pessoa pode espiar as conversas **do aparelho dela** |

O `.xcconfig` merece atenção, porque resolve **outro** problema: ele tira a chave do Git, para que nem todo mundo da equipe a tenha. Isso é bom. Só não é o mesmo que proteger do público.

## O porteiro: o seu servidor

O segredo fica no servidor, e o aplicativo pede **a ele**:

**A previsão do tempo, com porteiro**

```fluxo
O aplicativo pede /clima ao seu servidor, com o token da pessoa
O servidor confere quem é e quanto ela já pediu hoje
O servidor chama o serviço de clima, com a chave dele
O aplicativo recebe só a previsão
```

No aplicativo, sobra isto:

```swift Clima.swift
import Foundation

struct ServicoDeClima {
    let sessao: URLSession
    let token: String        // da pessoa, vence em minutos

    func previsao(cidade: String) async throws -> Previsao {
        var pedido = URLRequest(url: URL(string: "https://api.exemplo.br/clima")!.appending(queryItems: [
            URLQueryItem(name: "cidade", value: cidade),
        ]))
        pedido.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        let (dados, _) = try await sessao.data(for: pedido)
        return try JSONDecoder().decode(Previsao.self, from: dados)
    }
}
```

Há um token aqui, e ele é de outra natureza. É **da pessoa**, vale por pouco tempo, e quem o roubar faz só o que ela faria.

E o servidor ganha o que o tapete nunca teve: a hora de dizer **não**.

```swift Porteiro.swift
struct Porteiro {
    let limitePorDia: Int
    private var pedidos: [String: Int] = [:]
    private var guardado: [String: String] = [:]
    private(set) var chamadasPagas = 0

    init(limitePorDia: Int) { self.limitePorDia = limitePorDia }

    mutating func clima(cidade: String, pessoa: String) -> String {
        pedidos[pessoa, default: 0] += 1
        guard pedidos[pessoa]! <= limitePorDia else { return "429: volte amanhã" }
        if let pronto = guardado[cidade] { return pronto }
        chamadasPagas += 1                       // aqui entra a chave, que só o servidor tem
        let resposta = "chuva em \(cidade)"
        guardado[cidade] = resposta
        return resposta
    }
}
```

```swift main.swift
var porteiro = Porteiro(limitePorDia: 50)
for pessoa in 1...200 {
    _ = porteiro.clima(cidade: pessoa.isMultiple(of: 2) ? "Olinda" : "Recife", pessoa: "p\(pessoa)")
}
print("200 pessoas perguntaram, chamadas pagas:", porteiro.chamadasPagas)

let respostas = (1...10_000).map { _ in porteiro.clima(cidade: "Natal", pessoa: "robô") }
print("o robô pediu 10000 e levou", respostas.filter { !$0.hasPrefix("429") }.count)
```

```text
200 pessoas perguntaram, chamadas pagas: 2
o robô pediu 10000 e levou 50
```

Duzentas pessoas, duas chamadas pagas, porque a previsão de Olinda é a mesma para todos. Com a chave no aplicativo, seriam duzentas. O porteiro também sai mais barato.

## Às vezes, nem precisa de chave

Antes de contratar um serviço, veja se o iOS já oferece. O **WeatherKit** dá a previsão do tempo, e o [MapKit](/conceitos/localizacao-e-mapkit-em-swift) dá os mapas. Em vez de chave, usam uma **permissão assinada** no aplicativo, que só vale para ele.

## Chaves que podem ir

Nem toda chave é segredo. Algumas são só um **nome**, para o serviço saber de quem é o aplicativo:

| Pode ir | Por quê |
| --- | --- |
| Chave **pública** para conferir assinaturas | [Só confere, não assina](/conceitos/cryptokit-em-swift) |
| Identificador de projeto do Firebase | Quem protege são as regras do banco |
| Chave de mapas **restrita** ao seu *bundle ID* | O serviço recusa outros aplicativos, e há um teto de gasto |

A pergunta que separa: **se isto aparecer num site amanhã, o que alguém consegue fazer?** Se a resposta for “gastar o meu dinheiro” ou “ler dados dos outros”, não pode ir.

## Já foi. E agora?

1. **Troque a chave** no serviço. É o único passo que resolve.
2. Olhe o extrato de uso, do dia em que ela foi publicada até hoje.
3. Ponha o servidor no meio, e publique.
4. Só então desligue a antiga, se os aplicativos instalados ainda dependem dela.

Apagar do código e publicar de novo não basta. A versão antiga continua nos aparelhos, e o histórico do Git guarda tudo.

> [!sim] Deixe uma máquina procurar
>
> Ferramentas como o Gitleaks leem cada mudança e barram o que parece chave, antes de entrar no repositório. A expressão do nosso exemplo é a ideia inteira.

> [!nao] Não confie na chave que “só lê”
>
> Ela ainda conta na sua fatura, e ler pode ser justamente o que não devia: a lista de todas as hortas, com endereço.

> [!atencao] O porteiro também precisa saber quem bate
>
> Um robô pode chamar o **seu** servidor. Peça login, limite por pessoa e, para o que custa caro, confirme que o pedido veio do seu aplicativo com o [App Attest](/conceitos/app-attest-em-swift).
