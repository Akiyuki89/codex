> [!definicao]
>
> Uma página para **consultar**, com nomes conferidos em 27/12/2026. As fórmulas estão na [primeira cola](/conceitos/cheat-sheet-de-trafego-pago).

## Etiqueta do link

```text link.txt
https://graocedo.example/kit?utm_source=meta&utm_medium=paid_social&utm_campaign=natal_2026&utm_content=video_frete
```

| Parâmetro | Pergunta |
| --- | --- |
| `utm_source` | De que lugar? |
| `utm_medium` | Que tipo de mídia? |
| `utm_campaign` | Que campanha? |
| `utm_content` | Que anúncio? |
| `utm_term` | Que palavra? |

Tudo minúsculo, sem acento, sem dado pessoal. Mais em [UTMs](/conceitos/utms).

## Códigos de clique

| Plataforma | No endereço |
| --- | --- |
| Google Ads | `gclid`, `gbraid`, `wbraid` |
| Meta | `fbclid`, guardado como `_fbc` |
| TikTok | `ttclid` |
| Microsoft | `msclkid` |
| LinkedIn | `li_fat_id` |

Eles diferenciam maiúsculas. Guarde [sem alterar](/conceitos/click-ids).

## Nomes de eventos

| Fato | GA4 | Meta | TikTok |
| --- | --- | --- | --- |
| Viu produto | `view_item` | `ViewContent` | `ViewContent` |
| Pôs no carrinho | `add_to_cart` | `AddToCart` | `AddToCart` |
| Começou a pagar | `begin_checkout` | `InitiateCheckout` | `InitiateCheckout` |
| Cadastrou | `generate_lead` | `Lead` | `Lead` |
| Comprou | `purchase` | `Purchase` | `Purchase` |

No TikTok, `Purchase` e `Lead` substituíram `CompletePayment` e `SubmitForm` em 2025. Os nomes antigos continuam aceitos.

## Compra no dataLayer

```js compra.js
dataLayer.push({ ecommerce: null })
dataLayer.push({
  event: 'purchase',
  event_id: 'purchase:P-1001',
  ecommerce: {
    transaction_id: 'P-1001',
    value: 99.9,
    currency: 'BRL',
    items: [{ item_id: 'kit-coador', item_name: 'Kit coador', price: 99.9, quantity: 1 }],
  },
})
```

## Hash de e-mail

```js hash.mjs
import { createHash } from 'node:crypto'
const hash = (texto) => createHash('sha256').update(texto.trim().toLowerCase()).digest('hex')
console.log(hash(' Ana@Mail.example '))
console.log(hash('ana@mail.example') === hash(' Ana@Mail.example '))
```

```bash
node hash.mjs
```

```text
7f0d4910592408724f1860bc3faf02f793ec9704e13802e246203501f10d3b99
true
```

Continua sendo [dado pessoal](/conceitos/lgpd-no-trafego-pago).

## Contar uma vez só

| Destino | Chave |
| --- | --- |
| Meta | `event_name` + `event_id`, em 48 horas |
| TikTok | `event` + `event_id`, em 48 horas |
| Google Ads | `transaction_id`, na mesma ação de conversão |
| Seu banco | Restrição única em `(event_id, destino)` |

## Sinais do Consent Mode

| Sinal | Permite |
| --- | --- |
| `ad_storage` | Guardar *cookies* de anúncio |
| `ad_user_data` | Enviar dados da pessoa ao Google para anúncios |
| `ad_personalization` | Personalizar anúncios |
| `analytics_storage` | Guardar *cookies* de análise |

Comece tudo em `denied` e atualize com a [escolha da pessoa](/conceitos/consent-mode).

## Conferir uma compra

- [ ] O pedido está **pago** no banco.
- [ ] Um evento por pedido, com valor, moeda e hora do fato.
- [ ] Navegador e servidor com o **mesmo** `event_id`.
- [ ] Origem gravada junto com o pedido.
- [ ] Recusou *cookies*? Nada saiu para publicidade.
- [ ] Recarregar a página de obrigado **não** repete a compra.
- [ ] O reembolso corrige o valor.

## Quando o envio falha

| Resposta | Faça |
| --- | --- |
| 429 ou 5xx | Espere e [tente de novo](/conceitos/outbox-de-conversoes), com o mesmo `event_id` |
| 400 ou 422 | Pare e corrija o evento |
| 401 ou 403 | Renove o acesso |

> [!atencao] A ordem para investigar
>
> Banco, registro do evento, fila, resposta da plataforma, painel. Começar pelo painel é começar pelo lugar onde a informação chega **por último**.
