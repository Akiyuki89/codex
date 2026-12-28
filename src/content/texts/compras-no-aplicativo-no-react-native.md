> [!definicao]
>
> Uma **compra no aplicativo** é paga **pela loja**, com o cartão que a pessoa já tem nela. A loja cobra, e entrega ao aplicativo um **recibo assinado**. O seu servidor confere esse recibo e libera o que foi comprado.

> [!analogia] A bilheteria oficial do parque
>
> No parque, quem vende ingresso é a **bilheteria oficial**, que fica com uma parte. Você, dono do brinquedo, não pega em dinheiro: recebe um **bilhete**, confere na **central** se é verdadeiro e só então abre a catraca. Depois **carimba**, para ele não ser usado de novo. Bilhete que ninguém carimba, o parque **devolve o dinheiro**. Já a pipoca é sua, e você cobra como quiser.

```animacao
bilheteria-do-parque-rn
```

## A primeira pergunta

| O que se vende | Como se cobra |
| --- | --- |
| Assinatura, filtro, moeda de jogo, curso em vídeo | Pela **loja**, que é o caminho comum |
| Tomate, corrida, ingresso de show, consulta | **Fora** da loja: Pix, cartão |

Vale o que é **usado dentro do aplicativo**. A Dona Cida vende tomate: a Feirinha usa Pix, e nem poderia usar a loja. Já o plano “Barraca Destaque”, com relatórios para o vendedor, é digital.

## Quanto fica com a loja

Estes são os números publicados pelas duas empresas para o **Brasil**, conferidos em dezembro de 2026:

| Loja | A maioria dos desenvolvedores | Os maiores |
| --- | --- | --- |
| App Store | 10%, mais 5% se a cobrança for pelo sistema da Apple | 21%, mais os mesmos 5% |
| Google Play | 15% sobre o primeiro milhão de dólares do ano | 30% sobre o que passar disso |

Assinatura paga menos: 15% no Google e, na Apple, os 10% depois do primeiro ano.

A tabela da Apple nasceu de um acordo com o CADE, em junho de 2026. Ela também liberou, aqui, **outro meio de pagamento** dentro do aplicativo e link para pagar no site, com comissão e regras próprias. A do Google está mudando país por país: baixou nos Estados Unidos e na Europa em 2026, e a empresa promete chegar ao resto do mundo até setembro de 2027.

Números assim envelhecem rápido. **Confira a página oficial** antes de fechar o seu preço.

## Os tipos

- **Consumível**: gasta e compra de novo. Moedas.
- **Não consumível**: compra uma vez, vale para sempre.
- **Assinatura**: renova sozinha, até cancelarem.

São cadastrados no painel de cada loja, com um código. A biblioteca mais usada com o Expo é a **`expo-iap`**, que fala com o StoreKit 2 e com o Google Play Billing. Não roda no Expo Go.

## Conferir é no servidor

O aplicativo está na mão de outra pessoa. Uma linha como `if (comprou) liberar()` é trocada em minutos. O recibo é um texto **assinado pela loja**, e o seu servidor pergunta a ela se vale.

```ts src/caixa.ts
import { createPurchaseFlow, toPurchaseConfirmationRequest, type PurchaseConfirmation } from 'expo-iap';

const CONSUMIVEIS = new Set(['moedas_100']);

export const caixa = (lerToken: () => Promise<string>) =>
  createPurchaseFlow({
    isConsumable: (produto) => CONSUMIVEIS.has(produto),
    confirmWithBackend: async (compra): Promise<PurchaseConfirmation> => {
      const resposta = await fetch('https://api.feirinha.app/compras', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${await lerToken()}` },
        body: JSON.stringify(toPurchaseConfirmationRequest(compra)),
      });
      if (resposta.status === 422) return { status: 'invalid' };
      if (!resposta.ok) return { status: 'verification_delayed', retryAfterMs: 5000 };
      const { jaTinha } = (await resposta.json()) as { jaTinha: boolean };
      return { status: 'entitled', alreadyGranted: jaTinha };
    },
  });
```

O servidor, ao receber: confere na loja, vê se o **produto** e o **aplicativo** são os seus, grava a compra com um **código único**, libera o acesso e responde. Chegou o mesmo recibo duas vezes? Responde “já tinha”, e não dá em dobro.

## Finalizar por último

A ordem é o centro de tudo: **pagou → conferiu → liberou → finalizou**.

**Finalizar** é o carimbo. Ele avisa a loja que você entregou.

- Finalizar **antes** de liberar: caiu a rede, a pessoa pagou e não recebeu, e a loja acha que está tudo certo.
- **Nunca** finalizar: o Google devolve o dinheiro em três dias, e o iPhone entrega a mesma compra a cada abertura.

O `createPurchaseFlow` cuida disso: finaliza só depois do `entitled`, e, na abertura, **procura as que ficaram pelo meio**.

## A tela

```tsx plano-destaque.tsx
import { useIAP, type Purchase, type PurchaseFlow } from 'expo-iap';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

const PLANO = 'destaque_mensal';

export function PlanoDestaque({ caixa }: { caixa: PurchaseFlow<Purchase> }) {
  const [aviso, setAviso] = useState('');
  const { connected, subscriptions, fetchProducts, requestPurchase } = useIAP({
    purchaseFlow: caixa,
    onPurchaseFlowOutcome: ({ status }) => {
      if (status.status === 'entitled') setAviso('Tudo certo! Seu plano está ativo.');
      else if (status.status === 'store_pending') setAviso('Pagamento em análise. Avisamos quando cair.');
      else setAviso('Recebemos a compra e estamos confirmando.');
    },
    onPurchaseError: (erro) => setAviso(erro.code === 'user-cancelled' ? '' : 'A loja não concluiu a compra.'),
  });

  useEffect(() => {
    if (connected) void fetchProducts({ skus: [PLANO], type: 'subs' });
  }, [connected, fetchProducts]);

  const plano = subscriptions.find(({ id }) => id === PLANO);
  if (!plano) return <Text>Consultando a loja…</Text>;

  const oferta = plano.platform === 'android' ? plano.subscriptionOffers?.[0]?.offerTokenAndroid : undefined;

  const assinar = () =>
    requestPurchase({
      type: 'subs',
      request: {
        apple: { sku: PLANO },
        google: { skus: [PLANO], subscriptionOffers: oferta ? [{ sku: PLANO, offerToken: oferta }] : [] },
      },
    });

  return (
    <View style={{ gap: 12 }}>
      <Text>{plano.title}</Text>
      <Text>{`${plano.displayPrice} por mês. Renova até você cancelar.`}</Text>
      <Pressable role="button" onPress={() => void assinar()}>
        <Text>Assinar</Text>
      </Pressable>
      <Pressable role="button" onPress={() => void caixa.recoverPurchases({ includeFinished: true })}>
        <Text>Restaurar compras</Text>
      </Pressable>
      <Text role="status">{aviso}</Text>
    </View>
  );
}
```

- **`displayPrice`** vem da loja, com a moeda e o imposto da pessoa. Um “R$ 19,90” escrito no código estará errado para alguém.
- A resposta não vem do `requestPurchase`, e sim depois, pelo **evento**. A compra pode terminar com o aplicativo fechado.
- **Cancelou** não é erro: não mostre nada.
- **Pendente** existe: um meio de pagamento que demora a compensar, a autorização dos pais. Não libere ainda.
- **Restaurar** devolve as compras a quem trocou de celular. A Apple recusa quem não tem.

## A assinatura muda sem você

A pessoa cancela **na loja**, e não no seu aplicativo. O cartão vence. Ela pede o dinheiro de volta. As lojas avisam o seu **servidor**: App Store Server Notifications e, no Google, notificações em tempo real para desenvolvedores. O aplicativo só pergunta ao servidor: “ela tem acesso?”.

> [!sim] Teste sem gastar
>
> As duas lojas têm contas de teste, em que um mês passa em poucos minutos. Teste renovação, cancelamento e cartão recusado.

> [!sim] Um serviço pronto
>
> Há empresas que cuidam da conferência e dos avisos, como o RevenueCat. Para uma equipe pequena, costuma compensar.

> [!nao] Esconder como cancelar
>
> Ponha um link para a página de assinaturas da loja. É regra das lojas, e o Código de Defesa do Consumidor pede clareza.

> [!atencao] Desligue o wi-fi depois de pagar
>
> É o teste que quase ninguém faz. Pague, corte a rede antes da confirmação, feche o aplicativo à força. Abra de novo no dia seguinte: o acesso tem de aparecer **sozinho**. Quem pagou e não recebeu não reclama com você. Pede o dinheiro de volta e dá uma estrela.
