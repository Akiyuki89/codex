> [!definicao]
>
> `queue.add(nome, dados, opções)` coloca um job na fila. O nome diz **o que fazer**; as opções dizem **como**.

> [!analogia] O que se anota na comanda
>
> O prato é o nome. "Mesa 7, sem cebola" são os dados. "Só às 20h", "é urgente" e "se queimar, refaça" são as opções.

## As opções do dia a dia

```ts
await emails.add(
  "boas-vindas",
  { usuarioId: "u_42" },
  {
    jobId: "boas-vindas-u_42",
    delay: 10 * 60_000,                             // daqui a 10 minutos
    attempts: 5,
    backoff: { type: "exponential", delay: 1_000 },
    priority: 2,
  },
);
```

Para não repetir, defina o padrão da fila:

```ts
const emails = new Queue("emails", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 1_000 },
    removeOnComplete: { age: 24 * 3600, count: 1_000 },
    removeOnFail: { age: 7 * 24 * 3600 },
  },
});
```

> [!atencao] Sem retenção, nada é apagado
>
> Por padrão, concluídos e falhos ficam **para sempre**. É a causa mais comum de Redis cheio. Guarde poucos concluídos e os falhos por alguns dias.

## Prioridade

O número **menor** sai antes. Mas um job **sem prioridade** passa na frente de todos os que têm:

```text
Entraram: p10, p1, sem prioridade
Saíram:   sem prioridade, p1, p10
```

Se usar prioridade, defina em todos os jobs da fila.

## Regras do jobId

| Valor | Aceita? |
| --- | --- |
| `boas-vindas-u_42` | Sim |
| `boas-vindas:u_42` | **Não**: dois-pontos separa as chaves do Redis |
| `42` | **Não**: número inteiro confunde com os ids automáticos |

## Vários de uma vez

```ts
await emails.addBulk(usuarios.map((u) => ({ name: "aviso", data: { usuarioId: u.id } })));
```

É uma ida só ao Redis, e entram todos ou nenhum.
