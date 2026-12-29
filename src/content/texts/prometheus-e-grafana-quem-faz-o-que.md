> [!definicao]
>
> O **Prometheus** é um banco de dados de métricas que vai buscar os números nos seus sistemas, guarda com a hora e responde a perguntas sobre eles. O **Grafana** é a tela: transforma as respostas em gráficos e painéis. Os dois são gratuitos e de código aberto.

> [!analogia] O contador e o cartaz
>
> Dona Lúcia passa de mesa em mesa a cada 15 segundos, **anota tudo no caderno** e sabe responder qualquer conta sobre a noite. Ela não desenha nada. Seu Olavo não anota nada, mas **pega o caderno dela e faz o cartaz** que todo mundo entende de longe. Sem o caderno, o cartaz fica em branco.

```animacao
contador-e-cartaz
```

## O caminho de um número

**Do programa até a tela**

```fluxo
API da pizzaria | mostra os números em /metrics
Prometheus | busca a cada 15 s e guarda
Grafana | pergunta e desenha
Sol | olha e decide
```

Repare em quem procura quem: o Prometheus vai **até** a API. O Grafana vai **até** o Prometheus. A API não conhece nenhum dos dois, só deixa os números à disposição.

## Ligando a coleta

Este arquivo já é um monitoramento de verdade:

```yaml prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8000"]
```

Em português: “a cada 5 segundos, busque os números no endereço `localhost:8000`, e chame isso de `pizzaria`”.

```bash
./prometheus --config.file=prometheus.yml
```

Depois de meio minuto de movimento, perguntamos quantas requisições por segundo cada rota recebe. A linguagem da pergunta se chama **PromQL**:

```promql
sum by (rota) (rate(http_requests_total[30s]))
```

```text resposta
{rota="/cardapio"} => 11.840473618944758
{rota="/pedidos/:id"} => 4.160166406656266
{rota="/pedidos"} => 3.95469890009161
```

O Prometheus tem uma tela própria, em `localhost:9090`, onde você digita a consulta e vê um gráfico simples. Para investigar, basta. Para deixar uma tela na parede ou mostrar à Nina, entra o Grafana.

## Quem faz o quê

| Tarefa | Prometheus | Grafana |
| --- | --- | --- |
| Buscar métricas nos sistemas | sim | não |
| Guardar o histórico | sim | não, lê de quem guarda |
| Fazer contas | sim, com PromQL | manda a conta para a fonte |
| Desenhar gráficos | só o básico | é a especialidade |
| Painéis para a equipe | não | sim |
| Ler logs e traces | não | sim, de outras fontes |
| Avaliar regras de alerta | sim | também sabe |

A última linha confunde muita gente. Os dois conseguem criar alertas. No arranjo clássico, a regra mora no **Prometheus**, que continua avaliando mesmo se o Grafana cair.

## As outras peças

Quando alguém diz “uma pilha de Prometheus”, costuma haver mais gente na sala:

- **Alertmanager:** recebe os alertas do Prometheus, junta os repetidos e manda para o Slack, o e-mail ou o telefone.
- **Exporters:** tradutores. O PostgreSQL não fala a língua do Prometheus, então um programa pequeno pergunta ao banco e mostra os números no formato certo.
- **Loki:** faz com os logs o que o Prometheus faz com as métricas.
- **Tempo:** guarda os traces.
- **Thanos e Mimir:** para quando um Prometheus só não dá conta.

Você não precisa de nada disso hoje. API, Prometheus e Grafana já formam um conjunto completo.

## Dá para usar separado?

Dá. O Grafana desenha dados do PostgreSQL, do CloudWatch da Amazon e de dezenas de outras fontes, sem Prometheus nenhum. E há equipes que usam o Prometheus só para alertas, sem painel.

O que não existe é Grafana **sem fonte**. Ele não mede nada sozinho.

> [!nao] Procurar o dado que sumiu no Grafana
>
> Painel vazio quase nunca é problema do Grafana. Pergunte direto ao Prometheus primeiro. Se ele também não sabe, o problema está na **coleta**.

> [!atencao] Prometheus guarda números, não pedidos
>
> Ele aceita perder uma coleta e segue em frente. Ótimo para vigiar, errado para cobrar cliente. Valor que precisa bater no centavo fica no **banco de dados**.
