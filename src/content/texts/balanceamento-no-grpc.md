> [!definicao]
>
> Um balanceador comum distribui **conexões**. O gRPC abre **uma** e manda tudo por ela. Resultado: um servidor lotado e os outros parados.

> [!analogia] Um táxi para a família toda
>
> O ponto distribui as pessoas pelos carros. Mas o gRPC chega com a família inteira **no mesmo carro**. Por mais táxis que haja, só um trabalha.

## O problema

```animacao
tudo-no-mesmo-servidor
```

No teste, 10 chamadas para dois servidores:

```text
pick_first  (padrão):  A = 10   B = 0
round_robin:           A = 5    B = 5
```

## As soluções

| Solução | Como | Quando |
| --- | --- | --- |
| **No cliente** | `round_robin`, com a lista de endereços | Poucos serviços |
| **Proxy de camada 7** | Envoy, nginx, ALB com gRPC | Muitas linguagens |
| **Service mesh** | Linkerd, Istio | Já existe um |

## No Kubernetes

O `Service` comum entrega **um** IP. O tipo *headless* devolve o IP de **todos** os pods:

```yaml
apiVersion: v1
kind: Service
metadata: { name: pedidos }
spec:
  clusterIP: None # headless
  selector: { app: pedidos }
  ports: [{ port: 50051 }]
```

```ts
const cliente = new PedidoService("dns:///pedidos.loja.svc.cluster.local:50051", credenciais, {
  "grpc.service_config": JSON.stringify({ loadBalancingConfig: [{ round_robin: {} }] }),
});
```

> [!atencao] Pods novos ficam de fora
>
> O cliente só consulta o DNS de novo quando perde uma conexão. Com `max_connection_age` no servidor, as conexões se renovam, e os pods novos entram na lista.

## Keepalive

Proxies cortam conexões paradas, às vezes **sem avisar**. O ping evita isso:

```ts
const opcoes = {
  "grpc.keepalive_time_ms": 60_000,
  "grpc.keepalive_timeout_ms": 10_000,
};
```

> [!nao] Ping a cada 5 segundos
>
> Servidores em Go, Java e C++ entendem como abuso e fecham a conexão, com `ENHANCE_YOUR_CALM`. O do Node não reclama. Combine o intervalo com quem cuida do servidor.
