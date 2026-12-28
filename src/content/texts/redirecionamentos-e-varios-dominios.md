> [!definicao]
>
> Entre o anúncio e a compra, a pessoa pode passar por **vários endereços**. Cada salto é uma chance de **perder a origem**. Este artigo mostra como atravessar.

> [!analogia] A baldeação do ônibus
>
> Você paga a passagem no bairro e troca de ônibus no centro. O segundo motorista não viu você pagar: ele precisa do **bilhete de integração**. Se o papel ficou no primeiro ônibus, você vira passageiro novo e paga outra vez. Nos domínios é igual: quem não leva o bilhete chega como **desconhecido**.

```animacao
baldeacao-do-onibus-trafego
```

## Onde a origem se perde

| Salto | O que acontece |
| --- | --- |
| Encurtador ou redirecionamento antigo | Descarta tudo depois do `?` |
| `loja.example` → `www.loja.example` | Regra do servidor esquece os parâmetros |
| Site → pagamento em **outro domínio** | O *cookie* fica para trás |
| Volta do pagamento para o “obrigado” | A venda aparece como vinda do **site de pagamento** |

## Um redirecionador próprio

Alguns times usam um link próprio, como `/r/natal`, para registrar o clique e trocar o destino sem refazer o anúncio. Ele precisa de duas coisas: **repassar** os parâmetros e **recusar** destinos desconhecidos.

```js redirecionador.mjs
import { createServer } from 'node:http'

const destinos = { natal: 'https://loja.example/kits-de-natal' }

const servidor = createServer((req, res) => {
  const url = new URL(req.url, 'http://local')
  const destino = destinos[url.pathname.replace('/r/', '')]
  if (!destino) return res.writeHead(404).end()

  const saida = new URL(destino)
  for (const [nome, valor] of url.searchParams) saida.searchParams.set(nome, valor)
  res.writeHead(302, { Location: saida.href, 'Cache-Control': 'no-store' }).end()
})

servidor.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${servidor.address().port}`
  for (const caminho of ['/r/natal?utm_source=meta&fbclid=AbC', '/r/outro?url=https://golpe.example']) {
    const resposta = await fetch(base + caminho, { redirect: 'manual' })
    console.log(resposta.status, resposta.headers.get('location'))
  }
  servidor.close()
})
```

```bash
node redirecionador.mjs
```

```text
302 https://loja.example/kits-de-natal?utm_source=meta&fbclid=AbC
404 null
```

O código **302** quer dizer “mudou por enquanto”. Com 301, o navegador guarda a resposta e pode **pular o seu registro** na próxima vez.

Nunca aceite o destino pela URL, como em `?url=`. Golpistas usam esse tipo de link para que um endereço com o **seu nome** leve ao site deles. A falha se chama *open redirect*.

## Entre dois domínios seus

Subdomínios como `loja.grao.example` e `pagar.grao.example` podem **dividir um cookie** do domínio `grao.example`. Prefira essa arrumação.

Quando os domínios são diferentes, há dois caminhos:

- **Medição entre domínios** da ferramenta. No Google Analytics, você lista os domínios, e ele anexa um parâmetro `_gl` ao link.
- **Um código seu**: um valor aleatório e de vida curta, que o outro lado troca pela sessão no servidor.

**O bilhete de integração**

```fluxo
A loja cria um código aleatório, ligado à sessão, válido por um minuto.
O link para o outro domínio leva só esse código.
O outro domínio pergunta ao servidor da loja: de quem é?
O servidor responde uma vez e invalida o código.
```

O código não carrega e-mail nem número de cliente. Quem o copiar depois encontra a porta fechada.

## Quando usar

> [!sim] Pagamento hospedado por terceiros
>
> Guarde a origem **no pedido**, antes de mandar a pessoa pagar. Na volta, o número do pedido basta.

> [!nao] Cadeia de redirecionamentos
>
> Cada salto custa tempo, e gente desiste. Dois já é muito.

## O erro mais comum

Ver “site de pagamento” como a maior origem de vendas. É a pessoa **voltando**. Liste esse domínio como referência indesejada na sua ferramenta de análise e a origem verdadeira reaparece.

> [!atencao] O destino é sempre o mesmo
>
> Um redirecionador honesto leva **todo mundo** ao mesmo lugar anunciado, inclusive o revisor da plataforma. Mostrar uma página para ele e outra para o público tem outro nome: [cloaking](/conceitos/cloaking).
