> [!definicao]
>
> Um **service binding** liga um Worker a outro da mesma conta. O primeiro chama **uma função** do segundo, como se ela estivesse no próprio código. Nada passa pela internet, e o segundo Worker **não precisa ter endereço**.

> [!analogia] A janela entre a cozinha e a copa
>
> O garçom não sai do restaurante, dá a volta no quarteirão e bate na porta dos fundos para pedir gelo. Há **uma janelinha** na parede. A copa não tem porta para a rua, e nenhum cliente entra ali.

```animacao
janela-da-copa-cloudflare
```

## Dois Workers, uma janela

O **estoque** é interno. Ele oferece duas funções e não responde a visitas:

```js estoque/index.js
import { WorkerEntrypoint } from "cloudflare:workers";

const itens = new Map([["caderno", 3], ["lápis", 0]]);

export default class Estoque extends WorkerEntrypoint {
  async consultar(nome) {
    return itens.get(nome) ?? 0;
  }
  async reservar(nome, quantidade) {
    const tem = itens.get(nome) ?? 0;
    if (quantidade > tem) throw new Error(`só há ${tem} de ${nome}`);
    itens.set(nome, tem - quantidade);
    return { nome, sobrou: tem - quantidade };
  }
}
```

```json estoque/wrangler.jsonc
{
  "name": "estoque",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "workers_dev": false
}
```

A **loja** é a que tem endereço. A ligação fica na configuração dela:

```json loja/wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "services": [{ "binding": "ESTOQUE", "service": "estoque" }]
}
```

```js loja/index.js
export default {
  async fetch(request, env) {
    const q = new URL(request.url).searchParams;
    try {
      const r = await env.ESTOQUE.reservar(q.get("item"), Number(q.get("qtd")));
      return Response.json({ ok: true, ...r });
    } catch (e) {
      return Response.json({ ok: false, motivo: e.message }, { status: 409 });
    }
  },
};
```

```text os dois rodando juntos
{"ok":true,"nome":"caderno","sobrou":1}
{"ok":false,"motivo":"só há 1 de caderno"}
```

O erro lançado no estoque **chegou à loja** como um erro comum, e o `catch` pegou. Não foi preciso criar endereço, montar JSON nem conferir código de resposta.

## Chamar função ou mandar pedido

| | Função (RPC) | `fetch` |
| --- | --- | --- |
| No código | `env.ESTOQUE.reservar("caderno", 2)` | `env.ESTOQUE.fetch(request)` |
| Bom para | Código novo, seu dos dois lados | Repassar um pedido inteiro |
| O que viaja | Números, textos, objetos, datas, funções | Um `Request` e um `Response` |

A documentação recomenda a forma de função para a maioria dos casos.

## Quando separar

```ramos
Um Worker só ou dois?
Procure um motivo de verdade
Dois times publicam em ritmos diferentes -> dois
Uma parte guarda um segredo que a outra não deve ter -> dois
Vários projetos usam o mesmo login -> um Worker de login, ligado a todos
O arquivo ficou grande -> um só, dividido em arquivos
```

O segundo motivo é o mais forte. Se só o Worker de pagamento tem a chave do banco, uma falha na página da loja **não alcança** a chave.

## O que saber antes

- Os dois rodam, por padrão, **na mesma máquina** e na mesma linha de execução. A demora é quase zero.
- A chamada não conta como um pedido novo no preço. O processamento dos dois soma.
- Pela documentação de dezembro de 2026, um pedido pode passar por até **16 chamadas** entre Workers. Mais do que isso indica um laço.
- Publique primeiro o Worker que **oferece** a função e depois o que usa.

**Mudar uma função sem quebrar ninguém**

```fluxo
Acrescente a função nova, mantendo a antiga
Publique o Worker interno
Troque a chamada na loja e publique
Espere e confira que ninguém usa a antiga
Remova a antiga
```

> [!nao] Ele continua escondido?
>
> Um Worker interno sem rota, sem domínio e com `"workers_dev": false` só é alcançado pelos bindings. Confira esse campo: com o `workers.dev` ligado, a "janela interna" também dá para a rua.

> [!atencao] Quem confere a permissão?
>
> O binding prova **qual Worker** está chamando, e não **qual pessoa**. Se a loja diz "reserve em nome da Ana", o estoque acredita. Passe a identidade já conferida como argumento e deixe claro, no código, quem é responsável por conferir.
