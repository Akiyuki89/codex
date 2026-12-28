> [!definicao]
>
> O **Google Tag Manager** (GTM) é um **distribuidor de avisos**: o site conta o que aconteceu, e ele repassa. O **dataLayer** é a lista desses avisos. O **Google Analytics 4** (GA4) é a ferramenta que recebe os avisos e mostra **o que as pessoas fazem no site**.

> [!analogia] O varal da cozinha
>
> O garçom não grita o pedido para cada cozinheiro. Ele pendura a comanda **no varal**. O da chapa pega o que é dele, o das bebidas também, e o caixa anota o valor. Se amanhã chegar um confeiteiro, o garçom não muda nada: **a comanda já está lá**.

```animacao
varal-da-cozinha-trafego
```

## Quem é quem

| Nome | O que é |
| --- | --- |
| **Tag** | Um pedaço de código que avisa uma ferramenta |
| **Acionador** (*trigger*) | Quando a *tag* deve rodar |
| **Variável** | Um valor lido da página ou do dataLayer |
| **Contêiner** | O conjunto disso tudo para um site |

## A compra no dataLayer

O formato do comércio eletrônico do GA4 põe os dados dentro de `ecommerce`:

```js compra.mjs
const dataLayer = []

function anunciarCompra(pedido) {
  dataLayer.push({ ecommerce: null })
  dataLayer.push({
    event: 'purchase',
    ecommerce: {
      transaction_id: pedido.numero,
      currency: 'BRL',
      value: pedido.itens.reduce((s, i) => s + i.centavos * i.quantidade, 0) / 100,
      shipping: pedido.freteCentavos / 100,
      items: pedido.itens.map((i) => ({
        item_id: i.codigo, item_name: i.nome, price: i.centavos / 100, quantity: i.quantidade,
      })),
    },
  })
}

anunciarCompra({
  numero: 'P-1001', freteCentavos: 1500,
  itens: [{ codigo: 'CAFE-250', nome: 'Café 250 g', centavos: 4500, quantidade: 4 }],
})
console.log(JSON.stringify(dataLayer.at(-1), null, 2))
```

```bash
node compra.mjs
```

```text
{
  "event": "purchase",
  "ecommerce": {
    "transaction_id": "P-1001",
    "currency": "BRL",
    "value": 180,
    "shipping": 15,
    "items": [
      {
        "item_id": "CAFE-250",
        "item_name": "Café 250 g",
        "price": 45,
        "quantity": 4
      }
    ]
  }
}
```

No navegador, a lista é `window.dataLayer`. Repare em três coisas:

- `ecommerce: null` vem antes, para **limpar** os produtos do aviso anterior.
- `transaction_id` acompanha toda compra. É ele que evita contar o mesmo pedido duas vezes.
- `value` é a soma de preço vezes quantidade. O frete vai no próprio campo.

## Com ou sem GTM?

| | Código direto | GTM |
| --- | --- | --- |
| Poucas ferramentas, equipe técnica | Bom | Uma camada a mais |
| Muitas ferramentas, que mudam | Trabalhoso | Bom |
| Revisão de código | Já existe | Precisa ser criada |

O GTM também tem versão **de servidor**: o navegador fala com um endereço seu, e ele repassa. Os motivos estão em [pixel ou servidor](/conceitos/pixel-ou-servidor).

## Leitura no GA4

O GA4 chama de **evento principal** (*key event*) a ação que você marca como importante. Ele responde bem a perguntas sobre comportamento: de onde vieram, onde desistiram, que páginas leram. Para dinheiro, quem manda é o banco de dados da loja.

## Um contêiner é código em produção

Quem tem permissão de publicar no GTM consegue rodar **qualquer script** na página de pagamento. Trate como acesso ao servidor:

- poucas pessoas publicam, com verificação em duas etapas;
- cada versão leva nome e motivo;
- teste no modo de visualização antes de publicar;
- *tags* sem dono são removidas a cada trimestre.

## Quando usar

> [!sim] Um dataLayer mesmo sem GTM
>
> Um lugar único para anunciar fatos ajuda em qualquer ferramenta.

> [!nao] Ler dados da tela
>
> Pegar o valor da compra do texto “R$ 200,00” quebra no dia em que o designer mudar a frase.

## O erro mais comum

Instalar a mesma ferramenta **duas vezes**: uma no código, outra no GTM. Tudo dobra, e o relatório parece ótimo. Antes de criar a *tag*, procure o código dela no projeto.

> [!atencao] Ele espera a permissão
>
> As *tags* de anúncio e de análise só devem agir conforme a escolha da pessoa. O [Consent Mode](/conceitos/consent-mode) leva essa escolha até elas, e a escolha tem de vir **antes** da primeira *tag*.
