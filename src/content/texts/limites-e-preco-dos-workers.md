> [!definicao]
>
> O Workers tem um plano **grátis** com limite diário e um **pago** que começa em **US$ 5 por mês**. Você paga por **pedidos** e por **tempo de processamento** (*CPU time*), e o tempo parado esperando uma resposta não entra na conta.

> [!analogia] O taxímetro que para no sinal
>
> Num táxi comum, o relógio corre no engarrafamento. Neste, ele **só anda quando o carro anda**. Parou no sinal, parou de contar. Esperar o passageiro descer também é de graça.

```animacao
taximetro-parado-cloudflare
```

## Os números

Conferidos na documentação em dezembro de 2026:

| | Free | Paid |
| --- | --- | --- |
| Mensalidade | US$ 0 | US$ 5 por conta |
| Pedidos | 100 mil **por dia** | 10 milhões **por mês**; depois US$ 0,30 por milhão |
| Processamento por pedido | 10 ms | Padrão 30 s; pode subir a 5 min |
| Processamento incluído | Sem cobrança | 30 milhões de ms por mês; depois US$ 0,02 por milhão |
| Memória | 128 MB | 128 MB |
| Chamadas para fora, por pedido | 50 | 10.000 |
| Workers na conta | 100 | 500 |
| Horários (*cron*) na conta | 5 | 1.000 |
| Tamanho do Worker | 64 MiB | 64 MiB |
| Saída de dados | Grátis | Grátis |
| Pedidos a [arquivos estáticos](/conceitos/site-estatico-em-workers) | Grátis e sem limite | Grátis e sem limite |

## Processar é diferente de esperar

**Um pedido de 180 ms que gasta 3 ms**

```fluxo
Lê o pedido e confere o login: 1 ms de processamento
Pergunta ao banco: 90 ms de espera, não conta
Pergunta a outra API: 85 ms de espera, não conta
Monta a resposta: 2 ms de processamento
```

Segundo a documentação, o Worker médio gasta por volta de **2,2 ms**. Montar páginas no servidor ou ler JSON grande costuma ficar entre 10 e 20 ms, e aí o Free aperta.

## A conta em código

```js conta.mjs
const usd = (n) => "US$ " + n.toFixed(2);
function mes({ pedidos, ms, estaticos = 0 }) {
  const dinamicos = pedidos - estaticos;
  const porPedidos = Math.max(0, dinamicos - 10e6) / 1e6 * 0.30;
  const porCpu = Math.max(0, dinamicos * ms - 30e6) / 1e6 * 0.02;
  const cabeNoFree = dinamicos / 30 <= 100e3 && ms <= 10;
  return { porDia: Math.round(dinamicos / 30), cabeNoFree, porPedidos, porCpu, total: 5 + porPedidos + porCpu };
}
const casos = {
  "blog da escola": { pedidos: 900e3, ms: 4, estaticos: 800e3 },
  "loja do bairro": { pedidos: 6e6, ms: 8, estaticos: 5e6 },
  "API com 15 milhões": { pedidos: 15e6, ms: 7 },
  "API com 100 milhões": { pedidos: 100e6, ms: 7 },
};
for (const [nome, c] of Object.entries(casos)) {
  const r = mes(c);
  console.log(nome.padEnd(20), `${r.porDia.toLocaleString("pt-BR")} por dia`.padEnd(19),
    r.cabeNoFree ? "cabe no Free" : `Paid: ${usd(r.total)} (pedidos ${usd(r.porPedidos)}, processamento ${usd(r.porCpu)})`);
}
```

```text quatro tamanhos de projeto
blog da escola       3.333 por dia       cabe no Free
loja do bairro       33.333 por dia      cabe no Free
API com 15 milhões   500.000 por dia     Paid: US$ 8.00 (pedidos US$ 1.50, processamento US$ 1.50)
API com 100 milhões  3.333.333 por dia   Paid: US$ 45.40 (pedidos US$ 27.00, processamento US$ 13.40)
```

As duas últimas linhas são os exemplos da própria documentação, e os totais batem. Os bancos, filas e IA têm preço próprio e somam por fora.

## O que acontece no limite

| Passou de | A pessoa vê |
| --- | --- |
| Pedidos do dia, no Free | Erro **1027**, até a virada do dia |
| Tempo de processamento ou memória | Erro **1102** |
| 6 conexões abertas ao mesmo tempo | As outras **esperam** na fila |
| Limite de gasto que você definiu | Os pedidos novos são recusados |

## Gastar menos processamento

```ramos
O meu Worker passa de 10 ms
Meça antes de mexer
Lê um JSON enorme -> guarde só o pedaço usado
Faz a mesma conta para todos -> guarde no cache
Confere senha com bcrypt -> isso é pesado de propósito; use o plano pago
Monta páginas iguais -> gere antes e sirva como arquivo
Redimensiona imagem -> use o Cloudflare Images
```

Se você mudou do Free para o Paid e o erro 1102 continua, **publique de novo**. O limite é gravado na versão no momento do envio.

> [!nao] Subir o limite é escolha sua
>
> No plano pago, o campo `"limits": { "cpu_ms": 50 }` funciona também para **baixo**. Um valor baixo protege o bolso contra um laço infinito: o Worker para, em vez de rodar por meio minuto em cada pedido.

> [!atencao] O Free para, o Paid cobra
>
> No grátis, um robô insistente derruba o seu site no meio da tarde. No pago, ele aumenta a conta. Ponha [limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) no domínio e configure um [teto de gasto](/conceitos/controlar-gastos-na-cloudflare) antes de divulgar.
