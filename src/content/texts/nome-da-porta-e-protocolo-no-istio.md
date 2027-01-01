> [!definicao]
>
> O proxy precisa saber **que língua** se fala em cada porta. Você diz isso no **Service**, pelo nome da porta ou pelo campo `appProtocol`. Se não disser, ele tenta descobrir ouvindo.

> [!analogia] A placa na mesa do evento
>
> Com a placa "**Espanhol**" na mesa, o intérprete já chega falando certo. Sem placa, ele **escuta um pouco** e adivinha: quase sempre acerta. Mas, se naquela mesa quem fala primeiro é o visitante mudo do outro lado, os dois ficam se olhando.

```animacao
placa-na-mesa-istio
```

## Como dizer

```yaml trecho
ports:
  - { name: http-loja, port: 80 }              # pelo nome: língua, traço, o que quiser
  - { name: banco, port: 5432, appProtocol: tcp } # pelo campo próprio, que ganha do nome
```

| Escreva | O mesh lê | Use para |
| --- | --- | --- |
| `http` | HTTP/1.1 | APIs e páginas |
| `http2`, `grpc` | HTTP/2 | gRPC |
| `https`, `tls` | Só bytes cifrados | Programa que já cifra sozinho |
| `tcp` | Só bytes | Bancos, filas |

`appProtocol: kubernetes.io/h2c` também vale para HTTP/2 sem cifra.

## A mesma porta, dois nomes

Vamos pôr dois Services na frente do **mesmo** programa: um diz `http`, o outro diz `tcp`.

```yaml dois.yaml
apiVersion: v1
kind: Service
metadata: { name: lido }
spec:
  selector: { app: pedidos }
  ports: [{ name: http, port: 8001, targetPort: 8080 }]
---
apiVersion: v1
kind: Service
metadata: { name: carregado }
spec:
  selector: { app: pedidos }
  ports: [{ name: tcp, port: 8002, targetPort: 8080 }]
```

```bash
kubectl apply -f dois.yaml
kubectl exec deploy/site -- curl -sI lido:8001/get      | grep -iE '^(server|x-envoy)'
echo ---
kubectl exec deploy/site -- curl -sI carregado:8002/get | grep -iE '^(server|x-envoy)'
```

```text saída
x-envoy-upstream-service-time: 4
server: envoy
---
x-envoy-upstream-service-time: 0
server: istio-envoy
x-envoy-decorator-operation: pedidos.default.svc.cluster.local:80/*
```

Os dois respondem, e a assinatura muda. No primeiro, `server: envoy` é do proxy do **site**, que leu a resposta. No segundo, ele só carregou: quem assina, com `istio-envoy`, é o proxy de `pedidos`, do outro lado. O que o proxy do site sabe contar também muda:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET stats/prometheus |
  grep -E '^istio_(requests|tcp_connections_opened)_total' | grep -E 'lido|carregado' |
  grep -oE '^istio_[a-z_]+|destination_service_name="[a-z]+"' | paste - -
```

```text saída
istio_requests_total	destination_service_name="lido"
istio_tcp_connections_opened_total	destination_service_name="carregado"
```

Um conta **pedidos**, com código de resposta. O outro conta **ligações**.

## Quando a adivinhação falha

Em alguns protocolos, quem fala primeiro é o **servidor**: MySQL, SMTP e outros. O proxy fica esperando o cliente dizer algo para adivinhar, o cliente espera o servidor, e a ligação demora ou cai. O nome `tcp` resolve.

```ramos
Que nome dar?
API REST ou site -> http
gRPC -> grpc
Postgres, MySQL, Redis, Kafka -> tcp
Já é HTTPS dentro do programa -> https, sabendo que só haverá camada 4
```

> [!nao] Uma VirtualService que "não faz nada"
>
> Antes de reescrever a regra, olhe a porta do Service. Se o nome é `tcp`, `principal` ou qualquer coisa que o Istio não reconheça, a regra de HTTP pode nunca ser consultada. `istioctl analyze` acusa com o código **IST0118**.

> [!atencao] Ponha a placa na mesa
>
> O começo do nome da porta diz a língua. `http` abre todos os recursos, `tcp` só carrega. Nunca deixe porta de banco sem nome.
