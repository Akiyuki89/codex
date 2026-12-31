> [!definicao]
>
> O **Analytics Engine** recebe **anotações** do seu Worker: "cliente 42 usou a busca, levou 80 ms". Você escreve quantas quiser e, depois, faz perguntas em SQL: quem usa mais, qual rota é lenta, quanto cobrar de cada um. Ele é feito para **somar e agrupar**, e não para guardar registros exatos.

> [!analogia] Os palitinhos do garçom
>
> A cada chope, o garçom risca um palito na comanda e segue andando. Ele não para para fazer conta. No fim da noite, alguém soma por mesa. Num dia lotado, dá para contar de cinco em cinco e **ainda acertar o total**, desde que se anote "este risco vale cinco".

```animacao
palitinhos-do-garcom-cloudflare
```

## Anotar

```js index.js
export default {
  async fetch(request, env) {
    const inicio = Date.now();
    const url = new URL(request.url);
    const cliente = request.headers.get("x-cliente") ?? "anonimo";

    const resposta = url.pathname === "/busca" ? Response.json({ achados: 3 }) : new Response("não achei\n", { status: 404 });

    env.USO.writeDataPoint({
      indexes: [cliente],                                   // por quem agrupar: um só
      blobs: [url.pathname, String(resposta.status)],       // textos: blob1, blob2
      doubles: [Date.now() - inicio, 1],                    // números: double1, double2
    });
    return resposta;                                        // sem await: não espera
  },
};
```

```json wrangler.jsonc
{
  "name": "busca",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "analytics_engine_datasets": [{ "binding": "USO", "dataset": "uso_da_api" }]
}
```

No computador, a chamada é aceita e **nada é guardado**. Serve para saber que o código não quebra:

```text o Worker responde normalmente
{"achados":3}
não achei
```

## As colunas não têm nome

A tabela vem com `blob1`, `blob2`, `double1`. Quem sabe o significado é **você**. Escreva a ordem num comentário ou, melhor, numa função única:

```js trecho
// uso_da_api: index1 = cliente | blob1 = rota | blob2 = código | double1 = ms | double2 = pedidos
export const anotarUso = (env, { cliente, rota, codigo, ms }) =>
  env.USO.writeDataPoint({ indexes: [cliente], blobs: [rota, String(codigo)], doubles: [ms, 1] });
```

Se um dia trocar `blob1` de lugar, os dados antigos ficam misturados. Acrescente sempre **no fim**.

## Perguntar

A pergunta vai por HTTP, com um [token](/conceitos/tokens-de-api-da-cloudflare) que só lê análises. Este comando segue a documentação:

```bash
curl "https://api.cloudflare.com/client/v4/accounts/NUMERO-DA-CONTA/analytics_engine/sql" \
  --header "Authorization: Bearer $TOKEN" \
  --data "SELECT index1 AS cliente, SUM(_sample_interval) AS pedidos
          FROM uso_da_api WHERE timestamp > NOW() - INTERVAL '7' DAY
          GROUP BY cliente ORDER BY pedidos DESC LIMIT 10"
```

## Por que somar _sample_interval, e não contar linhas

Quando chega muita coisa, o Analytics Engine guarda **uma amostra**. Cada linha traz `_sample_interval`: quantas linhas ela representa. Veja a diferença num modelo:

```js amostra.mjs
const reais = { ana: 100_000, bia: 40 };
const guardadas = [];
for (const [cliente, n] of Object.entries(reais)) {
  const intervalo = Math.max(1, Math.round(n / 1000));       // quem manda muito é amostrado; quem manda pouco, não
  for (let i = 0; i < n; i += intervalo) guardadas.push({ cliente, intervalo });
}
for (const c of Object.keys(reais)) {
  const linhas = guardadas.filter((l) => l.cliente === c);
  console.log(c, "| real:", reais[c], "| contando linhas:", linhas.length, "| somando o intervalo:", linhas.reduce((s, l) => s + l.intervalo, 0));
}
```

```text o mesmo dado, contado de dois jeitos
ana | real: 100000 | contando linhas: 1000 | somando o intervalo: 100000
bia | real: 40 | contando linhas: 40 | somando o intervalo: 40
```

A Bia, que usa pouco, não foi amostrada. É por isso que o `index` deve ser **o cliente**: a amostra é feita dentro de cada um, e o pequeno não some no barulho do grande.

Para médias, use a mesma ideia: `SUM(_sample_interval * double1) / SUM(_sample_interval)`.

## Limites e preço

De **dezembro de 2026**:

| | Grátis | Pago |
| --- | --- | --- |
| Anotações | 100 mil por dia | 10 milhões por mês, depois US$ 0,25 por milhão |
| Perguntas | 10 mil por dia | 1 milhão por mês, depois US$ 1,00 por milhão |

A página de preços avisa que a cobrança **ainda não começou**, e que os valores estão lá para você planejar. Cada anotação leva até 20 textos, 20 números e um índice. Um pedido faz até 250 anotações, e os dados duram **três meses**.

```ramos
É aqui que eu guardo?
Pense em como vai usar o número
Saber tendência, ranking, média -> Analytics Engine
Cobrar o cliente ao centavo -> D1 ou Durable Object
Ler o erro de um pedido específico -> logs
Guardar eventos por anos -> Basin
```

> [!nao] Não é um contador de tela
>
> O dado leva um instante para aparecer, e o total pode ser estimado. Para mostrar "restam 3 vagas", use um [Durable Object](/conceitos/contador-com-durable-objects).

> [!atencao] Anotação não é lugar de dado pessoal
>
> É tentador guardar e-mail e IP "para investigar depois". Anote um número interno do cliente. Se um pedido de exclusão chegar, você não terá de procurar a pessoa em milhões de linhas. Veja [LGPD na Cloudflare](/conceitos/lgpd-na-cloudflare).
