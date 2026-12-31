> [!definicao]
>
> A **API da Cloudflare** é a porta por onde programas dão ordens à sua conta: criar um registro de DNS, limpar o cache, publicar um Worker. O painel é uma tela bonita **em cima dela**. O que você faz clicando, um script faz sozinho.

> [!analogia] O caixa eletrônico
>
> O banco é o mesmo, com ou sem gerente na sua frente. No caixa eletrônico, você põe o **cartão**, escolhe a operação e recebe um **recibo** sempre no mesmo formato. A API é o caixa: o token é o cartão, e o JSON é o recibo.

```animacao
caixa-eletronico-cloudflare
```

## As três partes de um pedido

```text a forma de todo pedido
curl  https://api.cloudflare.com/client/v4/zones/ID_DA_ZONA/dns_records
      └────────── endereço base ─────────┘└────── o recurso ──────────┘
  -H "Authorization: Bearer SEU_TOKEN"
```

Quase tudo pertence a uma **conta** (`/accounts/ID`) ou a uma **zona**, que é um domínio (`/zones/ID`). Os dois códigos aparecem na página inicial do domínio, no painel.

## O recibo

Para mostrar sem uma conta, usei uma **imitação** do pedaço de DNS da API, rodando neste computador e com um token de mentira. Primeiro, a lista vazia e a criação de um registro:

```text imitação da API: criar um registro
{
  "success": true,
  "errors": [],
  "result": {
    "id": "r0000000000000000000000000000001",
    "type": "A",
    "name": "www.exemplo.com.br",
    "content": "203.0.113.10",
    "proxied": true
  }
}
```

Toda resposta tem estes campos:

- **success**: deu certo ou não;
- **errors**: lista com código e explicação;
- **result**: o que você pediu;
- **result_info**: em listas, a página atual e o total.

Encurtei o `result`; o de verdade traz mais campos, como as datas.

Repetir o mesmo pedido dá erro, e com o token errado também:

```text imitação da API: dois erros
{
  "success": false,
  "errors": [
    {
      "code": 81058,
      "message": "An identical record already exists."
    }
  ],
  "result": null
}
{
  "success": false,
  "errors": [
    {
      "code": 10000,
      "message": "Authentication error"
    }
  ],
  "result": null
}
```

O erro **10000** quer dizer "não reconheço você": token errado, vencido ou sem permissão para aquilo.

> [!nao] Repetir com cuidado
>
> Ler (`GET`) duas vezes não muda nada. Criar (`POST`) duas vezes pode criar duas coisas. Antes de repetir uma criação que "deu erro de rede", **confira se ela não aconteceu**.

## Listas vêm em páginas

Uma lista grande não cabe numa resposta. `result_info` conta quantas páginas existem. Este cliente percorre todas e também respeita o limite de pedidos:

```js cliente.mjs
const BASE = process.env.API;
const espera = (s) => new Promise((ok) => setTimeout(ok, s * 1000));

async function chama(caminho) {
  for (let tentativa = 1; tentativa <= 5; tentativa++) {
    const r = await fetch(BASE + caminho, {
      headers: { Authorization: `Bearer ${process.env.CF_TOKEN}` },
    });
    if (r.status === 429) {
      const s = Number(r.headers.get("retry-after") ?? 5);
      console.log(`  429: espero ${s}s e tento de novo`);
      await espera(s);
      continue;
    }
    const corpo = await r.json();
    if (!corpo.success) throw new Error(corpo.errors.map((e) => `${e.code} ${e.message}`).join("; "));
    return corpo;
  }
  throw new Error("desisti depois de 5 tentativas");
}

const nomes = [];
for (let pagina = 1, total = 1; pagina <= total; pagina++) {
  const { result, result_info } = await chama(`/registros?page=${pagina}&per_page=50`);
  nomes.push(...result.map((r) => r.name));
  total = result_info.total_pages;
  console.log(`página ${pagina} de ${total}: ${result.length} registros`);
}
console.log("ao todo:", nomes.length);
```

```text três páginas e um 429 no caminho
página 1 de 3: 50 registros
  429: espero 1s e tento de novo
página 2 de 3: 50 registros
página 3 de 3: 20 registros
ao todo: 120
```

## O limite

Em dezembro de 2026, eram **1.200 pedidos a cada cinco minutos por usuário**, somando painel, scripts e tokens. Passou disso, tudo responde **429** pelos cinco minutos seguintes. O cabeçalho `retry-after` diz quanto esperar, e `Ratelimit` mostra quanto resta. Algumas áreas, como limpar cache e GraphQL, têm limites próprios.

## Qual ferramenta usar

```ramos
O que você vai fazer?
Uma tarefa pontual no terminal -> a CLI cf
Configuração que precisa durar -> Terraform ou Pulumi
Um programa seu que age sozinho -> a API, com o SDK
```

Existem bibliotecas oficiais para TypeScript, Python e Go. Elas já cuidam das páginas e da espera.

> [!atencao] Confira o recibo
>
> Olhe `success`, percorra as páginas, respeite o 429 e use um token que só faça o necessário.
