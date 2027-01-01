> [!definicao]
>
> O **istiod** guarda o mapa do cluster na memória e recalcula tudo quando algo muda. Dimensionar é dar memória para o mapa, CPU para os dias de muitas mudanças e **cópias** para dividir os proxies.

> [!analogia] A cozinha do casamento
>
> Em um almoço comum, dois cozinheiros sobram. No casamento, os 200 pratos saem **ao mesmo tempo**. Não adianta olhar a média do mês. A cozinha se dimensiona pelo **pico**: aquele dia em que você atualiza tudo de uma vez.

```animacao
cozinha-do-casamento-istio
```

## O que vem de fábrica

```bash
kubectl get deployment istiod -n istio-system -o json |
  jq -c '.spec.template.spec.containers[0].resources'
kubectl get hpa -n istio-system
```

```text saída
{"requests":{"cpu":"500m","memory":"2Gi"}}
NAME     REFERENCE           TARGETS              MINPODS   MAXPODS   REPLICAS   AGE
istiod   Deployment/istiod   cpu: <unknown>/80%   1         5         1          88m
```

Ele pede meio processador e 2 GB, e vem com um autoscaler de 1 a 5 cópias. Duas observações:

- O autoscaler precisa do **metrics-server**. Sem ele, a coluna TARGETS mostra `<unknown>` e o número não muda.
- O mínimo é **1**. Em produção, suba para 2.

## Mexa pelo arquivo de instalação

```yaml istiod.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  values:
    pilot:
      autoscaleMin: 2
      autoscaleMax: 6
      resources:
        requests: { cpu: 300m, memory: 512Mi }
        limits: { memory: 2Gi } # memória com teto, CPU sem teto
```

Repare que há limite de memória e **não** de CPU. Na hora de muitas mudanças, um istiod com CPU travada atrasa todo mundo.

```bash
istioctl manifest generate -f istiod.yaml | grep -cE 'minReplicas: 2|memory: 512Mi'
```

```text saída
maxReplicas: 6
memory: 512Mi
minReplicas: 2
```

O `manifest generate` mostra o que seria aplicado, sem tocar no cluster. Bom para conferir antes.

## As medidas que avisam

```bash
kubectl port-forward -n istio-system deployment/istiod 15014 &
curl -s localhost:15014/metrics | grep -E '^pilot_(proxy_convergence_time_(sum|count)|xds\{|services )|^process_resident_memory'
```

```text saída
pilot_proxy_convergence_time_sum 0.10145162100000003
pilot_proxy_convergence_time_count 184
pilot_services 7
pilot_xds{version="1.32.2"} 7
process_resident_memory_bytes 1.5798272e+08
```

| Medida | O que diz | Atenção quando |
| --- | --- | --- |
| `pilot_proxy_convergence_time` | Segundos entre a mudança e a chegada ao proxy | O p99 passa de poucos segundos |
| `pilot_xds` | Proxies ligados a **esta** cópia | Uma cópia tem muito mais que a outra |
| `pilot_push_triggers` | Por que ele recalculou | Um motivo domina tudo |
| `process_resident_memory_bytes` | Memória | Passa de 80% do limite |

Divida `sum` por `count` e você tem o tempo médio de entrega.

## Quando pôr outra cópia

```ramos
O que está apertado?
Memória perto do limite -> Mais memória, ou menos mapa: outra cópia guarda o mesmo mapa inteiro
Entrega lenta nas mudanças -> Mais CPU ou mais cópias
Uma cópia só, em produção -> Duas, antes de qualquer outra conta
```

Cópia não divide a **memória**: cada uma conhece o cluster todo. Ela divide os **proxies** e o trabalho de enviar.

**Uma cópia nova não ajuda na hora**

```fluxo
Você sobe a segunda cópia
Os proxies antigos continuam ligados na primeira
Eles se reconectam a cada 30 minutos, mais ou menos
Aos poucos, a carga se divide
```

Tem pressa? Reinicie a cópia sobrecarregada, em um horário calmo: os proxies dela se espalham na hora.

> [!nao] Matar o istiod por falta de memória
>
> Ele cai, volta, relê o cluster inteiro de uma vez, que é quando usa **mais** memória, e cai de novo. Se você vir `OOMKilled`, suba o limite primeiro e investigue depois.

> [!atencao] Cozinha de casamento
>
> Dimensione pelo dia em que tudo muda. Memória com folga para o mapa, CPU sem teto, duas cópias no mínimo, e um alerta no tempo de entrega.
