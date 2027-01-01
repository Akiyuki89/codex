> [!definicao]
>
> Uma **zona** é um prédio da nuvem, com energia e rede próprias. Espalhar cópias por zonas protege o serviço. O efeito colateral é que as chamadas passam a **cruzar** de um prédio para outro, e em muitas nuvens isso é cobrado por gigabyte.

> [!analogia] O café do outro prédio
>
> A empresa ocupa três prédios, com um café em cada um. Se cada funcionário **sorteia** onde tomar café, dois em cada três atravessam a rua à toa. Com a regra "o do seu prédio, se estiver aberto", a rua esvazia. E quando a máquina do prédio B quebra, eles **ainda** podem atravessar.

```animacao
cafe-do-outro-predio-istio
```

## A conta

Com `n` zonas e sorteio, a parte que cruza é `(n - 1) / n`:

```py conta.py
gb_por_mes = 50_000       # 50 TB entre os serviços
preco = 0.02              # exemplo: 0,01 na saída e 0,01 na entrada, em dólares

for zonas in (2, 3):
    cruza = (zonas - 1) / zonas
    print(f"{zonas} zonas: {cruza:.0%} cruzam, US$ {gb_por_mes * cruza * preco:,.0f} por mês")
```

```bash
python3 conta.py
```

```text saída
2 zonas: 50% cruzam, US$ 500 por mês
3 zonas: 67% cruzam, US$ 667 por mês
```

O preço é só um exemplo para a conta: veja o da sua nuvem, que muda por região, e algumas não cobram entre zonas.

## Ligue a preferência

O jeito mais curto é um campo do próprio Kubernetes, que o Istio respeita nos dois modos:

```yaml frete.yaml
apiVersion: v1
kind: Service
metadata: { name: frete }
spec:
  selector: { app: frete }
  ports: [{ name: http, port: 80, targetPort: 5678 }]
  trafficDistribution: PreferSameZone # a cópia da mesma zona, se houver
```

```bash
kubectl apply -f frete.yaml
kubectl get service frete -o jsonpath='{.spec.trafficDistribution}{"\n"}'
```

```text saída
service/frete configured
PreferSameZone
```

Para dizer **porcentagens** ou a ordem das regiões, há o `localityLbSetting` do DestinationRule, em [preferir a mesma região](/conceitos/preferir-a-mesma-regiao-no-istio). Ele exige `outlierDetection` junto, para o mesh saber quando a cópia de perto está doente.

## Antes de ligar, espalhe

```yaml trecho
# no Deployment do frete
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: ScheduleAnyway
    labelSelector: { matchLabels: { app: frete } }
```

```ramos
Como estão as cópias?
Uma ou mais em cada zona, com tráfego parecido -> Ligue
Seis cópias, e cinco na zona A -> Espalhe primeiro
Só duas cópias, em três zonas -> A zona sem cópia continua atravessando
Uma zona recebe muito mais pedidos -> A cópia de lá vai sofrer: use porcentagem
```

O risco é este: 80% dos clientes na zona A, e a preferência ligada, jogam 80% do trabalho nas cópias da zona A, com as outras paradas. A fatura da rede cai, e o tempo de resposta sobe.

## Descubra quem gasta

As métricas do Istio contam bytes por par de serviços. Junte com a zona de cada pod e ordene:

```promql
topk(10, sum by (source_workload, destination_workload) (
  rate(istio_response_bytes_sum[1h])))
```

**Onde atacar primeiro**

```fluxo
Ache os dez pares que mais trocam bytes
Veja se há respostas gigantes que poderiam ser menores ou comprimidas
Espalhe as cópias desses serviços
Ligue a preferência só neles
Compare a fatura do mês seguinte
```

O waypoint e o gateway também contam. Um waypoint só na zona A faz as zonas B e C atravessarem duas vezes: distribua as cópias dele.

> [!nao] Tirar as zonas para não pagar
>
> Pôr tudo em uma zona zera essa linha da fatura e devolve o problema que as zonas resolvem: um prédio sem luz derruba o serviço inteiro. O caminho é preferir o perto, mantendo o longe de reserva.

> [!atencao] O café do seu prédio
>
> Sorteio entre três zonas atravessa a rua duas vezes em cada três. Espalhe as cópias, prefira a mesma zona nos pares que mais conversam, e acompanhe se nenhuma zona ficou sobrecarregada.
