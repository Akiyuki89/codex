> [!definicao]
>
> Um **binding** (ligação) é o que conecta o Worker a um recurso: um banco, um armazenamento, uma fila. Você declara na configuração, e ele aparece no código como um **objeto pronto para usar**, dentro de `env`. Não existe endereço nem senha.

> [!analogia] A tomada na parede
>
> Você não puxa um fio da usina até o liquidificador. O eletricista instalou **uma tomada na cozinha**, e você encaixa. Na sala sem tomada, não há liquidificador, por mais que você queira. Quem decide onde há tomada é a obra.

```animacao
tomada-na-parede-cloudflare
```

## Do arquivo ao código

```json wrangler.jsonc
{
  "name": "cantina",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "CIDADE": "Olinda" },
  "kv_namespaces": [{ "binding": "CARDAPIO" }],
  "r2_buckets": [{ "binding": "FOTOS", "bucket_name": "cantina-fotos" }],
  "d1_databases": [{ "binding": "BANCO", "database_name": "cantina", "database_id": "local" }]
}
```

```js index.js
export default {
  async fetch(request, env) {
    await env.CARDAPIO.put("hoje", "feijoada");
    await env.FOTOS.put("feijoada.txt", "aqui iria a foto");
    await env.BANCO.exec("CREATE TABLE IF NOT EXISTS pedidos (prato TEXT, mesa INTEGER)");
    await env.BANCO.prepare("INSERT INTO pedidos VALUES (?, ?)").bind("feijoada", 4).run();

    return Response.json({
      cidade: env.CIDADE,
      cardapio: await env.CARDAPIO.get("hoje"),
      foto: (await env.FOTOS.head("feijoada.txt")).size + " bytes",
      pedidos: (await env.BANCO.prepare("SELECT * FROM pedidos").all()).results,
      ligados: Object.keys(env).sort(),
      semLigacao: typeof env.OUTRO_BANCO,
    }, { headers: { "content-type": "application/json" } });
  },
};
```

```text três armazenamentos, nenhuma senha
{
  cidade: 'Olinda',
  cardapio: 'feijoada',
  foto: '16 bytes',
  pedidos: [ { prato: 'feijoada', mesa: 4 } ],
  ligados: [ 'BANCO', 'CARDAPIO', 'CIDADE', 'FOTOS' ],
  semLigacao: 'undefined'
}
```

Rodou tudo no computador, com as imitações do [`wrangler dev`](/conceitos/rodar-worker-no-computador). Um banco que não foi declarado simplesmente **não existe** para o código: `undefined`.

## Por que é melhor que uma senha

| | Endereço e senha | Binding |
| --- | --- | --- |
| O que fica no código | Uma chave que abre o banco | Um nome |
| Vazou o código | O banco está aberto | Nada se abre |
| Trocar a chave | Troque em todo lugar | Não há chave |
| Conexão | Você abre e fecha | A Cloudflare cuida |
| O Worker pode mais do que devia | Fácil de acontecer | Só o que está na lista |

A documentação chama isso de *capability*: ter o objeto **é** ter a permissão.

## Os mais usados

| Campo | Liga a |
| --- | --- |
| `kv_namespaces` | [KV](/conceitos/workers-kv) |
| `d1_databases` | [D1](/conceitos/d1-sql-na-borda) |
| `r2_buckets` | [R2](/conceitos/r2-da-cloudflare) |
| `durable_objects` | [Durable Objects](/conceitos/durable-objects) |
| `queues` | [Filas](/conceitos/cloudflare-queues) |
| `services` | [Outro Worker](/conceitos/service-bindings) |
| `ai` | [Workers AI](/conceitos/workers-ai) |
| `hyperdrive` | [Um Postgres ou MySQL de fora](/conceitos/hyperdrive) |
| `vars` | Textos de configuração |

## Usar fora da função

Às vezes a parte que precisa do banco está longe do `fetch`, em outro arquivo. Em vez de passar `env` de mão em mão, importe:

```js banco.js
import { env } from "cloudflare:workers";

export const buscarPrato = (nome) => env.CARDAPIO.get(nome);
```

Cuidado com **quando** você usa. Fora de um pedido, no topo do arquivo, dá para ler textos e segredos, e **não** dá para falar com a rede ou com um banco.

## O nome tem dois lados

**Quem é quem na declaração**

```fluxo
"binding" é o nome no seu código: env.CARDAPIO
"id" ou "bucket_name" é o recurso na Cloudflare
Produção e testes usam o mesmo binding e recursos diferentes
O código nunca muda
```

É assim que o mesmo código usa o banco de testes no computador e o de verdade no ar.

```ramos
env.ALGUMA_COISA veio undefined
Confira nesta ordem
O nome está igual, com as mesmas maiúsculas? -> corrija
O campo está no plural certo, como kv_namespaces? -> veja os avisos do Wrangler
O binding está dentro do ambiente que você publicou? -> bindings não passam sozinhos para env.staging
Você publicou depois de mudar o arquivo? -> publique
```

> [!nao] Crie sem copiar números
>
> Quando o binding está sem `id`, o Wrangler atual cria o recurso no primeiro `deploy` e liga sozinho. Para nomes escolhidos por você, crie antes com `npx wrangler kv namespace create`.

> [!atencao] Ligação é permissão total
>
> Um binding de D1 lê, escreve **e apaga** a tabela. Se dois Workers usam o mesmo banco e um deles só mostra relatórios, ponha um [Worker interno](/conceitos/service-bindings) no meio, que ofereça apenas as consultas permitidas.
