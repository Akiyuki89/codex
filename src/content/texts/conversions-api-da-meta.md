> [!definicao]
>
> A **Conversions API** (CAPI) é o **endereço da Meta que recebe eventos do seu servidor**. Você descreve a compra, e ela tenta ligar aquilo a alguém que viu ou clicou no anúncio.

> [!analogia] O malote do banco
>
> A agência manda documentos à central num **malote lacrado**. Lá dentro, cada envelope tem formulário padrão, data e número. Se um deles está fora da regra, a central **devolve o malote inteiro**. E ninguém escreve o nome do cliente do lado de fora.

```animacao
malote-do-banco-trafego
```

## O formato

O envio é um `POST` com uma lista `data`, de até 1.000 eventos:

| Campo | Regra |
| --- | --- |
| `event_name` | `Purchase`, `Lead`, `AddToCart` ou um nome seu |
| `event_time` | Hora do fato, em **segundos** desde 1970 |
| `event_id` | O mesmo código enviado pelo pixel |
| `action_source` | Onde aconteceu: `website`, `app`, `physical_store`… |
| `event_source_url` | A página, obrigatória para `website` |
| `user_data` | Os dados para reconhecer a pessoa |
| `custom_data` | Valor, moeda, número do pedido |

Para eventos de site, `client_user_agent` também é obrigatório dentro de `user_data`.

## Os dados da pessoa

Alguns campos precisam virar **hash**: uma sequência fixa calculada a partir do texto. A plataforma calcula a mesma coisa do lado dela e **compara as sequências**.

| Com hash SHA-256 | Sem hash |
| --- | --- |
| `em` (e-mail), `ph` (telefone) | `client_ip_address`, `client_user_agent` |
| `fn`, `ln` (nome e sobrenome) | `fbc` (o clique) |
| `ct`, `st`, `zp`, `country` (endereço) | `fbp` (o navegador) |

Uma letra diferente muda o hash inteiro. Por isso, padronize **antes**:

```ts meta.ts
import { createHash } from 'node:crypto'

const hash = (texto: string) => createHash('sha256').update(texto).digest('hex')
const email = (texto: string) => hash(texto.trim().toLowerCase())
const telefone = (texto: string) => hash(texto.replace(/\D/g, '').replace(/^0+/, ''))

console.log(email(' Ana@Loja.example ') === email('ana@loja.example'))
console.log(telefone('+55 (11) 90000-0000') === telefone('5511900000000'))

export function montarCompra(pedido: any) {
  return {
    event_name: 'Purchase',
    event_time: Math.floor(Date.parse(pedido.pagoEm) / 1000),
    event_id: `purchase:${pedido.numero}`,
    action_source: 'website',
    event_source_url: 'https://loja.example/pagamento',
    user_data: {
      em: [email(pedido.email)],
      ph: [telefone(pedido.telefone)],
      client_user_agent: pedido.navegador,
      ...(pedido.fbc && { fbc: pedido.fbc }),
    },
    custom_data: { currency: 'BRL', value: pedido.centavos / 100, order_id: pedido.numero },
  }
}
```

O telefone leva o código do país (`55`), sem zeros na frente e só com dígitos.

## Enviar, sem conta de verdade

Um servidor de mentira imita duas regras da Meta: o prazo de sete dias e o lote recusado inteiro.

```ts enviar.ts
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { montarCompra } from './meta.ts'

const agora = Date.parse('2026-12-27T12:00:00Z') / 1000
const falsa = createServer(async (req, res) => {
  const { data } = JSON.parse(Buffer.concat(await Array.fromAsync(req)).toString())
  const velho = data.some((e: any) => agora - e.event_time > 7 * 86_400)
  res.statusCode = velho ? 400 : 200
  res.end(velho ? 'evento com mais de 7 dias' : `recebidos: ${data.length}`)
})

falsa.listen(0, '127.0.0.1', async () => {
  const { port } = falsa.address() as AddressInfo
  const base = { email: 'ana@loja.example', telefone: '5511900000000', navegador: 'Exemplo/1.0', centavos: 20_000 }
  const nova = montarCompra({ ...base, numero: 'P-1001', pagoEm: '2026-12-26T15:00:00Z' })
  const antiga = montarCompra({ ...base, numero: 'P-0900', pagoEm: '2026-12-10T15:00:00Z' })
  for (const data of [[nova], [nova, antiga]]) {
    const r = await fetch(`http://127.0.0.1:${port}/events`, { method: 'POST', body: JSON.stringify({ data }) })
    console.log(r.status, await r.text())
  }
  falsa.close()
})
```

```bash
node enviar.ts
```

```text
true
true
200 recebidos: 1
400 evento com mais de 7 dias
```

No segundo lote, **um** evento velho derrubou os dois. Separe os atrasados antes de enviar.

## Cuidados

- O token de acesso fica no servidor, em [variável de ambiente](/conceitos/segredos-no-repositorio), e nunca na página.
- `test_event_code` serve para testar. Retire em produção: eventos de teste também entram na conta.
- Envie logo. A Meta recomenda até uma hora depois do fato.

## Quando usar

> [!sim] Vendas confirmadas depois
>
> Pix, boleto, análise de fraude, assinatura renovada.

> [!nao] Sem permissão da pessoa
>
> Hash **não anonimiza**. O dado continua pessoal, e o motivo está em [LGPD no tráfego pago](/conceitos/lgpd-no-trafego-pago).

## O erro mais comum

Fazer hash do que já era hash, ou do `fbc`. A Meta não encontra ninguém e **não dá erro**: só a qualidade da correspondência cai. Confira o painel de eventos depois de cada mudança.

> [!atencao] Os limites mudam
>
> Os campos e prazos aqui foram conferidos na documentação da Meta em 27/12/2026. Fixe a versão da API no endereço e ponha no calendário a data de troca.
