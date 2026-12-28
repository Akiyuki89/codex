> [!definicao]
>
> **Compra no aplicativo** é a venda de algo **digital**, usado dentro do próprio aplicativo: uma assinatura, um recurso a mais, moedas de jogo. Quem cobra é a **loja**, Google Play ou App Store, com o cartão que a pessoa já cadastrou nela. O aplicativo pede a compra, espera o resultado e **entrega** o que foi pago.

> [!analogia] A ficha do parque
>
> No parque, você não paga na roda-gigante. Vai ao **caixa**, compra a ficha e leva até o brinquedo. O operador não aceita qualquer rodela de metal: ele **confere a ficha**. Só depois que você entra é que ele a guarda na caixa. Se chover bem nessa hora, a ficha continua sua, e vale amanhã. Pior seria guardar a ficha primeiro e, então, descobrir que o brinquedo quebrou.

```animacao
ficha-do-parque-fl
```

## O que precisa passar pela loja

| O que se vende | Por onde |
| --- | --- |
| Assinatura do clube, com audiolivros no aplicativo | **Loja** |
| Tirar anúncios, liberar um tema | **Loja** |
| Um livro usado, entregue em casa | Cartão ou Pix, **fora** da loja |
| A oficina de restauro, no sábado, na praça | Cartão ou Pix, **fora** da loja |

A regra é das duas lojas, e errar para qualquer lado dá recusa: vender audiolivro por Pix, ou cobrar um livro de papel pela loja.

> **As regras mudam por país.** Nos Estados Unidos, a App Store já aceita botões que levam a outro meio de pagamento. A Google Play tem programas de cobrança alternativa em alguns lugares. Leia as páginas atuais de [pagamentos da Google Play](https://support.google.com/googleplay/android-developer/answer/9858738) e a [regra 3.1 da App Store](https://developer.apple.com/app-store/review/guidelines/) antes de desenhar a tela.

## Os tipos de produto

- **Consumível**: acaba e se compra de novo. Moedas, créditos.
- **Não consumível**: compra-se uma vez e vale para sempre. Tirar os anúncios.
- **Assinatura**: renova sozinha até a pessoa cancelar, **na loja**.

Você os cadastra no painel de cada loja, com um identificador. No Flutter, o pacote oficial **`in_app_purchase`** fala com as duas.

## O caminho de uma compra

**Da ficha ao brinquedo**

```fluxo
A tela pede a compra: a loja abre a janela dela
A loja responde pelo stream: comprada, pendente ou erro
O aplicativo manda o comprovante ao seu servidor
O servidor confere na loja e libera o acesso
O aplicativo mostra o que foi liberado
Só então: completePurchase
```

Três detalhes desse caminho mudam o código todo:

1. **`buyNonConsumable` não devolve a compra.** Ela chega pelo `purchaseStream`, às vezes depois de o aplicativo ter fechado e reaberto. Por isso a escuta começa **na abertura**, e não na tela de venda.
2. **`pending` existe.** Pagamento em dinheiro ou aprovação dos pais demora horas. Nada é entregue até virar `purchased`.
3. **`completePurchase` vem por último.** É ele que diz à loja “entreguei”. Sem ele, a Google Play **devolve o dinheiro em 3 dias**, e a App Store repete a compra a cada abertura.

## O caixa

Uma classe cuida disso para o aplicativo inteiro. Ela não conhece tela nem servidor: recebe duas funções.

```dart caixa.dart
import 'dart:async';

import 'package:in_app_purchase/in_app_purchase.dart';

/// O que a tela precisa mostrar.
enum Aviso { esperando, liberado, recusado, falhou, tentarMaisTarde }

class Caixa {
  Caixa(this._loja, {required this.conferir, required this.avisar});

  final InAppPurchase _loja;

  /// Manda o comprovante ao servidor. `true`: vale, e o acesso está liberado.
  final Future<bool> Function(PurchaseDetails compra) conferir;
  final void Function(String produto, Aviso aviso) avisar;

  StreamSubscription<void>? _escuta;

  /// Na abertura do aplicativo, antes do runApp.
  void abrir() => _escuta ??= _loja.purchaseStream.listen(_receber);

  Future<void> fechar() async => _escuta?.cancel();

  Future<void> assinar(ProductDetails clube) =>
      _loja.buyNonConsumable(purchaseParam: PurchaseParam(productDetails: clube));

  Future<void> restaurar() => _loja.restorePurchases();

  Future<void> _receber(List<PurchaseDetails> compras) async {
    for (final compra in compras) {
      try {
        await _tratar(compra);
      } on Exception {
        // Sem confirmar: a loja manda de novo na próxima abertura.
        avisar(compra.productID, Aviso.tentarMaisTarde);
      }
    }
  }

  Future<void> _tratar(PurchaseDetails compra) async {
    switch (compra.status) {
      case PurchaseStatus.pending:
        avisar(compra.productID, Aviso.esperando);
        return;
      case PurchaseStatus.canceled:
        break; // A pessoa sabe que desistiu.
      case PurchaseStatus.error:
        avisar(compra.productID, Aviso.falhou);
      case PurchaseStatus.purchased || PurchaseStatus.restored:
        final vale = await conferir(compra);
        avisar(compra.productID, vale ? Aviso.liberado : Aviso.recusado);
    }
    if (compra.pendingCompletePurchase) await _loja.completePurchase(compra);
  }
}
```

O ponto que mais importa está no `catch`. Se o servidor não respondeu, a compra **não é confirmada**. O dinheiro já saiu, e a loja lembra dela por nós.

Vamos provar, com uma loja de mentira. A internet cai na primeira tentativa, e a pessoa abre o aplicativo de novo:

```dart
import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:in_app_purchase/in_app_purchase.dart';

import 'caixa.dart';

/// Repete o que não foi confirmado, como as lojas fazem.
class LojaDeMentira extends Fake implements InAppPurchase {
  final _saida = StreamController<List<PurchaseDetails>>.broadcast();
  final abertas = <PurchaseDetails>[];

  @override
  Stream<List<PurchaseDetails>> get purchaseStream => _saida.stream;

  @override
  Future<void> completePurchase(PurchaseDetails compra) async => abertas.remove(compra);

  Future<void> entregar() async {
    _saida.add([...abertas]);
    await Future<void>.delayed(Duration.zero);
  }
}

PurchaseDetails compra(PurchaseStatus status) => PurchaseDetails(
  productID: 'clube_mensal',
  status: status,
  transactionDate: '0',
  verificationData: PurchaseVerificationData(
    localVerificationData: '',
    serverVerificationData: 'comprovante',
    source: 'teste',
  ),
)..pendingCompletePurchase = status != PurchaseStatus.pending;

void main() {
  test('nenhuma compra paga se perde', () async {
    final loja = LojaDeMentira();
    var temRede = false;
    final caixa = Caixa(
      loja,
      conferir: (_) async => temRede ? true : throw TimeoutException('sem rede'),
      avisar: (produto, aviso) => print('  $produto: ${aviso.name}'),
    )..abrir();

    print('aguardando o pagamento');
    loja.abertas.add(compra(PurchaseStatus.pending));
    await loja.entregar();

    print('pago, mas sem internet');
    loja.abertas
      ..clear()
      ..add(compra(PurchaseStatus.purchased));
    await loja.entregar();
    print('  por confirmar: ${loja.abertas.length}');

    print('aplicativo reaberto, com internet');
    temRede = true;
    await loja.entregar();
    print('  por confirmar: ${loja.abertas.length}');
    await caixa.fechar();
  });
}
```

```text
aguardando o pagamento
  clube_mensal: esperando
pago, mas sem internet
  clube_mensal: tentarMaisTarde
  por confirmar: 1
aplicativo reaberto, com internet
  clube_mensal: liberado
  por confirmar: 0
```

## Mostrar o preço

O preço vem **da loja**, já na moeda e no formato da pessoa. Nunca escreva “R$ 9,90” no código:

```dart vitrine.dart
import 'package:in_app_purchase/in_app_purchase.dart';

Future<List<ProductDetails>> planosDoClube(InAppPurchase loja) async {
  if (!await loja.isAvailable()) return const [];
  final resposta = await loja.queryProductDetails({'clube_mensal', 'clube_anual'});
  // Um identificador errado aparece em notFoundIDs, e não como exceção.
  assert(resposta.notFoundIDs.isEmpty, 'faltam: ${resposta.notFoundIDs}');
  return resposta.productDetails..sort((a, b) => a.rawPrice.compareTo(b.rawPrice));
}

String botao(ProductDetails plano) => 'Assinar por ${plano.price}';
```

Na Google Play, uma assinatura pode voltar **repetida**: uma vez para cada plano e cada oferta, como o mês grátis.

## O servidor é quem decide

O que o aplicativo diz pode ser forjado. O servidor recebe o `serverVerificationData` e pergunta à loja se é verdade:

- **Google Play**: pela API do Play Developer, com o código da compra.
- **App Store**: pela App Store Server API. O comprovante do StoreKit 2 é um texto assinado pela Apple.

E ele precisa ouvir **as notificações da loja**. Assinatura cancelada, cartão recusado e dinheiro devolvido acontecem com o aplicativo fechado. Quem só confere no momento da compra continua entregando para sempre. O acesso mora no servidor, ligado à **conta** da pessoa, e o aplicativo pergunta: “o clube está ativo?”.

| | `in_app_purchase` | RevenueCat (`purchases_flutter`) |
| --- | --- | --- |
| Conferência no servidor | Você escreve, para as duas lojas | Pronta |
| Notificações das lojas | Você recebe e trata | Prontas |
| Custo | Nenhum além da loja | Um serviço a mais, cobrado conforme a receita |
| Bom para | Um produto simples, equipe com servidor | Assinaturas, testes de preço, equipe pequena |

## Testar sem gastar

- **Google Play**: publique em [teste interno](/conceitos/teste-interno-e-testflight-no-flutter) e cadastre a conta como **testador de licença**. A assinatura mensal renova em minutos.
- **App Store**: use uma conta de **sandbox**, ou um arquivo de configuração do StoreKit no Xcode, sem conta nenhuma.
- Rode o roteiro difícil: sem internet no meio, pagamento pendente, compra na conta de outra pessoa, reinstalar e restaurar.

## Cuidados

- **Restaurar compras** precisa de um botão visível. A App Store recusa quem não tem.
- **Diga o que se está assinando** ao lado do botão: preço, período e renovação automática. Faltou, foi recusado.
- **A versão da biblioteca de cobrança vence.** A Google Play recusa atualizações com versões antigas dela. A 8 vale até 31 de agosto de 2027. O `in_app_purchase` atual já usa a 9: basta manter o pacote em dia.
- **A loja fica com uma parte**, e a fatia depende do programa em que você se inscreveu. Entre nesses números antes de definir o preço.

> [!sim] Confirmar depois de entregar
>
> Servidor conferiu, acesso liberado, tela atualizada e, por fim, `completePurchase`. Se algo cair no meio, a compra volta sozinha.

> [!nao] Liberar pelo aplicativo
>
> Um `clubeAtivo = true` salvo no aparelho quando o status vira `purchased`. É o primeiro valor que alguém altera, e não acompanha cancelamento nem troca de celular.

> [!atencao] Cancelar também é na loja
>
> O aplicativo não cancela a assinatura. Ofereça o atalho para a tela de assinaturas de cada loja e escreva até quando o acesso vale: quem cancela no dia 3 usa até o fim do período pago.
