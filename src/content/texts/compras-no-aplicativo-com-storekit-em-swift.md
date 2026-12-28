> [!definicao]
>
> O **StoreKit** vende dentro do aplicativo: assinaturas, itens que se compram uma vez e itens que se gastam. Quem cobra é a App Store, com a conta que a pessoa já tem. Seu código mostra os produtos, pede a compra e **libera** o que foi pago, com base numa **transação** assinada pela Apple.

> [!analogia] As fichas da quermesse
>
> Na quermesse, você não paga na barraca do pastel. Compra uma **ficha** no caixa, e a barraca confere a ficha. O pasteleiro não mexe em dinheiro nem em troco. Mas ele tem duas obrigações: conferir se a ficha é **da festa**, e não um papel recortado, e **rasgar** a ficha só depois de entregar o pastel. Se rasgar antes e o óleo acabar, a pessoa pagou e ficou sem.

```animacao
fichas-da-quermesse-sw
```

## Os tipos de produto

| Tipo | Na Minha Horta | Volta sozinho em outro aparelho? |
| --- | --- | --- |
| **Assinatura** com renovação automática | Horta Plus, por mês ou por ano | Sim |
| **Não consumível** | Pacote de ícones | Sim |
| **Consumível** | 10 perguntas ao agrônomo | Não. Você guarda o saldo |
| Assinatura sem renovação | Curso de verão | Sim, mas você controla o fim |

E o que **não** entra aqui: sementes e vasos entregues em casa. Produto físico usa [Apple Pay](/conceitos/apple-pay-em-swift) ou cartão. A regra da loja separa pelo uso: o que se consome **dentro** do aplicativo passa pela compra da Apple.

## Uma loja em poucas linhas

```swift TelaPlus.swift
import StoreKit
import SwiftUI

struct TelaPlus: View {
    @Environment(Direitos.self) private var direitos

    var body: some View {
        SubscriptionStoreView(groupID: "21600001") {
            VStack {
                Image(systemName: "leaf.fill").font(.largeTitle)
                Text("Horta Plus").font(.title.bold())
                Text("Fotos sem limite, previsão de chuva e lembretes para a família.")
            }
        }
        .storeButton(.visible, for: .restorePurchases)
        .onInAppPurchaseCompletion { _, resultado in
            await direitos.tratar(resultado)
        }
    }
}
```

`SubscriptionStoreView` busca os planos, mostra preço, período, teste grátis e a moeda da pessoa, e faz a compra. Para itens avulsos, há a `ProductView` e a `StoreView`.

O desenho é seu? Use `Product.products(for:)` para buscar, mostre `produto.displayPrice` e compre com a ação `purchase` do ambiente do SwiftUI. Nunca escreva “R$ 14,90” no código: o preço muda por país e por promoção.

## Quem tem direito

Aqui moram os erros caros. A pergunta “essa pessoa é Plus?” tem mais casos do que parece. Com um tipo nosso, dá para testar todos:

```swift main.swift
import Foundation

struct Compra {
    let produto: String
    var expira: Date?
    var carenciaAte: Date?      // o cartão falhou, e a loja ainda está tentando
    var devolvidaEm: Date?      // reembolso
}

func direitos(_ compras: [Compra], agora: Date) -> Set<String> {
    var ativos: Set<String> = []
    for compra in compras where compra.devolvidaEm == nil {
        let fim = [compra.expira, compra.carenciaAte].compactMap(\.self).max()
        if fim.map({ $0 > agora }) ?? true { ativos.insert(compra.produto) }
    }
    return ativos
}

let agora = Date(timeIntervalSince1970: 1_798_480_000)
let dia: TimeInterval = 86_400

let casos: [(String, Compra)] = [
    ("em dia", Compra(produto: "plus", expira: agora + 12 * dia)),
    ("venceu ontem", Compra(produto: "plus", expira: agora - dia)),
    ("venceu, na carência", Compra(produto: "plus", expira: agora - dia, carenciaAte: agora + 5 * dia)),
    ("reembolsada", Compra(produto: "plus", expira: agora + 12 * dia, devolvidaEm: agora - dia)),
    ("ícones, para sempre", Compra(produto: "icones"))
]
for (nome, compra) in casos {
    print(nome, "->", direitos([compra], agora: agora).sorted())
}
```

```text
em dia -> ["plus"]
venceu ontem -> []
venceu, na carência -> ["plus"]
reembolsada -> []
ícones, para sempre -> ["icones"]
```

A boa notícia: o StoreKit já faz quase toda essa conta. `Transaction.currentEntitlements` entrega só o que está **valendo**: itens não consumíveis, assinaturas ativas ou em carência. As vencidas e as devolvidas ficam de fora.

```swift Direitos.swift
import Observation
import StoreKit

@MainActor
@Observable
final class Direitos {
    private(set) var ativos: Set<String> = []
    @ObservationIgnored private var escuta: Task<Void, Never>?

    var temPlus: Bool { !ativos.isDisjoint(with: ["plus.mensal", "plus.anual"]) }

    func comecar() {
        guard escuta == nil else { return }
        escuta = Task {
            await atualizar()
            for await resultado in Transaction.updates {
                await receber(resultado)
            }
        }
    }

    func atualizar() async {
        var novos: Set<String> = []
        for await resultado in Transaction.currentEntitlements {
            if case .verified(let transacao) = resultado { novos.insert(transacao.productID) }
        }
        ativos = novos
    }

    func tratar(_ resultado: Result<Product.PurchaseResult, any Error>) async {
        guard case .success(.success(let verificacao)) = resultado else { return }
        await receber(verificacao)
    }

    private func receber(_ resultado: VerificationResult<Transaction>) async {
        guard case .verified(let transacao) = resultado else { return }
        await atualizar()
        await transacao.finish()
    }
}
```

- **`.verified`** é a ficha com o carimbo certo. O StoreKit confere a assinatura da Apple. O que vier `.unverified` não libera nada.
- **`updates`** traz o que aconteceu **longe da tela**: a renovação do mês, a compra feita no iPad, o reembolso, a aprovação do pai. Por isso a escuta começa na **abertura** do aplicativo, e não na tela da loja.
- **`finish()`** vem depois de entregar. Uma transação sem `finish` volta na próxima abertura, e é isso que salva a compra quando o aplicativo fecha no meio.

## O resultado de uma compra

| Resultado | O que houve | A tela |
| --- | --- | --- |
| `.success(.verified)` | Pago | Libera |
| `.success(.unverified)` | A assinatura não confere | Não libera, e sugere tentar de novo |
| `.pending` | Falta uma aprovação, como a dos pais | “Avisaremos quando for aprovada” |
| `.userCancelled` | Mudou de ideia | Nada. Não é erro |

## Testar sem gastar

No Xcode, crie um arquivo **StoreKit Configuration** e escolha-o no esquema, em Options. A partir daí, os produtos existem **no seu projeto**, sem internet e sem App Store Connect. Dá para acelerar o tempo e ver a assinatura vencer, pedir reembolso e simular a aprovação dos pais. Depois vêm o ambiente de testes da Apple (sandbox) e o TestFlight.

## Quando o servidor entra

Se o que foi pago mora no servidor, como as perguntas ao agrônomo, quem libera é **ele**. O aplicativo manda a transação assinada (`jwsRepresentation`), e o servidor confere a assinatura. Passe também o `appAccountToken`, um UUID da conta, na hora da compra: é ele que liga o pagamento à pessoa certa. As renovações e os reembolsos chegam ao servidor pelas notificações da App Store.

> [!sim] Restaurar está sempre à mão
>
> Os direitos aparecem sozinhos quase sempre. Mesmo assim, ofereça **Restaurar compras**, com `AppStore.sync()`. A loja cobra um jeito de restaurar, e ele resolve o caso de quem trocou de conta. Como o pedido pode mostrar uma tela de senha, só o chame quando a pessoa tocar.

> [!nao] Não guarde pago = true
>
> Um `Bool` no `UserDefaults` não vence, não sabe do reembolso e se altera com um programa qualquer. Pergunte ao StoreKit a cada abertura. Ele guarda os direitos no aparelho e responde até sem internet.

> [!atencao] A assinatura também é promessa
>
> Diga antes o que ela dá, quanto custa e como cancelar, e ponha o atalho `.manageSubscriptionsSheet` nos ajustes. Quem mostra a porta de saída recebe menos pedido de reembolso e menos nota baixa.
