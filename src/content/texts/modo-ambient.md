> [!definicao]
>
> No modo **ambient**, o proxy sai de dentro do pod. Um proxy pequeno por máquina, o **ztunnel**, cuida da cifra e da identidade. Quando um serviço precisa de regras de HTTP, ganha um **waypoint**, que é um Envoy à parte.

> [!analogia] O prédio com vigia
>
> Em vez de um segurança em cada apartamento, um **vigia por andar** confere quem entra e tranca os corredores. O apartamento que recebe muita visita contrata também uma **recepcionista**. Ninguém precisou reformar o próprio apartamento.

```animacao
vigia-do-andar-istio
```

## Ligue e olhe os pods

A lojinha está no ar, fora do mesh. Antes:

```bash
kubectl get pods
```

```text saída
NAME                        READY   STATUS    RESTARTS   AGE
frete-v1-58f9b5b999-h95d2   1/1     Running   0          27s
frete-v2-6fdfc68c8f-lx85q   1/1     Running   0          27s
pedidos-764566cbc-4brth     1/1     Running   0          27s
site-79977674f5-rhhxj       1/1     Running   0          27s
```

Ligue o modo ambient com uma etiqueta e olhe de novo:

```bash
kubectl label namespace default istio.io/dataplane-mode=ambient
```

```bash
kubectl get pods
istioctl ztunnel-config workloads | grep -E 'NAMESPACE|default'
```

```text saída
NAME                        READY   STATUS    RESTARTS   AGE
frete-v1-58f9b5b999-h95d2   1/1     Running   0          32s
frete-v2-6fdfc68c8f-lx85q   1/1     Running   0          32s
pedidos-764566cbc-4brth     1/1     Running   0          32s
site-79977674f5-rhhxj       1/1     Running   0          32s
NAMESPACE          POD NAME                                          ADDRESS       NODE                      WAYPOINT PROTOCOL
default            frete-v1-58f9b5b999-h95d2                         10.244.0.101  codex-istio-control-plane None     HBONE
default            frete-v2-6fdfc68c8f-lx85q                         10.244.0.102  codex-istio-control-plane None     HBONE
default            kubernetes                                        192.168.240.2                           None     TCP
default            pedidos-764566cbc-4brth                           10.244.0.103  codex-istio-control-plane None     HBONE
default            site-79977674f5-rhhxj                             10.244.0.100  codex-istio-control-plane None     HBONE
```

Os pods são **os mesmos**: mesmos nomes, **1/1**, nenhum reinício. A coluna **PROTOCOL** com `HBONE` diz que a conversa com eles agora vai cifrada.

## As duas camadas

| | ztunnel | Waypoint |
| --- | --- | --- |
| Quantos | Um por máquina | Um por namespace ou serviço, se você pedir |
| Lê HTTP? | Não | Sim |
| Faz | mTLS, identidade, permissão por serviço, bytes | Rotas, prazos, nova tentativa, permissão por caminho |
| Feito em | Rust | Envoy |
| Vem ligado? | Sim | Não |

**O caminho de uma chamada com as duas camadas**

```fluxo
O site chama o frete
O ztunnel da máquina do site pega e cifra
O waypoint do frete lê o HTTP e aplica as regras
O ztunnel da máquina do frete abre e entrega
```

Sem waypoint, o terceiro passo não existe.

## A conta

Com 300 pods em 10 máquinas:

- **Sidecar**: 300 proxies.
- **Ambient, só com cifra**: 10 proxies.
- **Ambient, com camada 7 em 4 namespaces**: 10 pequenos e, por exemplo, 8 waypoints.

O módulo de desempenho mede [CPU e memória](/conceitos/cpu-e-memoria-do-ambient) dos dois jeitos.

## O que ainda muda

O núcleo do ambient é **estável** desde a versão 1.24. Em dezembro de 2026, algumas partes em volta ainda não são:

- Usar **VirtualService** com waypoint é alfa. Use HTTPRoute.
- Ligar vários clusters com redes diferentes está em beta.

```ramos
Preciso de um waypoint?
Só quero cifrar e saber quem chama -> Não
Quero permitir por serviço de origem -> Não
Quero regra por método, caminho ou cabeçalho -> Sim
Quero dividir por porcentagem ou tentar de novo -> Sim
```

> [!nao] Achar que ambient é "sem proxy"
>
> Há proxy, e ele fica fora do pod. Se o ztunnel de uma máquina para, os pods **dela** perdem a rede do mesh até ele voltar. É uma peça importante, e se cuida dela como tal.

> [!atencao] Vigia no andar, recepcionista só onde precisa
>
> O ztunnel cifra tudo sem tocar nos pods, e o waypoint entra onde há regra de HTTP. Ligar é uma etiqueta, sem reiniciar nada.
