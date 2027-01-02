> [!definicao]
>
> As duas executam código seu **dentro da CloudFront**, antes de o pedido chegar ao servidor ou antes de a resposta chegar à pessoa. **CloudFront Functions** é pequena e instantânea. **Lambda@Edge** é uma Lambda de verdade, mais lenta e mais cara.

> [!analogia] O carimbo na porta e a cozinha dos fundos
>
> Na entrada da feira há alguém com um carimbo: olha o ingresso, carimba, manda para a fila certa. Meio segundo por pessoa, e atende milhares. Nos fundos há uma cozinha: lá se prepara o que for preciso, mas demora, e cada prato custa. Ninguém manda fritar pastel na porta, nem acende o fogão para carimbar um ingresso.

```animacao
carimbo-na-porta-aws
```

## Lado a lado

| | CloudFront Functions | Lambda@Edge |
| --- | --- | --- |
| Onde roda | Nos pontos de presença, centenas | Nos caches regionais, pouco mais de dez |
| Linguagem | JavaScript, motor próprio | Node.js e Python |
| Tempo | Abaixo de 1 ms | Até 30 segundos |
| Memória | 2 MB | 128 MB, ou até 10 GB do lado da origem |
| Tamanho do código | 10 KB | 50 MB |
| Rede e disco | Só um pedido à própria distribuição | Sim |
| Lê o corpo do pedido | Não | Sim |
| Preço por milhão | US$ 0,10 | US$ 0,60, mais o tempo de execução |

## Os quatro momentos

**Onde o código pode entrar**

```fluxo
1. Pedido da pessoa (viewer request) | as duas. Roda em **todo** pedido
2. Pedido à origem (origin request) | só Lambda@Edge. Só quando não há cópia
3. Resposta da origem (origin response) | só Lambda@Edge. O resultado vira cópia
4. Resposta à pessoa (viewer response) | as duas
```

Os momentos 2 e 3 são o trunfo da Lambda@Edge: com 95% de acerto no cache, ela roda em 5% dos pedidos.

## Uma função que resolve três coisas

Manda `www` para o domínio sem www, entrega `index.html` em pastas e respeita um desvio de manutenção:

```js borda.js
function handler(event) {
  var pedido = event.request;
  var host = pedido.headers.host.value;

  if (host === "www.quitanda.com.br") {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: { location: { value: "https://quitanda.com.br" + pedido.uri } },
    };
  }
  if (pedido.uri.endsWith("/")) {
    pedido.uri += "index.html";
  } else if (!pedido.uri.includes(".", pedido.uri.lastIndexOf("/"))) {
    pedido.uri += "/index.html"; // /cardapio vira /cardapio/index.html
  }
  return pedido;
}
```

O nome `handler` é obrigatório, e o arquivo não exporta nada. Para testar no próprio computador, carregue o arquivo e mande eventos com o mesmo formato:

```js testar.mjs
import fs from "node:fs";
import vm from "node:vm";

const caixa = {};
vm.runInNewContext(fs.readFileSync("borda.js", "utf8"), caixa);
const pede = (host, uri) => caixa.handler({ request: { method: "GET", uri, headers: { host: { value: host } } } });

for (const [host, uri] of [["www.quitanda.com.br", "/promo"], ["quitanda.com.br", "/"],
                           ["quitanda.com.br", "/cardapio"], ["quitanda.com.br", "/assets/app.js"]]) {
  const r = pede(host, uri);
  console.log(`${host}${uri}`.padEnd(32), r.statusCode ? `${r.statusCode} ${r.headers.location.value}` : r.uri);
}
```

```bash
node testar.mjs
```

```text saída
www.quitanda.com.br/promo        301 https://quitanda.com.br/promo
quitanda.com.br/                 /index.html
quitanda.com.br/cardapio         /cardapio/index.html
quitanda.com.br/assets/app.js    /assets/app.js
```

Publicar tem dois tempos. `create-function` e `update-function` mexem na versão de **desenvolvimento**; `publish-function` a põe no ar. No meio, `test-function` roda na AWS e diz quanto do limite de processamento ela usou, de 0 a 100. Passando de 80, simplifique: acima de 100 a pessoa recebe erro.

## Dados que mudam sem publicar

Uma lista de 500 redirecionamentos não cabe em 10 KB com folga, e mudar código a cada um é ruim. O **KeyValueStore** é um pequeno banco de chave e valor, lido pela função em microssegundos, com até 5 MB. Muda-se o dado, e em segundos vale no mundo.

Há uma novidade do fim de 2026: a função pode fazer **um** pedido de rede, com `cf.fetch`, a uma origem da mesma distribuição. Serve, por exemplo, para conferir um login antes de entregar um arquivo. Cobra à parte, US$ 0,10 por milhão, e soma o tempo dessa viagem a cada pedido.

## Quando é caso de Lambda@Edge

- Redimensionar a foto na primeira vez e guardar o resultado.
- Escolher a origem pelo país ou por um teste.
- Ler ou alterar o corpo.
- Usar uma biblioteca que não cabe em 10 KB.

Ela vem com exigências: a função precisa estar em **us-east-1**, com versão numerada (e não `$LATEST`), sem variáveis de ambiente. Os registros vão para o CloudWatch da **região onde rodou**: procure em São Paulo quando testar daqui.

```ramos
Onde pôr este código?
Redirecionar, reescrever, cabeçalho, conferir um token curto -> CloudFront Functions
Só cabeçalhos de segurança fixos -> Nenhuma. Response headers policy, sem código
Redirecionar por regra do balanceador -> O ALB já faz, se tudo passa por ele
Trabalho pesado, só quando não há cópia -> Lambda@Edge em origin request
Lógica do negócio, com banco -> Lambda comum ou contêiner, na região do banco
```

## Quanto custa

Cinquenta milhões de pedidos por mês, em todos eles uma função, em janeiro de 2027:

```py preco.py
pedidos = 50_000_000
funcoes = (pedidos - 2_000_000) / 1e6 * 0.10            # 2 milhões livres
edge = pedidos / 1e6 * 0.60 + pedidos * 0.005 * 0.125 * 0.00005001  # 5 ms, 128 MB
na_origem = edge * 0.05                                  # só nos 5% sem cópia
for nome, v in [("Functions, em todo pedido", funcoes), ("Lambda@Edge, em todo pedido", edge),
                ("Lambda@Edge, só na origem", na_origem)]:
    print(f"{nome:<28} US$ {v:>6.2f}".replace(".", ","))
```

```bash
python3 preco.py
```

```text saída
Functions, em todo pedido    US$   4,80
Lambda@Edge, em todo pedido  US$  31,56
Lambda@Edge, só na origem    US$   1,58
```

> [!nao] Uma por momento
>
> Cada comportamento aceita uma função em cada momento. Para fazer duas coisas no mesmo, junte-as no mesmo código. E não se misturam as duas famílias nos momentos da pessoa: ou Functions, ou Lambda@Edge.

> [!atencao] Um erro na porta para tudo
>
> A função roda antes do cache, em **cada** pedido. Uma exceção ali derruba até as páginas que estavam guardadas. Teste com cabeçalho faltando e endereço estranho, e publique primeiro numa distribuição de ensaio (*continuous deployment*).
