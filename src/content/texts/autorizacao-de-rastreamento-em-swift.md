> [!definicao]
>
> ***App Tracking Transparency***, ou **ATT**, é a regra do iOS que obriga o aplicativo a **perguntar** antes de rastrear a pessoa. **Rastrear**, aqui, tem sentido preciso: ligar o que ela faz no seu aplicativo ao que faz nos **de outras empresas**, para mostrar anúncios, medir anúncios ou vender a informação.

> [!analogia] O promotor do shopping
>
> Você entra numa loja, olha uma panela e sai. Na saída, alguém de crachá diz: “posso **ir com você** pelas outras lojas e anotar o que você olha? É para mostrar ofertas melhores”. Não é proibido ele perguntar. O que ele não pode é ir atrás sem dizer nada. Nem dizer que, sem isso, você não entra. E o gerente da **própria** loja contar quantos olharam a panela é outra coisa.

```animacao
promotor-no-shopping-sw
```

## Precisa pedir?

| O que o aplicativo faz | Precisa? |
| --- | --- |
| Conta quantas pessoas abriram a tela de regas, para você melhorar | Não |
| Recebe relatórios de queda | Não |
| Usa uma rede de anúncios que cruza dados com outros aplicativos | **Sim** |
| Manda a lista de emails a uma rede social, para achar “pessoas parecidas” | **Sim**, mesmo com os emails embaralhados |
| Inclui uma biblioteca que reaproveita os dados para anúncios de terceiros | **Sim**, mesmo que você não use essa parte |
| Cruza dados só para barrar fraude | Não |

A quinta linha derruba muita gente. Quem responde pelo que uma biblioteca faz é **você**. Leia o [manifesto](/conceitos/manifesto-de-privacidade-em-swift) dela.

A Minha Horta não rastreia ninguém. Para ela, este artigo termina aqui, e este é o melhor caso: sem pedido, sem tela a mais, e uma linha bonita na página da loja.

## O número que o pedido libera

O iPhone tem um **identificador de publicidade**, o IDFA. Dois aplicativos que o leem sabem que é a mesma pessoa. Sem o sim, ele vem **todo em zeros**.

E não há atalho. Usar o email embaralhado, ou juntar pistas do aparelho para fazer um identificador próprio, também é rastrear, e a loja recusa.

## Pedir

No `Info.plist`, a frase que a pessoa vai ler, na chave `NSUserTrackingUsageDescription`. Sem ela, o aplicativo **fecha** ao pedir:

```text Info.plist
<key>NSUserTrackingUsageDescription</key>
<string>Usamos seus dados para mostrar anúncios de jardinagem em outros aplicativos.</string>
```

```swift Pedido.swift
import AppTrackingTransparency
import SwiftUI

struct Raiz: View {
    @Environment(\.scenePhase) private var fase
    let anuncios: ServicoDeAnuncios

    var body: some View {
        Hortas()
            .task(id: fase) {
                guard fase == .active,
                      ATTrackingManager.trackingAuthorizationStatus == .notDetermined else { return }
                let resposta = await ATTrackingManager.requestTrackingAuthorization()
                anuncios.iniciar(comRastreio: resposta == .authorized)
            }
    }
}
```

O pedido **só aparece com o aplicativo ativo**. Chamado cedo demais, na abertura, ele não mostra nada, e parece que a API não funciona. Por isso a espera pelo `.active`.

| Resposta | Significado |
| --- | --- |
| `.notDetermined` | Ainda não respondeu |
| `.authorized` | Sim |
| `.denied` | Não |
| `.restricted` | O aparelho não deixa nem perguntar, como o de uma criança |

Se a pessoa desligou nos Ajustes a opção de aplicativos **pedirem**, a resposta vem na hora, sem alerta nenhum.

## A ordem importa

A biblioteca de anúncios costuma começar a coletar **ao ser ligada**. Se ela liga na abertura e o pedido vem depois, você rastreou antes de perguntar. Um portão simples garante a ordem:

```swift Portao.swift
enum Resposta { case naoDeterminada, sim, nao, restrita }

struct Portao {
    private(set) var ligados: [String] = []

    /// A única porta por onde uma biblioteca é ligada.
    mutating func ligar(_ nome: String, rastreia: Bool, _ resposta: Resposta) -> String {
        switch (rastreia, resposta) {
        case (false, _), (true, .sim): ligados.append(nome); return "liga"
        case (true, .naoDeterminada): return "espera a resposta"
        case (true, .nao), (true, .restrita): return "não liga"
        }
    }
}
```

```swift main.swift
for resposta in [Resposta.naoDeterminada, .nao, .sim] {
    var portao = Portao()
    let quedas = portao.ligar("relatório de quedas", rastreia: false, resposta)
    let anuncios = portao.ligar("anúncios", rastreia: true, resposta)
    print("\(resposta) | quedas: \(quedas) | anúncios: \(anuncios)")
}
```

```text
naoDeterminada | quedas: liga | anúncios: espera a resposta
nao | quedas: liga | anúncios: não liga
sim | quedas: liga | anúncios: liga
```

O aplicativo inteiro funciona nos três casos. Só o portão dos anúncios muda.

## Perguntar sem empurrar

As regras da loja são claras sobre o que derruba um envio:

- Oferecer moedas, desconto ou conteúdo em troca do sim.
- Travar uma função até a pessoa aceitar.
- Mostrar antes uma tela que **imita** o alerta, ou uma foto dele com o botão “Permitir” em destaque.

Uma tela sua antes do alerta pode existir, para explicar. Ela tem **um** botão só, “Continuar”, que leva ao alerta. Sem “Permitir”, e sem “Agora não”.

## Na União Europeia

Por acordo com autoridades de concorrência, a partir do **iOS 27.2** há uma versão alternativa do pedido na União Europeia. É uma folha de tela cheia, com texto formatado e um botão opcional de informações adicionais, chamada por `requestTrackingAuthorization(preferExpandedInterface:additionalInformationAction:completionHandler:)`. Na Alemanha, França, Itália, Polônia e Romênia, só ela aparece. Lá também é possível perguntar de novo **um ano** depois da resposta. No resto do mundo, o alerta de sempre, uma vez.

## Anunciar sem rastrear

Para saber se um anúncio seu trouxe pessoas, há o **AdAttributionKit**. Ele conta instalações sem dizer quem instalou, e não depende desta permissão. Antes de pedir para seguir alguém, veja se ele basta.

> [!sim] Espere um momento que faça sentido
>
> Na primeira abertura, a pessoa ainda nem sabe o que o aplicativo faz, e o não é quase certo. Depois da terceira rega registrada, ela entende melhor a troca. Até lá, nada de ligar os anúncios com rastreio.

> [!nao] Não trate o não como um defeito
>
> Muita gente recusa, e o aplicativo precisa ficar inteiro, sem tela de insistência a cada abertura. Mostre anúncios comuns, sem cruzamento de dados.

> [!atencao] As etiquetas da loja também contam
>
> Se você pede para rastrear, a página da loja precisa dizer quais dados são usados para isso. Pedido no aplicativo e silêncio na página é motivo comum de recusa.
