> [!definicao]
>
> O **Grafana Cloud** é o Grafana com Prometheus, Loki, Tempo e alertas funcionando na infraestrutura da **própria Grafana Labs**. Você só envia os dados e abre a página. Em troca, paga conforme o uso.

> [!analogia] A lavanderia
>
> Ter máquina em casa é barato por lavagem, e quando ela quebra o problema é **seu**. A lavanderia cobra **por quilo** e nunca falta. Para um solteiro compensa. Para um hotel, a conta por quilo assusta, e ele compra as máquinas.

```animacao
lavanderia-por-quilo
```

## O que está incluído

| Peça | Equivale a |
| --- | --- |
| Métricas | Prometheus com armazenamento de longo prazo, no **Mimir** |
| Logs | **Loki** |
| Traces | **Tempo** |
| Alertas e plantão | alertas do Grafana e escalas |
| Testes | k6 e verificações de fora |

As linguagens são as mesmas: PromQL, LogQL e TraceQL. O que você aprendeu até aqui continua valendo.

## O plano grátis

Em dezembro de 2026, segundo o site da Grafana, sem cartão de crédito:

| Item | Limite |
| --- | --- |
| Séries ativas | cerca de 10 mil |
| Logs | 50 GB por mês |
| Traces | 50 GB por mês |
| Usuários | 3 |
| Guarda dos dados | 14 dias |

Os números mudam. Confira em `grafana.com/pricing` antes de contar com eles.

É ótimo para estudar e para um projeto pessoal. Uma API com dois servidores cabe com folga.

## Enviar

Você continua com um coletor perto do programa, o [Alloy](/conceitos/grafana-alloy). Muda o destino:

```hcl
prometheus.remote_write "nuvem" {
  endpoint {
    url = sys.env("URL_DAS_METRICAS")

    basic_auth {
      username = sys.env("ID_DA_CONTA")
      password = sys.env("TOKEN_DE_ESCRITA")
    }
  }
}
```

O token vem do ambiente e só precisa da permissão de **escrever métricas**. Se vazar, ninguém lê os seus dados com ele.

## A unidade que cobra: série ativa

Uma **série ativa** é uma combinação de métrica e labels que recebeu amostra nos últimos minutos. É o que mais pesa na conta. Dá para saber o seu número **antes** de contratar:

```promql
prometheus_tsdb_head_series
```

Com um servidor e uma API pequena, separado por origem:

```promql
sort_desc(count by (job) ({__name__!=""}))
```

```text saída
{job="maquina"} => 951
{job="pizzaria"} => 58
```

A **máquina** gera muito mais séries do que o programa. Multiplique pela quantidade de servidores. Quase sempre dá para descartar metade no coletor sem ninguém notar.

O outro cuidado é o intervalo. Coletar a cada 15 segundos em vez de 60 não cria séries, mas manda quatro vezes mais pontos, e alguns planos cobram por isso.

## Vale a pena?

| A favor da nuvem | A favor de manter em casa |
| --- | --- |
| equipe pequena, sem tempo | já há quem cuide de servidores |
| precisa funcionar esta semana | volume grande e estável |
| observar **de fora** do seu datacenter | dados que não podem sair |
| picos imprevisíveis | conta fixa e conhecida |

Não compare só com o preço do servidor. Some as **horas** de quem atualiza, faz backup e atende quando o Loki enche o disco às 2h.

## Um meio-termo

Muita gente mantém o Prometheus **em casa**, com tudo, por poucos dias, e envia à nuvem **só o importante**: as métricas dos alertas e as recording rules. O volume cai muito, e os avisos saem mesmo quando a sua rede cai.

## Antes de assinar

- [ ] Medi as **séries** e os **GB por dia** de logs
- [ ] Pus um **alerta de consumo** e um teto de gasto
- [ ] Escolhi a **região** onde os dados ficam
- [ ] Tirei **dados pessoais** dos logs antes do envio
- [ ] Sei como **sair**: dashboards no Git, coletor com destino trocável

O último é o mais importante. Com o Alloy ou o OpenTelemetry no meio, trocar de fornecedor é mudar um endereço.

> [!nao] Um label que custa caro
>
> Alguém põe o id do cliente em uma métrica na sexta à tarde. Na segunda, são 400 mil séries. Em casa, o Prometheus fica lento. Na nuvem, chega uma **fatura**.

> [!atencao] Comece pelo grátis, mesmo que vá sair
>
> Subir os três sinais em uma tarde ensina o que você quer. Depois fica mais fácil montar o seu.
