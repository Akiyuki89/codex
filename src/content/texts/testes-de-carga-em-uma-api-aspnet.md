> [!definicao]
>
> Um **teste de carga** faz o papel de **muita gente ao mesmo tempo**, e mede duas coisas: quanto tempo cada um espera e quantos pedidos falham. Ele responde, antes da promoção de Natal, se a API aguenta.

> [!analogia] O ensaio da ponte
>
> Antes de abrir a ponte, enfileiram **caminhões carregados** em cima e medem quanto ela enverga. Ninguém abre e "vê o que acontece". E a pergunta boa não é "qual o peso **médio**", mas "quanto enverga para os **piores** cinco por cento dos dias".

```animacao
ensaio-da-ponte-cs
```

## Uma API com um gargalo

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();

var conexoes = new SemaphoreSlim(10);   // o "banco" só atende dez por vez

app.MapGet("/pedidos", async () =>
{
    await conexoes.WaitAsync();
    try { await Task.Delay(20); return Results.Ok(new { total = 42 }); }   // 20 ms de consulta
    finally { conexoes.Release(); }
});

app.Run();
```

O **k6** é uma ferramenta livre, com o roteiro em JavaScript:

```js carga.js
import http from 'k6/http'
import { check } from 'k6'

export const options = {
  scenarios: {
    pouca: { executor: 'constant-vus', vus: 5, duration: '6s', tags: { fase: 'pouca' } },
    muita: { executor: 'constant-vus', vus: 100, duration: '6s', startTime: '7s', tags: { fase: 'muita' } },
  },
  thresholds: {
    'http_req_duration{fase:pouca}': ['p(95)<100'],   // 95% em até 100 ms
    'http_req_duration{fase:muita}': ['p(95)<100'],
    http_req_failed: ['rate<0.01'],                   // menos de 1% de erro
  },
}

export default function () {
  check(http.get('http://localhost:5000/pedidos'), { 'veio 200': (r) => r.status === 200 })
}
```

```bash
k6 run carga.js
```

```text resumo
5 pessoas          mediana   21 ms   p95   22 ms   dentro do limite
100 pessoas        mediana  203 ms   p95  205 ms   REPROVADO
erros: 0%
```

Com cinco pessoas, cada uma leva o tempo da consulta. Com cem, **nenhum erro** aparece, e todo mundo espera dez vezes mais: dez são atendidas, e noventa ficam na fila. A conta bate: 100 pessoas ÷ 10 vagas × 20 ms.

## As palavras

| Termo | Quer dizer |
| --- | --- |
| Latência | Quanto **uma** pessoa espera |
| Vazão | Quantos pedidos por segundo passam |
| p95 | 95% esperaram menos do que isto |
| p99 | O azar de um em cada cem. Quem abre vinte telas encontra |
| Usuário virtual | Um visitante simulado, que só faz outro pedido quando o anterior volta |

A média esconde: nove pedidos de 10 ms e um de 2 segundos dão "209 ms", que não é a experiência de **ninguém**.

## Os tipos de teste

| Tipo | Pergunta |
| --- | --- |
| Carga | Aguenta o movimento esperado? |
| Estresse | Onde quebra? E volta sozinho depois? |
| Pico | E se triplicar em dez segundos? |
| Resistência | Depois de quatro horas, a memória cresceu? |

O último acha vazamentos que nenhum outro pega.

## Fazer direito

- **Máquina separada** gera a carga. No mesmo computador, os dois disputam o processador.
- **Publicado em Release**, com a configuração de produção.
- **Dados parecidos** com os reais. Tabela com cem linhas mente.
- Variar os pedidos. Cem pessoas pedindo o **mesmo** item medem o cache.
- Aquecer antes: os primeiros segundos incluem a compilação do .NET.
- Olhar junto as [métricas do servidor](/conceitos/metricas-no-dotnet): processador, memória, conexões. Elas dizem **onde** está a fila.

Quem prefere escrever em C# tem o **NBomber**. Confira a licença: para uso em empresas, ele é pago.

> [!nao] Só no que é seu
>
> Teste de carga contra o sistema dos outros é, na prática, um ataque, e pode ser crime. Até no seu, avise o provedor de nuvem e a equipe, e cuide para não bater em serviços de terceiros no caminho, como o de pagamento.

> [!atencao] No CI, um pequeno
>
> Um teste de trinta segundos a cada publicação, no ambiente de ensaio, com limites folgados, pega a mudança que deixou tudo três vezes mais lento.
