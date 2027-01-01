> [!definicao]
>
> Um **egress gateway** é um Envoy por onde passa o tráfego que sai do mesh. Em vez de cada pod falar com a internet, todos falam com ele, e ele fala com fora.

> [!analogia] A cancela do estacionamento
>
> Na saída do shopping, há **uma** cancela. Todo carro passa por ela, a placa é lida e o tíquete é conferido. Se cada vaga tivesse saída própria para a rua, ninguém saberia quem foi embora com o quê. A fila é o preço. A **placa anotada** é o que se compra.

```animacao
cancela-do-estacionamento-istio
```

## Quando vale

```ramos
Por que você quer um?
O parceiro libera por IP e pede um endereço fixo -> Sim
A auditoria quer uma lista de tudo o que sai -> Sim
Só algumas máquinas têm acesso à internet -> Sim
Quero só saber com quem falamos -> Não: um ServiceEntry basta
```

Ele acrescenta um passo a cada chamada e uma peça que precisa ter mais de uma cópia.

## Quatro peças

```yaml saida.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry # 1. a ficha do destino
metadata: { name: parceiro }
spec:
  hosts: [api.parceiro.exemplo.com.br]
  resolution: DNS # precisa ser DNS: com NONE, o portão mandaria para si mesmo
  ports: [{ number: 80, name: http, protocol: HTTP }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway # 2. a cancela
metadata:
  name: saida
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  listeners:
    - name: parceiro
      port: 80
      protocol: HTTPS
      hostname: api.parceiro.exemplo.com.br
      tls: # só aceita quem mostra o documento do mesh
        mode: Terminate
        options: { gateway.istio.io/tls-terminate-mode: ISTIO_MUTUAL }
---
apiVersion: networking.istio.io/v1
kind: DestinationRule # como os pods falam com a cancela
metadata: { name: ate-a-saida }
spec:
  host: saida-istio.default.svc.cluster.local
  trafficPolicy: { tls: { mode: ISTIO_MUTUAL, sni: api.parceiro.exemplo.com.br } }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute # 3. dos pods até a cancela
metadata: { name: ate-a-saida }
spec:
  parentRefs: [{ group: networking.istio.io, kind: ServiceEntry, name: parceiro }]
  rules: [{ backendRefs: [{ name: saida-istio, port: 80 }] }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute # 4. da cancela para fora
metadata: { name: para-fora }
spec:
  parentRefs: [{ name: saida }]
  hostnames: [api.parceiro.exemplo.com.br]
  rules:
    - backendRefs:
        - { group: networking.istio.io, kind: Hostname, name: api.parceiro.exemplo.com.br, port: 80 }
```

Aplique e chame do mesmo jeito de sempre. O programa não sabe que existe um portão:

```bash
kubectl apply -f saida.yaml
kubectl exec deploy/site -- curl -s http://api.parceiro.exemplo.com.br/precos
kubectl logs deploy/saida-istio --tail=1
```

```text saída
{"recebi":"GET /precos","host":"api.parceiro.exemplo.com.br","chegou":"http, aberto"}
"GET /precos HTTP/1.1" 200 - via_upstream - "-" 0 86 5 4 "10.244.0.12" "curl/8.16.0" "f7d46ecf-2728-413c-8ea3-ec375a3cbd04" "api.parceiro.exemplo.com.br" "192.168.240.3:80" outbound|80||api.parceiro.exemplo.com.br 10.244.0.16:36384 10.244.0.16:80 10.244.0.12:45300 api.parceiro.exemplo.com.br default.para-fora.0
```

A linha é do **portão**: o pedido passou por ele. É ali que se liga a auditoria.

## A placa anotada

Como o pod mostra o documento do mesh à cancela, ela pode decidir **quem** sai. Só o `site` fala com o parceiro:

```yaml quem-sai.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: quem-sai }
spec:
  targetRefs: [{ group: gateway.networking.k8s.io, kind: Gateway, name: saida }]
  action: ALLOW
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }]
      to: [{ operation: { hosts: [api.parceiro.exemplo.com.br] } }]
```

Para o teste, há um segundo pod com curl, o `curioso`, com outra identidade:

```bash
kubectl apply -f quem-sai.yaml
for quem in site curioso; do
  kubectl exec deploy/$quem -- curl -s -o /dev/null -w "$quem  %{http_code}\n" http://api.parceiro.exemplo.com.br/
done
```

```text saída
site  200
curioso  403
```

## Obrigue a passar por ela

O Istio leva o tráfego até a cancela, e não **impede** outro caminho. Quem fecha os outros é a rede:

```yaml trecho
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: so-pela-cancela }
spec:
  podSelector: { matchExpressions: [{ key: gateway.networking.k8s.io/gateway-name, operator: NotIn, values: [saida] }] }
  policyTypes: [Egress]
  egress: [{ to: [{ namespaceSelector: {} }] }] # dentro do cluster, sim; internet, não
```

O endereço fixo também vem de fora do Istio: ponha a cancela em máquinas com IP de saída conhecido, ou atrás do NAT da nuvem.

> [!nao] Uma cancela só, e uma cópia só
>
> Tudo o que sai depende dela. Se cai, o pagamento para junto com o e-mail. Duas cópias no mínimo, em máquinas diferentes, e um alerta para ela.

> [!atencao] Placa anotada, fila de um passo
>
> O egress gateway dá endereço conhecido, registro e controle por identidade na saída. Use quando alguém **pede** isso, e feche os outros caminhos com a rede.
