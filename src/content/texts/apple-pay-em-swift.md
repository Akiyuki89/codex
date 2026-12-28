> [!definicao]
>
> O **Apple Pay** deixa a pessoa pagar uma compra **do mundo físico** com o cartão que já está na Carteira. Ela confere o total e confirma com o rosto ou a digital. O aplicativo recebe um **pacote cifrado**, manda ao servidor, e a empresa de pagamentos faz a cobrança.

> [!analogia] O envelope lacrado no balcão
>
> O freguês chega ao balcão com um **envelope lacrado**. O balconista não abre, nem conseguiria: só o **banco** tem a chave. Ele confere o valor escrito por fora, manda o envelope pelo malote e **espera**. O banco devolve “aceito”, e só aí o balconista entrega o vaso. Se ele entregasse antes da resposta, daria o vaso de presente nos dias em que o banco diz não.

```animacao
envelope-lacrado-sw
```

## Apple Pay ou StoreKit?

A pergunta que decide é **onde se usa** o que foi comprado:

| Vende | Usa | Por quê |
| --- | --- | --- |
| Sementes e vasos em casa | Apple Pay | Produto físico |
| Visita de um jardineiro | Apple Pay | Serviço fora do aplicativo |
| Horta Plus, com mais fotos | [StoreKit](/conceitos/compras-no-aplicativo-com-storekit-em-swift) | Funciona dentro do aplicativo |
| Curso em vídeo no aplicativo | StoreKit | Conteúdo digital |

Trocar um pelo outro é motivo certo de recusa na loja. As regras são a 3.1.1 e a 3.1.3(e).

## Antes do código

Três passos, na conta de desenvolvedor: criar um **identificador de comerciante** (`merchant.br.minhahorta`), criar o **certificado** que cifra os pagamentos e ligar a capacidade **Apple Pay** no Xcode. Quase sempre a empresa de pagamentos entrega o pedido do certificado pronto, porque é ela quem vai abrir o envelope.

## Somar sem perder centavos

O carrinho vira linhas, e a **última é o total**, com o nome de quem recebe. Dinheiro é [`Decimal`](/conceitos/numeros-dinheiro-e-decimal-em-swift), nunca `Double`:

```swift main.swift
import Foundation

struct Item { let nome: String; let preco: Decimal; let quantidade: Int }
struct Linha: Equatable { let rotulo: String; let valor: Decimal }

func linhas(_ itens: [Item], entrega: Decimal, desconto: Decimal, loja: String) -> [Linha] {
    var resultado = itens.map {
        Linha(rotulo: "\($0.quantidade)x \($0.nome)", valor: $0.preco * Decimal($0.quantidade))
    }
    let produtos = resultado.reduce(Decimal(0)) { $0 + $1.valor }
    let abatido = min(desconto, produtos)          // o desconto não paga a entrega
    if abatido > 0 { resultado.append(Linha(rotulo: "Desconto", valor: -abatido)) }
    resultado.append(Linha(rotulo: "Entrega", valor: entrega))
    resultado.append(Linha(rotulo: loja, valor: produtos - abatido + entrega))
    return resultado
}

let carrinho = [
    Item(nome: "Semente de hortelã", preco: Decimal(string: "7.90")!, quantidade: 3),
    Item(nome: "Vaso de barro", preco: Decimal(string: "32.10")!, quantidade: 1)
]
for linha in linhas(carrinho, entrega: 12, desconto: 5, loja: "Minha Horta") {
    let valor = linha.valor.formatted(.currency(code: "BRL").locale(Locale(identifier: "pt_BR")))
    print(linha.rotulo, valor)
}
```

```text
3x Semente de hortelã R$ 23,70
1x Vaso de barro R$ 32,10
Desconto -R$ 5,00
Entrega R$ 12,00
Minha Horta R$ 62,80
```

Confira: 23,70 mais 32,10 dão 55,80. Menos 5, mais 12, são 62,80.

O servidor **refaz** essa soma com os preços dele. O valor que vem do aplicativo serve para mostrar, e não para cobrar: alguém pode alterar o aplicativo e mandar um vaso por um centavo.

## O botão e a folha

```swift BotaoPagar.swift
import PassKit
import SwiftUI

struct BotaoPagar: View {
    let linhas: [(rotulo: String, valor: Decimal)]
    let cobrar: (Data) async throws -> Void
    let concluido: () -> Void
    @State private var pago = false

    var body: some View {
        PayWithApplePayButton(.buy, request: pedido) { fase in
            switch fase {
            case .willAuthorize:
                break
            case .didAuthorize(let pagamento, let responder):
                Task {
                    do {
                        try await cobrar(pagamento.token.paymentData)
                        pago = true
                        responder(PKPaymentAuthorizationResult(status: .success, errors: nil))
                    } catch {
                        responder(PKPaymentAuthorizationResult(status: .failure, errors: nil))
                    }
                }
            case .didFinish:
                if pago { concluido() }
            @unknown default:
                break
            }
        } fallback: {
            Text("Escolha cartão ou Pix abaixo.")
        }
        .frame(height: 48)
    }

    private var pedido: PKPaymentRequest {
        let pedido = PKPaymentRequest()
        pedido.merchantIdentifier = "merchant.br.minhahorta"
        pedido.countryCode = "BR"
        pedido.currencyCode = "BRL"
        pedido.merchantCapabilities = .threeDSecure
        pedido.supportedNetworks = [.visa, .masterCard, .elo, .amex]
        pedido.requiredShippingContactFields = [.postalAddress, .name, .phoneNumber]
        pedido.paymentSummaryItems = linhas.map {
            PKPaymentSummaryItem(label: $0.rotulo, amount: NSDecimalNumber(decimal: $0.valor))
        }
        return pedido
    }
}
```

As três fases contam a história:

- **`willAuthorize`**: a pessoa está prestes a confirmar.
- **`didAuthorize`**: ela confirmou com o rosto. O dinheiro **ainda não saiu**. Você recebe o pacote e precisa **responder**. Enquanto não responde, a folha fica girando.
- **`didFinish`**: a folha fechou, pagando ou não. Por isso o `pago` guarda o que aconteceu.

O `fallback` aparece para quem não pode usar o Apple Pay. A loja precisa de outro caminho.

## O caminho do pacote

**Do rosto ao vaso**

```fluxo
A pessoa confirma na folha
O aplicativo recebe o pacote cifrado
O servidor confere preço e estoque
A empresa de pagamentos abre o pacote e cobra
O servidor responde que deu certo
A folha mostra o sinal verde
```

O pacote **não** é o cartão. Dentro dele vai um número de conta próprio daquele aparelho, e um código que vale para **esta** compra. Um vazamento no seu banco de dados não expõe cartão nenhum, desde que você não guarde o pacote. Guarde só o número do pedido e a resposta da cobrança.

## Os casos chatos

| Acontece | Faça |
| --- | --- |
| A rede cai depois de mandar | Mande sempre um **identificador do pedido**. O servidor reconhece a repetição e não cobra duas vezes |
| O endereço não é atendido | Responda com `PKPaymentRequest.paymentShippingAddressUnserviceableError`, e a folha aponta o campo |
| O item acabou | Confira o estoque **antes** de cobrar |
| Pagamento negado | Responda `.failure`. A folha avisa, e a pessoa tenta outro cartão |

> [!sim] Ponha o botão no produto
>
> Quem quer um vaso só não precisa de carrinho, cadastro e senha. O Apple Pay já traz endereço e telefone. O botão ao lado do preço encurta o caminho para um toque.

> [!nao] Não peça tudo na folha
>
> Cada campo em `requiredShippingContactFields` é um dado que você passa a guardar. Para retirada na loja, o nome basta.

> [!atencao] Use o botão da Apple como ele é
>
> Cor, texto e tamanho mínimo têm regra, e o `PayWithApplePayButton` já cumpre todas. Um desenho próprio com o símbolo é recusado. Você escolhe entre `.buy`, `.checkout`, `.donate` e outros textos prontos.
