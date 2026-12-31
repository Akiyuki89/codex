> [!definicao]
>
> O **Workers VPC** deixa um **Worker** (código que roda na borda da Cloudflare) chamar um servidor da sua **rede privada**. O servidor continua invisível para a internet. Quem faz a ponte é um [túnel](/conceitos/cloudflare-tunnel) que você instala perto dele.

> [!analogia] O crachá para uma porta só
>
> O técnico do elevador recebe um crachá que abre **a casa de máquinas**, e nada mais. Mesmo que ele se distraia ou perca o crachá, a sala do cofre continua fechada. O crachá já diz **para onde** ele vai.

```animacao
cracha-de-uma-porta-cloudflare
```

## O problema que ele resolve

Seu banco está numa rede fechada na AWS, ou num servidor da empresa. O seu código foi para os Workers. Sem isso, você teria que **abrir o banco para a internet** e proteger com senha. Com isso, nada se abre.

## Dois tamanhos de permissão

| | VPC **Service** | VPC **Network** |
| --- | --- | --- |
| Alcança | Um host e uma porta | A rede toda atrás do túnel ou do Mesh |
| Quem escolhe o destino | A configuração | O código, na hora |
| Se o código tiver uma falha | Só aquele serviço fica ao alcance | A rede fica ao alcance |
| Bom para | Quase sempre | Quando há muitos serviços |

Prefira o primeiro. Com um destino fixo, um erro no código que deixe alguém escolher o endereço não vira passeio pela sua rede.

## O caminho

**Um pedido do visitante ao servidor interno**

```fluxo
O visitante chama o Worker
O Worker chama env.API_INTERNA.fetch
O pedido entra no túnel ligado à sua rede
O cloudflared entrega em 10.0.1.50, porta 8080
A resposta volta pelo mesmo caminho
```

## Criando

Primeiro o túnel, no painel. Depois, o serviço, que guarda o destino:

```text no seu computador
npx wrangler vpc service create api-interna \
  --type http \
  --tunnel-id <NÚMERO-DO-TÚNEL> \
  --ipv4 10.0.1.50 \
  --http-port 8080
```

Por fim, a ligação na configuração do Worker:

```json wrangler.jsonc
{
  "name": "loja",
  "main": "src/index.js",
  "compatibility_date": "2026-12-30",
  "vpc_services": [
    { "binding": "API_INTERNA", "service_id": "<NÚMERO-DO-SERVIÇO>", "remote": true }
  ]
}
```

Os comandos vieram da documentação e **não foram executados**, porque precisam de conta. A documentação mostra também o `cf`, a ferramenta de linha de comando nova.

## O código do Worker

Repare que o Worker **não conhece** o IP. Ele chama pelo nome da ligação:

```js worker.mjs
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const achado = pathname.match(/^\/estoque\/(\d+)$/);
    if (!achado) return new Response("não existe", { status: 404 });
    try {
      const r = await env.API_INTERNA.fetch(`http://api/produtos/${achado[1]}`);
      const { nome, quantidade } = await r.json();
      return Response.json({ nome, temEstoque: quantidade > 0 });
    } catch {
      return Response.json({ erro: "estoque indisponível" }, { status: 503 });
    }
  },
};
```

Para experimentar a lógica sem conta, um teste local põe no lugar da ligação um objeto que aponta para um servidor de mentira:

```js interna.mjs
import http from "node:http";
http.createServer((q, r) => r.end(JSON.stringify({ nome: "Tênis", quantidade: 7, custo: 61.5 }))).listen(5151, "127.0.0.1");
```

```js testar.mjs
import worker from "./worker.mjs";
const ligacao = (porta) => ({ fetch: (u) => fetch(u.replace("http://api", `http://127.0.0.1:${porta}`)) });
for (const [caminho, porta] of [["/estoque/10", 5151], ["/admin", 5151], ["/estoque/10", 5159]]) {
  const r = await worker.fetch(new Request("https://loja.exemplo.com.br" + caminho), { API_INTERNA: ligacao(porta) });
  console.log(caminho.padEnd(12), r.status, await r.text());
}
```

O resultado:

```text saída
/estoque/10  200 {"nome":"Tênis","temEstoque":true}
/admin       404 não existe
/estoque/10  503 {"erro":"estoque indisponível"}
```

O Worker também fez uma **peneira**: a resposta interna tinha o custo do produto, e ele não saiu. E, na terceira linha, com o servidor desligado, a falha virou um aviso limpo.

## Banco de dados

Para PostgreSQL e MySQL, a ligação costuma passar pelo [Hyperdrive](/conceitos/hyperdrive), que reaproveita conexões. O serviço de VPC é do tipo `tcp`, com a porta 5432 ou 3306.

```ramos
Que ligação usar?
Pense no que há do outro lado
Uma API HTTP fixa -> VPC Service do tipo http
PostgreSQL ou MySQL -> VPC Service tcp mais Hyperdrive
Vários serviços que mudam -> VPC Network, com cuidado no código
Serviço que já é público -> não precisa de VPC; use fetch comum
```

> [!nao] Beta
>
> Em dezembro de 2026, o Workers VPC está em beta, sem cobrança própria, nos planos gratuito e pago dos Workers. Nomes e comandos podem mudar. O limite é de 1.000 serviços por conta.

> [!atencao] A distância continua existindo
>
> O Worker roda perto do visitante, e o banco está num lugar só. Dez consultas em sequência cruzam o oceano dez vezes. Junte as consultas, guarde em cache o que puder e conheça o [Smart Placement](/conceitos/smart-placement).
