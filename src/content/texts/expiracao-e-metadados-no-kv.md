> [!definicao]
>
> Ao gravar no KV, você pode dar à chave uma **validade**: passado o prazo, ela some sozinha. Pode também colar um **metadado**, uma etiqueta pequena. E o comando `list` mostra os nomes, as validades e as etiquetas **sem abrir os valores**.

> [!analogia] O pote de iogurte
>
> Na tampa estão a **validade** e o **sabor**. Ninguém abre o pote para saber se é de morango. Quando vence, alguém joga fora, e a geladeira não enche. E a prateleira arrumada por ordem deixa contar todos numa olhada.

```animacao
pote-de-iogurte-cloudflare
```

## Convites que vencem

```js index.js
const DIA = 24 * 60 * 60;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/criar") {
      const quem = url.searchParams.get("para");
      await env.CONVITES.put(`festa:${quem}`, JSON.stringify({ mesa: 4, obs: "sem glúten" }), {
        expirationTtl: 7 * DIA,
        metadata: { confirmou: url.searchParams.has("sim") },
      });
      return new Response(`convite de ${quem}\n`);
    }

    const { keys, list_complete } = await env.CONVITES.list({ prefix: "festa:" });
    const linhas = keys.map((k) => {
      const dias = Math.round((k.expiration - Date.now() / 1000) / DIA);
      return `${k.name.padEnd(12)} confirmou: ${k.metadata.confirmou ? "sim" : "não"}  vence em ${dias} dias`;
    });
    return new Response([...linhas, `lista completa: ${list_complete}`].join("\n") + "\n");
  },
};
```

```json wrangler.jsonc
{
  "name": "convites",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "CONVITES" }]
}
```

```text no computador: criar três e listar
convite de rui
convite de ana
convite de bia

festa:ana    confirmou: não  vence em 7 dias
festa:bia    confirmou: sim  vence em 7 dias
festa:rui    confirmou: sim  vence em 7 dias
lista completa: true
```

A lista saiu em **ordem alfabética**, e não na ordem em que foram criados. E respondeu quem confirmou **sem ler nenhum valor**: a informação estava na etiqueta.

## Duas formas de marcar o prazo

| Opção | Significa | Exemplo |
| --- | --- | --- |
| `expirationTtl` | Daqui a quantos segundos | `3600`: em uma hora |
| `expiration` | Numa hora exata, em segundos desde 1970 | `1798761600` |

O mínimo é **60 segundos**. Menos que isso, a gravação falha:

```js curto.js
export default {
  async fetch(request, env) {
    const r = await env.CONVITES.put("codigo", "1234", { expirationTtl: 10 }).catch((e) => e.message);
    return new Response(`${r ?? "gravado"}\n`);
  },
};
```

```text pedindo 10 segundos
KV PUT failed: 400 Invalid expiration_ttl of 10. Expiration TTL must be at least 60.
```

Código que vale 30 segundos precisa de outro lugar, como um [Durable Object com alarme](/conceitos/alarmes-em-durable-objects). Ou guarde a hora dentro do valor e confira ao ler.

## Renovar a validade

Gravar de novo **sem** dizer o prazo deixa a chave **permanente**. É um erro silencioso: a sessão que deveria acabar em um dia fica para sempre.

```js trecho
await env.SESSOES.put(id, dados);                                 // agora não vence nunca
await env.SESSOES.put(id, dados, { expirationTtl: 24 * 3600 });   // certo: repita o prazo
```

Quem lê com `get` não descobre isso. Para ver a etiqueta junto, use `getWithMetadata`.

## Mais de mil chaves

O `list` devolve no máximo 1.000 nomes e um **cursor**, que é o marcador da página seguinte:

```js trecho
let cursor, total = 0;
do {
  const pagina = await env.CONVITES.list({ prefix: "festa:", cursor });
  total += pagina.keys.length;
  cursor = pagina.list_complete ? undefined : pagina.cursor;
} while (cursor);
```

Confie no `list_complete`, e não no tamanho da página. Uma página pode vir **vazia** e ainda haver mais, porque chaves vencidas há pouco são puladas.

## Limites

Em **dezembro de 2026**, a etiqueta vai até 1.024 bytes, e a chave até 512. No plano grátis são **1.000 listagens por dia**. No pago, cada milhão de listagens depois do primeiro custa US$ 5,00, o mesmo que gravar.

```ramos
Onde pôr a informação?
Pense em quem vai precisar dela
Preciso para achar -> no nome da chave
Preciso para mostrar numa lista -> no metadado
Só preciso ao abrir -> no valor
```

> [!nao] Vencer não é na hora exata no mundo todo
>
> Um centro de dados que leu a chave há pouco ainda pode ter a cópia dela por alguns instantes. Para algo sério, como um acesso que precisa cair agora, grave a hora do fim **dentro do valor** e confira no código.

> [!atencao] Não use a lista como banco de dados
>
> Listar a cada visita é lento e caro. Se a tela mostra sempre a mesma lista, monte-a uma vez e guarde **pronta** numa chave só. Se precisa filtrar e ordenar de vários jeitos, o lugar é o [D1](/conceitos/d1-sql-na-borda).
