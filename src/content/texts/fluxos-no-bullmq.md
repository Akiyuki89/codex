> [!definicao]
>
> Um **fluxo** é uma árvore de jobs. O **pai** só entra na fila quando **todos os filhos** terminam bem.

> [!analogia] O prato do dia
>
> O arroz, a carne e a salada são feitos ao mesmo tempo, por pessoas diferentes. A **montagem** só começa quando os três estão prontos.

## Dividir e juntar

```animacao
fluxo-pai-e-filhos
```

```ts
import { FlowProducer } from "bullmq";

const fluxos = new FlowProducer({ connection });

await fluxos.add({
  name: "montar-relatorio",
  queueName: "relatorios",
  data: { relatorioId: "r_91" },
  children: [
    { name: "vendas", queueName: "consultas", data: { mes: 5 } },
    { name: "estoque", queueName: "consultas", data: { mes: 5 } },
    { name: "clientes", queueName: "consultas", data: { mes: 5 } },
  ],
});
```

No worker do pai:

```ts
new Worker("relatorios", async (job) => {
  const partes = Object.values(await job.getChildrenValues());
  return montarPdf(partes);
}, { connection });
```

*Fan-out* é espalhar em vários; *fan-in* é juntar de volta.

## E se um filho falhar?

> [!nao] O padrão é esperar para sempre
>
> Se as tentativas do filho acabarem, o pai **fica preso** em `waiting-children`. Nenhum erro aparece nele.

| Opção no filho | O que acontece com o pai |
| --- | --- |
| (nenhuma) | Fica esperando |
| `failParentOnFailure: true` | Falha também |
| `ignoreDependencyOnFailure: true` | Segue sem aquele filho |
| `continueParentOnFailure: true` | Começa logo, para tratar a falha |

```ts
const filho = { name: "vendas", queueName: "consultas", opts: { failParentOnFailure: true } };
```

## Passos em sequência

Para 1 → 2 → 3, aninhe: o passo 3 é o pai, o 2 é filho dele, e o 1 é filho do 2. Os filhos rodam **antes**.

| | Orquestração | Coreografia |
| --- | --- | --- |
| Quem decide o próximo passo | O fluxo, em um lugar só | Cada worker, ao terminar |
| Vantagem | O processo inteiro é visível | Ninguém depende do centro |
| Custo | O centro conhece todos | Difícil enxergar o todo |

> [!atencao] Cuidado com o tamanho
>
> Mil filhos com cem netos cada são cem mil jobs no Redis. Passe ids entre as etapas, e não os dados.
