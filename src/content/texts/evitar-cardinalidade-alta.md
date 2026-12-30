> [!definicao]
>
> **Cardinalidade** é quantas combinações diferentes de labels uma métrica tem. Cada combinação é uma **série**, com lugar na memória. Evitar que ela cresça sem controle é a **manutenção mais importante** de um Prometheus.

> [!analogia] O chaveiro do zelador
>
> Uma chave para cada porta do prédio, tudo bem. Um dia alguém decide que **cada visitante** terá a sua. Em um mês o molho pesa vinte quilos, e o zelador não acha mais a chave da frente. A solução não é um zelador mais forte.

```animacao
chaveiro-do-zelador
```

O que é e como se calcula está em [Cardinalidade: o perigo dos labels](/conceitos/cardinalidade-no-prometheus). Aqui, como **prevenir**.

## A pergunta que resolve

Antes de criar um label: **quantos valores ele pode ter daqui a um ano?**

- Menos de dez: ótimo.
- Algumas dezenas: pense no que ele vai multiplicar.
- “Depende de quantos clientes”: **não**.

## Troque o livre pelo fechado

| Em vez de | Use |
| --- | --- |
| `/pedidos/4821` | `/pedidos/:id` |
| a mensagem do erro | um **tipo**: `tempo_esgotado`, `recusado` |
| o navegador completo | `celular`, `computador` |
| o e-mail do cliente | nada. Isso é log |
| qualquer sabor digitado | o sabor, se está no **cardápio**; senão `outro` |

A última linha é a mais traiçoeira. Se o valor vem **do usuário**, alguém de fora decide quantas séries você terá. Um robô testando endereços inexistentes cria milhares de rotas em uma noite. Toda rota desconhecida deve virar `outra`.

## Trava 1: na coleta

Mesmo com cuidado, um dia escapa. No `prometheus.yml`, cada job tem um teto:

```yaml
scrape_configs:
  - job_name: pizzaria
    sample_limit: 500
    label_limit: 20
    label_value_length_limit: 200
    static_configs:
      - targets: ["localhost:8000"]
```

O que acontece quando alguém publica um label com o número do cliente? Simulei um programa que passa a expor mil séries a mais:

```text saída
versão boa:           up=1  séries=3
com o label novo:      up=0  séries=3
```

E o motivo, na página de *targets*:

```text saída
sample limit exceeded
```

É duro: a coleta **inteira** daquele programa é recusada, e o `up` vai a zero. Mas só dele. Os outros duzentos continuam sendo vistos, e o alerta de `up` avisa o dono na hora.

Escolha o teto olhando o normal e dobrando. Para saber quantas amostras cada alvo entrega hoje:

```promql
max by (job) (scrape_samples_post_metric_relabeling)
```

## Trava 2: jogar fora na porta

Muitos exporters trazem centenas de métricas que ninguém consulta. Descarte antes de guardar:

```yaml
    metric_relabel_configs:
      - source_labels: [__name__]
        regex: "go_gc_.*|promhttp_.*"
        action: drop
      - regex: "id_do_contêiner"
        action: labeldrop
```

Cuidado com o `labeldrop`: se duas séries só se diferenciavam por aquele label, elas passam a **colidir**. Prefira consertar na origem.

## Trava 3: um alerta

```yaml
- alert: SeriesCrescendoRapido
  expr: prometheus_tsdb_head_series > 1.3 * (prometheus_tsdb_head_series offset 1d)
  for: 30m
  annotations:
    summary: "Séries cresceram mais de 30% em um dia"
```

É o aviso mais útil deste artigo. O estrago quase sempre vem de **uma** publicação, e com o aviso no mesmo dia todo mundo ainda lembra qual foi.

## Já explodiu?

- [ ] **Ache** a métrica: veja quais têm mais séries com `topk(10, count by (__name__) ({__name__!=""}))`.
- [ ] **Estanque** com `drop` no `metric_relabel_configs`, e recarregue.
- [ ] **Conserte** o programa.
- [ ] **Espere**: as séries velhas saem da memória em algumas horas, e do disco, ao fim da retenção.
- [ ] Crie o `sample_limit` que faltava.

Reiniciar o Prometheus para “limpar” não ajuda: ele relê tudo ao voltar, e demora.

> [!nao] Buckets também multiplicam
>
> Um histograma com 12 faixas, em 30 rotas e 10 servidores, são quase 5 mil séries. Antes de acrescentar um label a um **histograma**, faça essa conta.

> [!atencao] Um painel de custo
>
> Mostre as séries **por equipe**, em um gráfico público. Ninguém precisa brigar com ninguém: quem se vê no topo costuma resolver sozinho.
