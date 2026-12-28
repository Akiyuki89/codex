> [!definicao]
>
> Um **evento de conversão** é o **registro de algo que aconteceu**: viu o produto, pôs no carrinho, comprou. Se ele nasce incompleto, nenhum relatório conserta depois.

> [!analogia] O recibo do mecânico
>
> Um papel escrito “conserto, 300” não serve para nada seis meses depois. Conserto **de quê**? **Quando**? De **qual carro**? O recibo bom traz número, data, placa, serviço, valor e assinatura. Um evento é um recibo que **um programa vai ler**, e ele não telefona para perguntar.

```animacao
recibo-do-mecanico-trafego
```

## O que não pode faltar

| Pergunta | Campo | Exemplo |
| --- | --- | --- |
| Qual registro é este? | `eventId` | `purchase:P-1001` |
| O que aconteceu? | `eventName` | `purchase` |
| Quando aconteceu? | `occurredAt` | `2026-12-27T15:04:05Z` |
| Qual pedido? | `transactionId` | `P-1001` |
| Quanto valeu? | `valueMinorUnits`, `currency` | `20000`, `BRL` |
| De onde veio? | `attribution` | UTMs e click IDs |
| Com que permissão? | `consent` | O que a pessoa aceitou |

```ts evento.ts
type ConversionEvent = {
  eventId: string
  eventName: 'lead' | 'purchase' | 'refund'
  occurredAt: string
  transactionId: string
  valueMinorUnits: number
  currency: string
  attribution: Record<string, string>
  consent: { ads: boolean; analytics: boolean }
}

function validar(e: ConversionEvent): string[] {
  const erros: string[] = []
  if (!e.transactionId) erros.push('sem número do pedido')
  if (!Number.isInteger(e.valueMinorUnits) || e.valueMinorUnits < 0) erros.push('valor deve ser inteiro, em centavos')
  if (!/^[A-Z]{3}$/.test(e.currency)) erros.push('moeda deve ter três letras')
  if (!e.occurredAt.endsWith('Z') || Number.isNaN(Date.parse(e.occurredAt))) erros.push('hora deve ser ISO em UTC')
  return erros
}

const bom: ConversionEvent = {
  eventId: 'purchase:P-1001', eventName: 'purchase',
  occurredAt: '2026-12-27T15:04:05Z', transactionId: 'P-1001',
  valueMinorUnits: 20_000, currency: 'BRL',
  attribution: { utm_source: 'google' }, consent: { ads: true, analytics: true },
}
console.log(validar(bom))
console.log(validar({ ...bom, valueMinorUnits: 199.9, currency: 'R$', occurredAt: '27/12/2026' }))
```

```bash
node evento.ts
```

```text
[]
[
  'valor deve ser inteiro, em centavos',
  'moeda deve ter três letras',
  'hora deve ser ISO em UTC'
]
```

## Quando disparar

| Evento | Momento certo | Momento errado |
| --- | --- | --- |
| Contato | O formulário foi **aceito** pelo servidor | O botão foi clicado |
| Compra | O pagamento foi **aprovado** | A tela “obrigado” abriu |
| Assinatura | A primeira cobrança passou | O teste grátis começou |

O Pix e o boleto deixam isso claro. A pessoa vê o código e fecha a página. Se a compra foi contada ali, o relatório está cheio de vendas que **nunca aconteceram**, e o sistema de lances aprende a buscar quem gera boleto e não paga.

## Duas horas diferentes

O pagamento caiu às 23h58 de domingo. O servidor mandou o evento às 0h03 de segunda. **A venda é de domingo.** Guarde a hora do fato (`occurredAt`) e, se quiser, a do envio em outro campo. Grave em UTC e converta para o horário de Brasília só na tela.

## Dinheiro em centavos

Em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`. Guarde R$ 199,90 como `19990` e divida por cem na hora de mostrar ou de enviar à plataforma.

## Depois da venda

O pedido foi devolvido? Emita um `refund` com o **mesmo número de pedido**. Quem só registra a entrada termina o mês com uma receita que o banco não confirma.

## Quando usar

> [!sim] Um dicionário de eventos
>
> Uma página com nome, momento, campos e dono de cada um. Todos os times consultam a mesma.

> [!nao] Um evento para cada clique
>
> Cem eventos sem dono viram ruído. Comece com cinco: ver produto, carrinho, início do pagamento, compra e reembolso.

## O erro mais comum

Disparar a compra **na página de agradecimento**. Quem recarrega a página compra de novo no relatório, e quem fecha antes de ela abrir some dele. O disparo confiável vem da confirmação do pagamento, no servidor.

> [!atencao] Versione o formato
>
> Um dia você vai mudar um campo. Inclua `schemaVersion: 1` desde o começo, e os eventos antigos continuam legíveis.
