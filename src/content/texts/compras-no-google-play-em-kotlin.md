> [!definicao]
>
> O **Google Play Billing** é o caixa da loja dentro do seu aplicativo. A **Play Billing Library** mostra o produto e abre a tela de pagamento do Google. O aplicativo nunca vê o cartão: recebe um **comprovante**, e o seu servidor confere com o Google se ele é verdadeiro.

> [!analogia] A ficha da cantina
>
> Na festa da escola, você paga no **caixa** e recebe uma **ficha**. No **balcão**, quem serve olha a ficha, **confere o carimbo** e risca, para ninguém usar duas vezes. Só então entrega o pastel. Se a fila anda e ninguém carimba a entrega, no fim da festa o caixa **devolve** o dinheiro.

```animacao
ficha-da-cantina-kt
```

## O que passa por aqui

O Passeador Plus, com relatórios e temas, é **digital**: vende-se pelo Google Play. O **passeio** com o cachorro acontece na rua, com uma pessoa. É serviço físico, e a política manda usar outro meio de pagamento, como cartão ou Pix.

| Tipo | Exemplo | Depois de entregar |
| --- | --- | --- |
| Compra única permanente | Tirar os anúncios | **Confirmar** (*acknowledge*) |
| Compra única que se gasta | Pacote de 10 relatórios | **Consumir** (*consume*), e pode comprar de novo |
| Assinatura | Passeador Plus, por mês | **Confirmar** a primeira. As renovações, não |

Os produtos e os preços são cadastrados no Play Console. O aplicativo conhece só o código, como `plus_mensal`.

## O caminho do dinheiro

**Da vontade à entrega**

```fluxo
O aplicativo pede os produtos ao Google
A pessoa paga na tela do Google
O aplicativo recebe o comprovante (token)
O servidor confere o token com o Google
O servidor libera e confirma a compra
```

## Mostrar e vender

A biblioteca é `com.android.billingclient:billing-ktx`, versão 9.2.1:

```kotlin Loja.kt
import android.app.Activity
import android.content.Context
import com.android.billingclient.api.*
import com.android.billingclient.api.BillingClient.BillingResponseCode
import com.android.billingclient.api.BillingClient.ProductType
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow

class Loja(context: Context) {
    private val _compras = MutableSharedFlow<Purchase>(extraBufferCapacity = 16)
    val compras = _compras.asSharedFlow()

    private val caixa = BillingClient.newBuilder(context)
        .setListener { resultado, novas ->
            if (resultado.responseCode == BillingResponseCode.OK) novas?.forEach(_compras::tryEmit)
        }
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection()
        .build()

    fun conectar(aoConectar: () -> Unit) = caixa.startConnection(object : BillingClientStateListener {
        override fun onBillingSetupFinished(resultado: BillingResult) {
            if (resultado.responseCode == BillingResponseCode.OK) aoConectar()
        }
        override fun onBillingServiceDisconnected() = Unit
    })

    suspend fun plano(): ProductDetails? {
        val produto = QueryProductDetailsParams.Product.newBuilder()
            .setProductId("plus_mensal").setProductType(ProductType.SUBS).build()
        val pergunta = QueryProductDetailsParams.newBuilder().setProductList(listOf(produto)).build()
        return caixa.queryProductDetails(pergunta).productDetailsList?.firstOrNull()
    }

    fun vender(activity: Activity, plano: ProductDetails, conta: String): BillingResult? {
        val oferta = plano.subscriptionOfferDetails?.firstOrNull() ?: return null
        val item = BillingFlowParams.ProductDetailsParams.newBuilder()
            .setProductDetails(plano).setOfferToken(oferta.offerToken).build()
        val pedido = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(listOf(item))
            .setObfuscatedAccountId(conta)
            .build()
        return caixa.launchBillingFlow(activity, pedido)
    }

    suspend fun jaCompradas(): List<Purchase> = caixa.queryPurchasesAsync(
        QueryPurchasesParams.newBuilder().setProductType(ProductType.SUBS).build(),
    ).purchasesList
}
```

- **O preço vem do Google**, já na moeda da pessoa. Não o escreva no código.
- **`launchBillingFlow`** só abre a tela. O resultado chega no **ouvinte**, e pode chegar depois, até com outra tela aberta.
- **`setObfuscatedAccountId`** amarra a compra à conta. Mande um código embaralhado, nunca o e-mail.
- **`jaCompradas`** roda a cada abertura. A pessoa pode ter pago e perdido a rede antes de o aplicativo saber, ou comprado em outro aparelho.

## Decidir no servidor

O token é o comprovante, e um comprovante pode ser copiado. Três perguntas, nesta ordem:

```kotlin Servidor.kt
enum class Situacao { PAGA, PENDENTE, CANCELADA }
data class Conferida(val situacao: Situacao, val conta: String)

class Balcao(private val google: (String) -> Conferida?) {
    private val usados = mutableMapOf<String, String>()

    fun entregar(token: String, conta: String): String {
        val compra = google(token) ?: return "negada: o Google não conhece este token"
        if (compra.situacao == Situacao.PENDENTE) return "aguarde: pagamento pendente"
        if (compra.situacao != Situacao.PAGA || compra.conta != conta) return "negada: não é desta conta"
        val dono = usados.putIfAbsent(token, conta)
        return if (dono == null) "liberada: confirmar ao Google" else "já estava liberada"
    }
}

fun main() {
    val noGoogle = mapOf(
        "tok-1" to Conferida(Situacao.PAGA, "ana"),
        "tok-2" to Conferida(Situacao.PENDENTE, "bruno"),
    )
    val balcao = Balcao(noGoogle::get)

    println(balcao.entregar("tok-1", "ana"))
    println(balcao.entregar("tok-1", "ana"))
    println(balcao.entregar("tok-1", "caio"))
    println(balcao.entregar("tok-2", "bruno"))
    println(balcao.entregar("tok-inventado", "davi"))
}
```

```text
liberada: confirmar ao Google
já estava liberada
negada: não é desta conta
aguarde: pagamento pendente
negada: o Google não conhece este token
```

Aqui, o Google é um mapa de mentira. No servidor de verdade, é a chamada `purchases.subscriptionsv2.get` da **Google Play Developer API**. E os `usados` moram no banco, com o token como chave única, para dois pedidos ao mesmo tempo não liberarem duas vezes.

- **Pendente** existe porque há quem pague em dinheiro, numa loja, ou precise da aprovação dos pais. Mostre “aguardando o pagamento”.
- **Confirmar** tem prazo de **três dias**. Sem isso, o Google estorna e tira o produto.

## A assinatura muda sozinha

A pessoa cancela, o cartão vence, o Google tenta de novo. Nada disso passa pelo aplicativo. O servidor fica sabendo pelas **Real-time Developer Notifications**, avisos que o Google manda a cada mudança. Eles dizem que **algo** mudou: consulte a API para saber o quê.

| Situação | O que fazer |
| --- | --- |
| Ativa | Liberado |
| Cancelada, com período já pago | Liberado até a data de fim |
| Em carência (cartão recusado) | Liberado, com aviso para acertar o cartão |
| Suspensa ou vencida | Bloqueado, com convite para voltar |

E mostre, dentro do aplicativo, um botão que leva à tela de assinaturas do Google Play. Quem não acha onde cancelar deixa uma estrela.

## Testar sem gastar

No Play Console, os **testadores de licença** compram com cartões de mentira, inclusive um que sempre recusa. As assinaturas de teste renovam em minutos. Para eles, serve até a versão de depuração, instalada direto do computador. Antes de publicar, faça uma compra real, com uma conta que não seja de teste.

> [!nao] `isPremium = true` no aplicativo
>
> Uma variável guardada no aparelho é trocada por quem quiser. Guarde o resultado para abrir rápido e sem rede, mas o que tem custo, como gerar relatório no servidor, o **servidor** confere de novo.

> [!atencao] Biblioteca com prazo de validade
>
> Cada versão principal da biblioteca vale cerca de dois anos. A 7 deixou de ser aceita em 31/08/2026, e a 8 vai até 31/08/2027. Pendure essa data no calendário do time: sem atualizar, a Play recusa a próxima publicação.
