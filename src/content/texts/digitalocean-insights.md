> [!definicao]
>
> O **Insights** é o painel de monitoramento da DigitalOcean. Ele guarda três tipos de sinal: **métricas** (números ao longo do tempo), **logs** (o que o programa escreveu) e **traces** (o caminho de um pedido por vários serviços). Com eles, mostra gráficos e manda avisos.

> [!analogia] O painel do carro
>
> Você dirige sem abrir o capô. O **painel** mostra velocidade, combustível e temperatura. Se a luz vermelha acende, você sabe que tem algo errado e **onde olhar primeiro**. Dirigir sem painel dá certo até o dia em que a gasolina acaba na estrada.

```animacao
painel-do-carro-digitalocean
```

## O que já vem ligado

| Recurso | Métricas | Logs |
| --- | --- | --- |
| [Droplet](/conceitos/droplets) | CPU, rede e disco; o resto pede o [agente](/conceitos/agente-de-metricas-do-droplet) | Não |
| [App Platform](/conceitos/app-platform) | Sim | Sim, se você ligar |
| [DOKS](/conceitos/doks) | Sim | Sim, se você ligar |
| [Bancos gerenciados](/conceitos/bancos-gerenciados-da-digitalocean) | Sim | Por [encaminhamento](/conceitos/opensearch-na-digitalocean) |
| [Balanceador](/conceitos/balanceadores-da-digitalocean) | Sim | Não |
| [Functions](/conceitos/digitalocean-functions) | Sim | Sim, se você ligar |

As tabelas da documentação mudam rápido, porque o serviço ficou pronto para uso geral em 20/11/2026.

## As quatro medidas que importam

1. **Movimento**: quantos pedidos chegam por segundo.
2. **Erros**: quantos falham.
3. **Demora**: quanto o cliente espera.
4. **Ocupação**: quão cheio está o que tem limite (CPU, memória, disco, conexões).

As três primeiras dizem **se** o cliente está sofrendo. A quarta ajuda a dizer **por quê**.

## Ler um gráfico sem se enganar

- **Olhe a demora do p95, e não só a média.** O p95 é o tempo que 95% dos pedidos não passam. A média esconde o cliente que esperou dez segundos.
- **Compare com o mesmo horário da semana passada.** Uma subida às 12h pode ser só o almoço.
- **Marque a hora do último deploy.** Boa parte dos problemas começa ali.

## Perguntar pelo terminal

As métricas aceitam **PromQL**, a mesma linguagem do Prometheus:

```bash
doctl insights metrics labels --region nyc3
doctl insights metrics query --region nyc3 --query 'up'
doctl insights dashboard list
```

O nome de cada métrica está na referência de cada produto. O do uso de CPU de um Droplet, por exemplo, é `do.droplets.cpu_utilization`.

## Montar um painel útil

Faça **um painel por serviço**, e não um por máquina. No topo, as três medidas do cliente. Embaixo, a ocupação dos recursos. Se alguém do time não entende o painel em dez segundos, há gráficos demais.

## Quanto custa

| Item | Preço em 27/12/2026 |
| --- | --- |
| Métricas da plataforma, painéis e alertas | Grátis |
| Entrada de logs e traces | 5 GB grátis por mês, depois US$ 0,50 por GB |
| Guarda além de 30 dias | US$ 0,025 por GB ao mês |
| Repasse de logs para fora | US$ 0,10 por GB |

As métricas da sua própria aplicação, enviadas no padrão [OpenTelemetry](/conceitos/o-que-e-opentelemetry), estão em **prévia privada**. Até lá, quem precisa delas usa o Prometheus e o Grafana no próprio cluster.

> [!atencao] Quem ligou na prévia continua ligado
>
> Recursos que juntavam logs durante a prévia pública seguem ligados e passaram a ser cobrados em 20/11/2026. Confira em **Settings**, na parte de ingestão.

> [!sim] Olhe antes de precisar
>
> Abra o painel em um dia normal, uma vez por semana. Só sabe o que é estranho quem conhece o normal.
