> [!definicao]
>
> O **Workers KV** guarda pares de **chave** e **valor**, como um dicionário. A chave é o nome, e o valor pode ser texto, JSON ou um arquivo pequeno. Quem lê muito a mesma chave recebe uma cópia do **centro de dados mais próximo**, e por isso a leitura é rápida.

> [!analogia] A etiqueta de preço nas filiais
>
> A matriz decide o preço, e cada filial **tem a etiqueta na prateleira**. O cliente olha e pronto: ninguém telefona para a matriz a cada pergunta. Quando o preço muda, a etiqueta nova leva um tempo para chegar a todas.

```animacao
etiqueta-nas-filiais-cloudflare
```

## Ler, gravar, apagar

Um caso clássico: ligar e desligar partes do site sem publicar de novo.

```js index.js
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/admin/ligar") {
      await env.CONFIG.put("loja", JSON.stringify({ aberta: true, aviso: "Frete grátis hoje" }));
      return new Response("gravado\n");
    }
    if (pathname === "/admin/desligar") {
      await env.CONFIG.delete("loja");
      return new Response("apagado\n");
    }

    const loja = await env.CONFIG.get("loja", "json");     // null quando a chave não existe
    return new Response(loja?.aberta ? `Bem-vindo! ${loja.aviso}\n` : "Voltamos já\n");
  },
};
```

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "CONFIG" }]
}
```

```text no computador, com o KV imitado
/               Voltamos já
/admin/ligar    gravado
/               Bem-vindo! Frete grátis hoje
/admin/desligar apagado
/               Voltamos já
```

Num projeto real, os endereços `/admin` ficam atrás de [login](/conceitos/cloudflare-access). Aqui eles estão abertos para o exemplo caber na tela.

## Os quatro comandos

| Comando | Faz | Observação |
| --- | --- | --- |
| `get(chave)` | Lê | Devolve `null` se não existe |
| `get(chave, "json")` | Lê e já converte | Também há `"text"`, `"arrayBuffer"` e `"stream"` |
| `get([a, b, c])` | Lê várias de uma vez | Devolve um `Map`; cobra por chave |
| `put(chave, valor)` | Grava, trocando o que havia | Uma gravação por segundo **na mesma chave** |
| `delete(chave)` | Apaga | Não reclama se não existir |
| `list({ prefix })` | Lista os nomes | Devolve até 1.000 por vez |

## Dê bons nomes às chaves

Não existe "buscar clientes de Recife" no KV. Você só acha pelo nome. Por isso, a informação que você vai usar para achar **entra no nome**, com um separador:

```text nomes que funcionam
config:loja
sessao:7f3a91
bloqueado:203.0.113.9
cardapio:2026-12-31
```

Com o prefixo `cardapio:`, dá para listar todos os cardápios em ordem alfabética, que aqui é a ordem das datas.

## Como o namespace nasce

Um **namespace** é uma gaveta de chaves. No arquivo acima não há número de identificação: no primeiro deploy, o Wrangler cria a gaveta sozinho. Para criar à mão:

```bash
npx wrangler kv namespace create CONFIG
```

Um namespace para cada ambiente evita o acidente de testar na gaveta de produção.

## Quando usar

| Bom | Ruim |
| --- | --- |
| Configuração e avisos | Contador de visitas |
| Lista de endereços bloqueados | Estoque e saldo |
| Sessão de quem entrou | Busca por texto ou por data |
| Resultado pronto de uma conta demorada | Dado que precisa ser visto na hora por todos |

## Limites e preço

De **dezembro de 2026**: chave de até 512 bytes e valor de até 25 MiB. No plano grátis, 100 mil leituras e 1.000 gravações por dia, com 1 GB no total. No pago, 10 milhões de leituras e 1 milhão de gravações por mês, e depois US$ 0,50 e US$ 5,00 por milhão.

Pedir uma chave que não existe **também conta** como leitura.

> [!nao] Tudo vira texto
>
> `put("cliente", { nome: "Ana" })` dá erro: o KV não aceita objetos. `put("idade", 30)` passa, e `get("idade")` devolve o texto `"30"`, então `get("idade") + 1` vira `"301"`. Grave objetos com `JSON.stringify` e leia com `"json"`.

> [!atencao] Ler, somar e gravar perde números
>
> Duas visitas leem `10`, as duas gravam `11`, e uma visita sumiu. O KV não tem trava nem soma. Contador é trabalho para o [Durable Object](/conceitos/contador-com-durable-objects) ou para o [Analytics Engine](/conceitos/analytics-engine).
