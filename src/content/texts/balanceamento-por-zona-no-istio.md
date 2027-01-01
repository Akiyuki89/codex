> [!definicao]
>
> O **balanceamento ciente de zona** (*zone aware*) tenta ficar na própria zona, **até onde ela aguenta**. Ele compara quantas cópias há em cada zona e só manda para fora o que sobraria.

> [!analogia] Restaurantes da mesma rua
>
> O grupo quer almoçar perto. O restaurante da rua tem vinte lugares e chegaram trinta pessoas. **Vinte** entram, e **dez** vão ao da rua de trás. A regra "todos no mais perto" deixaria dez em pé na calçada.

```animacao
restaurantes-da-rua-istio
```

## Os dois jeitos

| | Preferir a região | Ciente de zona |
| --- | --- | --- |
| Campo | `localityLbSetting` | `zoneAwareLbSetting` |
| Zona saudável recebe | Tudo | O que ela aguenta |
| Zona com poucas cópias | Pode afogar | Transborda |
| Mínimo de cópias | Não há | 6 na região, por padrão |
| Modo ambient | Sim, no waypoint | Não funciona |

Na mesma regra, usa-se **um** ou **outro**.

## O que é preciso

**Para o cálculo acontecer**

```fluxo
O proxy de quem chama precisa conhecer as próprias irmãs
O destino precisa estar em mais de uma zona
Na região, ao menos seis cópias
Na zona, ao menos uma saudável
```

Se falta qualquer um, volta-se ao balanceamento comum, sem erro e sem aviso.

O primeiro item é um ajuste no proxy de quem chama:

```yaml site-se-conhece.yaml
spec:
  template:
    metadata:
      annotations:
        proxy.istio.io/config: |
          proxyMetadata: { ISTIO_META_ENABLE_SELF_DISCOVERY: "true" }
```

E a regra do destino:

```yaml frete-zona.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  trafficPolicy:
    loadBalancer:
      simple: ROUND_ROBIN
      zoneAwareLbSetting: { enabled: true }
```

## Medido

Quatro cópias do frete na zona `a`, duas na `b`, e o **site** com uma cópia em cada zona. Cada site recebe metade do movimento:

```bash
for z in a b; do
  echo "site na zona $z"
  kubectl exec deploy/site-$z -- sh -c 'for i in $(seq 300); do curl -s frete; done' | sort | uniq -c
done
```

```text saída
site na zona a
    199 zona a
    101 zona b
site na zona b
    200 zona a
    100 zona b
```

O site da zona `a`, que tem cópias de sobra, fica todo em casa. O da `b` tem só um terço das cópias para metade do movimento: fica com o que cabe e manda o resto para a `a`.

```ramos
Qual usar?
Cópias bem espalhadas entre as zonas -> Preferir a região já resolve
Zonas desiguais, muito tráfego -> Ciente de zona
Menos de seis cópias -> Preferir a região
Modo ambient -> trafficDistribution no Service
```

## Vale a pena?

Entre zonas da mesma região, as nuvens costumam cobrar por gigabyte **nos dois sentidos**. Com cópias em três zonas e sem preferência, dois terços das chamadas atravessam. Some os bytes na métrica `istio_response_bytes_sum` antes de decidir: em muitos sistemas, a conta é pequena.

> [!nao] Ligar e não conferir
>
> Falta uma condição, e o proxy volta ao comum, calado. Meça como aqui, ou veja as estatísticas `lb_zone_routing_*` do Envoy.

> [!atencao] Encha a sua rua primeiro
>
> `zoneAwareLbSetting`, o ajuste no proxy de quem chama e seis cópias. Só o excesso atravessa. Com zonas iguais, o jeito mais simples basta.
