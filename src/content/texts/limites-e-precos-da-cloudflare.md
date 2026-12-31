> [!definicao]
>
> Os números públicos da Cloudflare em **dezembro de 2026**, em **dólar e sem impostos**. Preço muda: use a tabela para ter noção de tamanho e confira a página oficial antes de assinar.

## O plano do domínio

| | Free | Pro | Business |
| --- | --- | --- | --- |
| Por mês, pagando o ano | 0 | 20 | 200 |
| Por mês, mês a mês | 0 | 25 | 250 |
| Regras de cache | 10 | 25 | 50 |
| Regras próprias do WAF | 5 | 20 | 100 |
| Tamanho de envio | 100 MB | 100 MB | 200 MB |
| Cópia do Always Online | 30 dias | 15 dias | 5 dias |

O preço é **por domínio**. O Enterprise é por contrato.

## Extras do domínio

| Extra | Preço |
| --- | --- |
| Advanced Certificate Manager | 10 por mês, por domínio |
| APO para WordPress | 5 por mês no Free; incluído do Pro em diante |
| Argo Smart Routing | A partir de 5 por mês, e cresce com o tráfego |
| Load Balancing | A partir de 5 por mês |

## Workers

| | Grátis | Pago: 5 por mês na conta | Passou |
| --- | --- | --- | --- |
| Pedidos | 100 mil por dia | 10 milhões por mês | 0,30 por milhão |
| Processador | 10 ms por pedido | 30 milhões de ms por mês | 0,02 por milhão de ms |
| Chamadas para fora | 50 por pedido | 10 mil por pedido | |
| Arquivos estáticos | Sem limite | Sem limite | |

## Guardar dados

| | Grátis | Incluído no pago, por mês | Passou |
| --- | --- | --- | --- |
| KV, leituras | 100 mil por dia | 10 milhões | 0,50 por milhão |
| KV, gravações | 1.000 por dia | 1 milhão | 5,00 por milhão |
| D1, linhas lidas | 5 milhões por dia | 25 bilhões | 0,001 por milhão |
| D1, linhas gravadas | 100 mil por dia | 50 milhões | 1,00 por milhão |
| D1, espaço | 5 GB | 5 GB | 0,75 por GB |
| R2, espaço | 10 GB | 10 GB | 0,0185 por GB |
| R2, escritas (classe A) | 1 milhão por mês | 1 milhão | 4,50 por milhão |
| R2, leituras (classe B) | 10 milhões por mês | 10 milhões | 0,36 por milhão |
| Hyperdrive, consultas | 100 mil por dia | Sem limite | |

> O espaço do R2 custava 0,015 por GB. O valor novo vale a partir de **1º de janeiro de 2027** para contas novas e de **15 de março de 2027** para as antigas.

## Trabalhar em segundo plano

| | Grátis | Incluído no pago, por mês | Passou |
| --- | --- | --- | --- |
| Durable Objects, pedidos | 100 mil por dia | 1 milhão | 0,15 por milhão |
| Durable Objects, tempo acordado | 13 mil GB-s por dia | 400 mil GB-s | 12,50 por milhão |
| Queues, operações | 10 mil por dia | 1 milhão | 0,40 por milhão |
| Workflows, passos | 3 mil por dia | 500 mil | 0,80 por 100 mil |
| Browser Run | 10 minutos por dia | 10 horas | 0,09 por hora |
| E-mails enviados | Não tem | 3 mil | 0,35 por mil |

Uma mensagem de fila costuma gastar **três** operações: escrever, ler e apagar.

## IA, fotos e vídeo

| | Grátis | Passou |
| --- | --- | --- |
| Workers AI | 10 mil Neurons por dia | 0,011 por mil |
| Vectorize, no plano pago | 50 milhões de números consultados por mês | 0,01 por milhão |
| Images, transformações diferentes | 5.000 por mês | 0,50 por mil |
| Stream, vídeo guardado | Não tem | 5 por mil minutos |
| Stream, vídeo assistido | Não tem | 1 por mil minutos |
| Realtime, tráfego de voz e vídeo | 1.000 GB por mês | 0,05 por GB |

## Observar e proteger

| | Grátis | Pago |
| --- | --- | --- |
| Registros e traces | 0,5 GB por dia, por 7 dias | 50 GB por mês; depois 0,25 por GB |
| Turnstile | 20 widgets | Enterprise |
| Zero Trust | 50 usuários | Por usuário; confira na página |
| Chamadas à API | 1.200 em 5 minutos, por usuário | O mesmo |

## A calculadora

Preencha com os seus números. Ela cobre os itens que mais pesam:

```js conta.mjs
//            incluído,  preço,  a cada
const PRECO = {
  pedidos:    [10e6,     0.30,   1e6],
  cpu_ms:     [30e6,     0.02,   1e6],
  kv_leu:     [10e6,     0.50,   1e6],
  kv_gravou:  [1e6,      5.00,   1e6],
  d1_leu:     [25e9,     0.001,  1e6],
  d1_gravou:  [50e6,     1.00,   1e6],
  r2_gb:      [10,       0.0185, 1],
  r2_leu:     [10e6,     0.36,   1e6],
  fila:       [1e6,      0.40,   1e6],
};
function conta(nome, uso) {
  let total = 5; // mensalidade dos Workers
  const partes = [];
  for (const [item, quanto] of Object.entries(uso)) {
    const [incluido, preco, cada] = PRECO[item];
    const valor = (Math.max(0, quanto - incluido) / cada) * preco;
    total += valor;
    if (valor >= 0.01) partes.push(`${item} ${valor.toFixed(2)}`);
  }
  console.log(`${nome}: US$ ${total.toFixed(2)} por mês`, partes.length ? `(5.00 + ${partes.join(" + ")})` : "(só a mensalidade)");
}

conta("loja pequena", { pedidos: 3e6, cpu_ms: 15e6, d1_leu: 200e6, d1_gravou: 100e3, r2_gb: 8 });
conta("loja média", { pedidos: 40e6, cpu_ms: 320e6, d1_leu: 9e9, d1_gravou: 4e6, r2_gb: 250, r2_leu: 25e6, fila: 6e6 });
conta("contador no KV", { pedidos: 40e6, cpu_ms: 80e6, kv_leu: 40e6, kv_gravou: 40e6 });
```

```text três cenários inventados
loja pequena: US$ 5.00 por mês (só a mensalidade)
loja média: US$ 31.64 por mês (5.00 + pedidos 9.00 + cpu_ms 5.80 + r2_gb 4.44 + r2_leu 5.40 + fila 2.00)
contador no KV: US$ 225.00 por mês (5.00 + pedidos 9.00 + cpu_ms 1.00 + kv_leu 15.00 + kv_gravou 195.00)
```

O terceiro mostra que o **desenho** pesa mais que o tamanho. Gravar no KV a cada visita custa caro. O lugar certo para contar é o [Analytics Engine](/conceitos/analytics-engine).

> [!nao] Grátis para; pago cobra
>
> No plano grátis, estourar o limite **interrompe** o serviço até a virada do dia (UTC). No pago, ele continua e a conta cresce. Ligue um [aviso de gasto](/conceitos/controlar-gastos-na-cloudflare) no primeiro dia.

> [!atencao] Saída de graça muda a conta
>
> R2 e Workers não cobram o tráfego que sai. Ao comparar com outra nuvem, inclua essa linha: num site de fotos ou vídeos, ela costuma ser a maior de todas.
