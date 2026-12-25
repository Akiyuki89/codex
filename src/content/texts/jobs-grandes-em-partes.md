> [!definicao]
>
> **Chunking** é cortar um trabalho enorme em **lotes** pequenos, cada um em um job.

> [!analogia] A mudança de casa
>
> Você não leva a casa em uma viagem. Enche **caixas numeradas**. Se a caixa 37 cair, você refaz a 37, e não a mudança inteira. E várias pessoas carregam ao mesmo tempo.

## Um job gigante ou cem pequenos?

| | Um job de 1 milhão | 1.000 jobs de 1.000 |
| --- | --- | --- |
| Falhou no fim | Começa do zero | Repete um lote |
| Vários workers | Só um trabalha | Todos trabalham |
| Deploy no meio | Interrompe tudo | Interrompe segundos |
| Progresso | Precisa programar | Basta contar |

## Como dividir

```ts
async function importar(loteId: string, ultimoId: number, tamanho = 1_000) {
  const jobs = [];
  for (let inicio = 1; inicio <= ultimoId; inicio += tamanho) {
    const fim = Math.min(inicio + tamanho - 1, ultimoId);
    jobs.push({
      name: "faixa",
      data: { loteId, inicio, fim },            // só o intervalo
      opts: { jobId: `${loteId}-${inicio}`, attempts: 3 },
    });
  }
  await fila.addBulk(jobs);
}
```

O `jobId` com o número da faixa evita criar a mesma parte duas vezes.

## Repetir só o que falhou

```ts
const falhos = await fila.getFailed();
await Promise.all(falhos.filter((j) => j.data.loteId === loteId).map((j) => j.retry()));
```

> [!sim] Cada faixa precisa ser repetível
>
> Grave com `ON CONFLICT`, para que refazer a faixa não duplique as linhas que já entraram.

> [!atencao] Divida também a divisão
>
> Para dezenas de milhões, não crie todos os jobs de uma vez. Um job "planejador" cria as próximas faixas aos poucos.
