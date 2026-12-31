> [!definicao]
>
> Na Cloudflare há dois tipos de cobrança. A **fixa** é o plano do domínio e assinaturas. A **por uso** cresce com pedidos, dados guardados e tempo de computação. Controlar gasto é vigiar a segunda, com **avisos** e, em alguns produtos, com **limites**.

> [!analogia] A boia da caixa d'água
>
> A conta de água alta tem dois remédios. Um **alarme** toca quando a caixa passa do nível, e a água continua entrando. A **boia** fecha o registro sozinha. A boia nunca deixa transbordar, mas também pode deixar a casa sem água no banho.

```animacao
boia-da-caixa-dagua-cloudflare
```

## Três ferramentas

| Ferramenta | O que faz ao chegar no valor |
| --- | --- |
| **Billable usage** | mostra o gasto por dia e por produto |
| **Budget alert** | manda um e-mail; nada para |
| **Spending limit** | bloqueia o produto até o próximo período |

As três ficam em **Manage Account**, **Billing**, para contas que pagam por uso. A situação é a de dezembro de 2026.

## O aviso

Crie **dois**: um no valor normal do mês e outro no valor que assusta. Cada um manda **um e-mail por período**. Se o de "normal" chega no dia 8, algo mudou.

## O limite

Em dezembro de 2026, o limite existia para **Workers** e para **Durable Objects**, cada um com o seu, valendo para a conta toda. O AI Gateway tem limites próprios para gasto com IA.

> [!nao] O limite derruba
>
> Bateu o valor, **todos** os Workers da conta param de atender, inclusive o site que vende. Não existe "só este Worker". E o limite não garante o teto exato: a medição atrasa, e a fatura pode passar um pouco. Para loja, prefira avisos e guarde o limite num valor bem alto, como freio de emergência.

## De onde vem o susto

Quase sempre de um destes quatro:

```ramos
A conta triplicou. O que olhar?
Pedidos de Workers subiram -> robô, laço ou cache desligado
CPU subiu -> código novo mais pesado
Linhas lidas no D1 subiram -> consulta sem índice
Armazenamento subiu -> sem regra para apagar
```

O **laço** merece um exemplo. Um Worker chama a si mesmo por engano, ou uma fila devolve a mensagem para ela mesma. Um pedido vira milhares. Um **modelo** da conta, com os preços de Workers de dezembro de 2026:

```js susto.mjs
const preco = (pedidos, cpuMs) => {
  const extraPedidos = Math.max(0, pedidos - 10e6) / 1e6 * 0.30;
  const extraCpu = Math.max(0, cpuMs - 30e6) / 1e6 * 0.02;
  return 5 + extraPedidos + extraCpu;
};
const casos = [
  ["mês normal, com cache", 8e6, 3],
  ["o cache deixou de pegar", 60e6, 3],
  ["cada pedido chama outros 20", 160e6, 3],
  ["laço rodando por um fim de semana", 2000e6, 3],
];
for (const [nome, pedidos, cpu] of casos) {
  console.log(`${nome.padEnd(34)} US$ ${preco(pedidos, pedidos * cpu).toFixed(2).padStart(7)}`);
}
```

```text quatro meses do mesmo site
mês normal, com cache              US$    5.00
o cache deixou de pegar            US$   23.00
cada pedido chama outros 20        US$   59.00
laço rodando por um fim de semana  US$  721.40
```

O último número é desagradável, e ainda assim menor do que o mesmo laço costuma custar em outros lugares. Um aviso de US$ 20 teria chegado no sábado de manhã.

## Reduzir, na ordem que rende mais

1. **Cache.** Pedido servido do cache não acorda Worker nem banco. É o maior desconto que existe.
2. **Arquivo estático direto.** Imagem e CSS não precisam passar pelo código.
3. **Barrar robô ruim** antes do Worker, com [limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare).
4. **Índice no banco.** O D1 cobra por linha **lida**.
5. **Apagar por prazo.** [Ciclo de vida](/conceitos/ciclo-de-vida-no-r2) no R2, validade no KV.
6. **Amostrar logs.** Desde dezembro de 2026, logs e traces têm cobrança por GB.

## Freio dentro do código

Um teto de tempo de CPU corta um cálculo descontrolado antes de virar conta:

```json trecho do wrangler.jsonc
{
  "limits": { "cpu_ms": 50 }
}
```

E numa [fila](/conceitos/cloudflare-queues), limite as tentativas e mande o que falhou para outra fila, em vez de repetir para sempre.

## Rotina de dez minutos por mês

- Abra **Billable usage** e veja os três produtos no topo.
- Compare com o mês anterior.
- Cancele assinaturas de domínios que morreram.
- Confira se o e-mail do aviso ainda é de alguém que trabalha na empresa.

> [!atencao] Alarme cedo, boia alta
>
> Dois avisos baixos para saber, um limite alto para emergência e cache para gastar menos.
