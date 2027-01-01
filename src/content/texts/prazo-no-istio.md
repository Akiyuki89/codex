> [!definicao]
>
> **Prazo**, ou *timeout*, é o tempo máximo que uma chamada pode durar. Passou disso, o proxy desiste e responde **504** no lugar do serviço.

> [!analogia] O ovo cozido
>
> Você põe o ovo na água e liga o **relógio da cozinha**. Tocou, apaga o fogo, com o ovo no ponto ou não. Sem relógio, você se distrai, a água seca e a panela queima. O relógio não cozinha o ovo; ele salva a **panela**.

```animacao
ovo-cozido-istio
```

## Sem prazo, espera-se para sempre

O serviço `pedidos` tem um caminho que demora de propósito. `/delay/3` responde depois de três segundos:

```bash
kubectl exec deploy/site -- curl -s -o /dev/null \
  -w '%{http_code} em %{time_total}s\n' pedidos/delay/3
```

```text saída
200 em 3.008546s
```

O Istio não põe prazo por conta própria. Se `pedidos` travar, `site` trava junto, segurando memória e conexões. É assim que a falha de **um** serviço derruba os vizinhos.

## Pondo o relógio

```yaml prazo.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: pedidos
spec:
  hosts: [pedidos]
  http:
    - timeout: 1s
      route:
        - destination:
            host: pedidos
```

```bash
kubectl apply -f prazo.yaml
```

A mesma chamada, agora com a resposta inteira:

```bash
kubectl exec deploy/site -- curl -si -w '\n%{time_total}s\n' pedidos/delay/3
```

```text saída
HTTP/1.1 504 Gateway Timeout
content-length: 24
content-type: text/plain
date: Thu, 31 Dec 2026 17:57:39 GMT
server: envoy

upstream request timeout
1.001605s
```

Um segundo, e não três. O `server: envoy` conta quem respondeu: o **proxy do site**. O `pedidos` nem soube que houve um 504.

## Com a Gateway API

A mesma regra em um `HTTPRoute`, que serve também para o [modo ambient com waypoint](/conceitos/regras-de-camada-7-no-ambient):

```yaml rota.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: pedidos
spec:
  parentRefs:
    - { group: "", kind: Service, name: pedidos, port: 80 }
  rules:
    - timeouts:
        request: 1s          # a chamada inteira, com as repetições
        backendRequest: 500ms # cada tentativa
      backendRefs:
        - { name: pedidos, port: 80 }
```

```bash
kubectl exec deploy/site -- curl -s -w ' %{http_code} em %{time_total}s\n' pedidos/delay/3
```

```text saída
upstream request timeout 504 em 0.500155s
```

Vale o **menor** dos dois. Como não há repetição, a única tentativa parou em meio segundo.

## O que acontece do outro lado

```bash
kubectl logs deploy/pedidos -c pedidos --tail=1
```

```text saída
msg="499 GET /delay/3 497.1ms"
```

O **499** quer dizer "quem pediu foi embora". Este programa percebe e para. Muitos não percebem: continuam a consulta no banco até o fim, sem ninguém esperando. O prazo do Istio protege **quem chama**. Para poupar o serviço chamado, o programa precisa cancelar o trabalho.

## Que número escolher?

**Do número medido ao prazo**

```fluxo
Meça quanto o serviço demora em um dia bom
Olhe os 1% mais lentos, e não a média
Some uma folga, algo como o dobro
Confira se quem está na frente espera mais do que isso
```

O último passo é o mais esquecido. Se a página espera 2 s e o serviço de trás tem prazo de 5 s, os três segundos finais são trabalho jogado fora. O prazo **diminui** a cada degrau para dentro.

> [!nao] Prazo de um minuto "por segurança"
>
> Um prazo longo demais não protege ninguém. Com 100 chamadas por segundo e 60 s de espera, seis mil pedidos ficam presos antes do primeiro 504.

> [!atencao] O relógio salva a panela
>
> Escreva um prazo em cada rota importante, menor quanto mais fundo. E lembre: 504 significa "desisti de esperar", e não "não foi feito".
