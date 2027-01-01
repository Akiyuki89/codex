> [!definicao]
>
> Com dois clusters, um pedido pode começar em um e terminar no outro, e cada lado vê **metade** da história. Observar os dois é coletar perto, em cada cluster, e **juntar** em um lugar só, sem perder a informação de onde veio cada número.

> [!analogia] Dois diários de bordo
>
> Dois barcos saem juntos, cada um com o seu **diário**. No porto, alguém copia os dois em um caderno só. Se o copista esquecer de anotar **de qual barco** é cada linha, "tempestade às 14h" aparece duas vezes, e ninguém sabe se foram duas tempestades ou uma vista de dois lugares.

```animacao
dois-diarios-de-bordo-istio
```

## O rótulo já está lá

Depois de 20 chamadas, veja o que o proxy do `site` contou:

```bash
kubectl exec deploy/site -c istio-proxy -- \
  pilot-agent request GET stats/prometheus 2>/dev/null | grep '^istio_requests_total' |
  grep -o 'source_cluster="[^"]*"\|destination_cluster="[^"]*"\|} [0-9]*' | paste - - -
```

```text saída
source_cluster="Kubernetes"	destination_cluster="Kubernetes"	} 20
```

Os rótulos `source_cluster` e `destination_cluster` já vêm em toda métrica. Este laboratório tem um cluster, instalado **sem nome**, e por isso os dois dizem `Kubernetes`. É o que acontece com quem esquece o `clusterName` na instalação: com dois clusters assim, as linhas se misturam. Com os nomes `um` e `dois`, uma chamada que atravessa sai com `source_cluster="um"` e `destination_cluster="dois"`.

## Junte em um lugar só

**Coletar perto, juntar longe**

```fluxo
O Prometheus do cluster um coleta os proxies de lá
O do cluster dois faz o mesmo
Um Prometheus central puxa dos dois, ou recebe de ambos
O painel consulta só o central, e filtra por cluster
```

O jeito mais direto é a **federação**: o central pergunta a cada um. Escreva o nome do cluster na coleta:

```yaml central.yaml
scrape_configs:
  - job_name: federado-um
    honor_labels: true              # mantém os rótulos que vieram
    metrics_path: /federate
    params:
      "match[]": ['{__name__=~"istio_.*"}']
    static_configs:
      - targets: [prometheus.um.exemplo.com.br]
        labels: { cluster: um }
  - job_name: federado-dois
    honor_labels: true
    metrics_path: /federate
    params:
      "match[]": ['{__name__=~"istio_.*"}']
    static_configs:
      - targets: [prometheus.dois.exemplo.com.br]
        labels: { cluster: dois }
```

Proteja esses endereços com HTTPS e senha: quem lê as métricas conhece o seu sistema inteiro.

| Jeito | Bom para |
| --- | --- |
| Federação | Dois ou três clusters, poucos números já somados |
| Envio remoto (`remote_write`) | Muitos clusters, guardar por meses |
| Consulta que pergunta a todos (Thanos) | Quem quer deixar o dado em cada cluster |

## As perguntas que valem um painel

Quanto do tráfego atravessa a fronteira:

```promql
sum(rate(istio_requests_total{reporter="source", source_cluster="um", destination_cluster="dois"}[5m]))
/
sum(rate(istio_requests_total{reporter="source", source_cluster="um"}[5m]))
```

Em dia normal, com [preferência por região](/conceitos/falha-de-regiao-no-istio), isso fica perto de zero. Se sobe, algo caiu de um lado, e **ninguém reclamou ainda**, porque o outro lado segurou.

Filtre sempre por `reporter`. Origem e destino contam o mesmo pedido, cada um no seu cluster, e somar os dois dá o dobro.

## Rastros e mapa

- **Rastros**: mande os dois clusters para o **mesmo** coletor. Metade do rastro em cada lugar não forma uma história;
- **Kiali**: uma instalação enxerga vários clusters com um segredo remoto para cada um e um Prometheus que já junte os dois;
- **logs**: acrescente o nome do cluster como campo na coleta.

```ramos
O alerta é por cluster ou no total?
Erro alto em um serviço -> Por cluster: o total esconde o lado ruim
Tráfego atravessando -> Por par de clusters
Meta combinada com o cliente -> No total: ele não sabe de qual lado foi atendido
O Prometheus de um lado calou -> Por cluster: silêncio não é saúde
```

> [!nao] O central também cai
>
> Se os alertas moram só no Prometheus central e a ligação com ele rompe, tudo fica quieto. Deixe os alertas graves **em cada cluster**, e um a mais que avisa quando um deles para de responder.

> [!atencao] Dois diários, um caderno
>
> Colete perto, junte longe, e nunca perca o rótulo do cluster. O primeiro número a vigiar é o do tráfego que atravessa.
