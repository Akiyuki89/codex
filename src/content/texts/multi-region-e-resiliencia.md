> [!definicao]
>
> **Resiliência** é continuar funcionando, mesmo que pior, quando uma parte falha. **Multi-region** é levar essa ideia ao lugar: se uma região inteira do provedor cair, outra atende.

> [!analogia] O navio
>
> O casco é dividido em compartimentos. Se um enche de água, as portas se fecham, e o navio continua.
>
> Sem as divisórias, um furo pequeno afunda tudo.

## As proteções, uma por falha

| Proteção | Contra o quê | O que faz |
| --- | --- | --- |
| **Timeout** | Dependência lenta | Desiste |
| **Retry com jitter** | Oscilação | Tenta de novo, espaçado |
| **Circuit breaker** | Dependência fora do ar | Para de chamar |
| **Bulkhead** | Uma parte consumindo tudo | Limita o espaço de cada uma |
| **Fallback** | Falta da resposta | Entrega algo mais simples |
| **Feature flag** | Uma função com problema | [Desliga](/conceitos/feature-flags-e-rollout) sem deploy |

As três primeiras estão em [clientes HTTP](/conceitos/clientes-http-no-nestjs). Falta a mais esquecida.

## Bulkhead: os compartimentos

O relatório é lento. Vinte pessoas pedem ao mesmo tempo, e o login para, porque os dois usam as mesmas conexões:

```animacao
compartimentos-do-navio
```

```ts reports.controller.ts
import { Controller, Get } from '@nestjs/common';
import { Bulkhead, Signal, Timeout } from '@nestjs/resilience';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('sales')
  // 2 rodando, 3 esperando. O sexto recebe 503 na hora
  @Bulkhead({ maxConcurrent: 2, maxQueue: 3, queueTimeout: '10s' })
  @Timeout('30s')
  sales(@Signal() signal: AbortSignal) {
    return this.reports.sales(signal);
  }
}
```

O decorator vem do `@nestjs/resilience`, e conta **por processo**. O mesmo princípio vale para um pool separado para relatórios, uma fila por prioridade ou um grupo de réplicas só para os webhooks.

## Timeouts em cadeia

Cada camada precisa desistir **antes** de quem a chamou. Se não, você trabalha para alguém que já foi embora:

```text
navegador 10 s  >  gateway 8 s  >  API 6 s  >  frete 2 s por tentativa
```

O contrário é comum: o gateway desiste em 5 segundos, e a API continua por 30, ocupando uma conexão para nada.

## Multi-region

| | Backup em outra região | Active-passive | Active-active |
| --- | --- | --- | --- |
| **A segunda região** | Só tem os dados | Pronta, sem tráfego | Atendendo |
| **Tempo para voltar** | Horas | Minutos | Segundos |
| **Dados perdidos** | Desde o último backup | Segundos | Depende dos conflitos |
| **Custo** | Baixo | Quase o dobro | O dobro, e muito mais complexidade |

Dois números decidem, e quem responde é o **negócio**:

- **RTO:** quanto tempo podemos ficar fora?
- **RPO:** quanto dado podemos perder?

## O difícil é o dado

A API sobe em qualquer lugar. O banco é que tem distância: entre São Paulo e a Virgínia, são mais de 100 ms por ida e volta.

- **Replicação assíncrona:** rápida, mas a outra região está sempre um pouco atrás. Na queda, esse pouco se perde.
- **Replicação síncrona:** não perde nada, e toda gravação paga a viagem.
- **Escrever nas duas:** alguém precisa resolver o conflito quando o mesmo registro muda nos dois lados.

O caminho mais comum é **um dono por dado**: cada cliente pertence a uma região, e só ela grava os dados dele.

> [!dominio] Antes de outra região, outra zona
>
> Várias zonas na mesma região cobrem a maioria das quedas, sem o problema da distância. Muita empresa para aí, e está certa.

## Réplicas só ajudam se

- o **estado** está fora do processo: sessão, arquivo e cache compartilhado;
- quem está atrás **aguenta** mais carga;
- o balanceador **distribui** de verdade.

## Erros comuns

### 1. Plano nunca testado

Failover que ninguém executou não existe. Marque um dia e derrube a região principal.

### 2. A segunda região depende da primeira

O login, o DNS ou as chaves ficaram só lá. Na queda, caem os dois.

### 3. Fallback que nunca rodou

O código de emergência quebra justamente na emergência. Exercite-o nos testes.
