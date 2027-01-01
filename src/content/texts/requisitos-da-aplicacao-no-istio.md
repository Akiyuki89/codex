> [!definicao]
>
> O Istio não pede mudança no código, mas espera algumas coisas da **forma** como o programa é publicado. São sete itens, quase todos no YAML.

> [!analogia] A casa que vai receber a internet
>
> O técnico não reforma nada. Ele pergunta: tem **tomada** perto? O **número** da casa está visível? O **cachorro** está preso? Com tudo certo, instala em dez minutos. Com algo faltando, volta outro dia.

```animacao
tecnico-da-internet-istio
```

## A lista

| # | Confira | Por quê |
| --- | --- | --- |
| 1 | O pod pertence a um **Service** | Sem ele, o mesh não sabe o nome |
| 2 | A porta tem **nome** com a língua: `http`, `grpc`, `tcp` | Define se dá para ler o HTTP |
| 3 | Etiquetas **app** e **version** | Rotas por versão e medidas dependem delas |
| 4 | Uma **ServiceAccount** própria | É a identidade |
| 5 | Não usa portas **15000 a 15090** | São do proxy |
| 6 | Não roda com o usuário **1337** | É o do proxy |
| 7 | Escuta em `0.0.0.0` ou no endereço do pod | Veja abaixo |

## Um pod em que tudo está errado

```yaml torto.yaml
apiVersion: v1
kind: Service
metadata: { name: torto }
spec:
  selector: { run: torto }
  ports: [{ name: principal, port: 80, targetPort: 8080 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: torto }
spec:
  selector: { matchLabels: { run: torto } }
  template:
    metadata: { labels: { run: torto } }
    spec:
      containers:
        - name: torto
          image: mccutchen/go-httpbin:v2.15.0
          securityContext: { runAsUser: 1337 }
```

O próprio Istio aponta uma parte:

```bash
kubectl apply -f torto.yaml
istioctl analyze
```

```text saída
Warning [IST0144] (Deployment default/torto) User ID (UID) 1337 is reserved for the sidecar proxy.
Warning [IST0144] (Pod default/torto-5879b9f8f-dksz7) User ID (UID) 1337 is reserved for the sidecar proxy.
Info [IST0118] (Service default/torto) Port name principal (port: 80, targetPort: 8080) doesn't follow the 
naming convention of Istio port.
```

E esta conferência pega o resto:

```bash
kubectl get deployment torto -o json | jq -r '.spec.template |
  "conta: \(.spec.serviceAccountName // "default (sem identidade própria)")",
  "app: \(.metadata.labels.app // "falta")",
  "version: \(.metadata.labels.version // "falta")",
  "usuário: \(.spec.containers[0].securityContext.runAsUser // "o da imagem")"'
```

```text saída
conta: default (sem identidade própria)
app: falta
version: falta
usuário: 1337
```

## O item 7, com calma

Um programa que escuta só em `127.0.0.1` atende apenas quem está **dentro** do pod. O proxy entrega o tráfego no endereço do pod, e não ali. O resultado é um **503**, embora `kubectl exec` diga que tudo funciona. Muitos servidores de desenvolvimento nascem assim. Em Node.js, por exemplo:

```js trecho
servidor.listen(8080, "127.0.0.1"); // só dentro do pod
servidor.listen(8080, "0.0.0.0");   // também de fora: é este
```

## E o encerramento?

O programa precisa terminar bem quando recebe o sinal de parada: deixar de aceitar pedidos novos e acabar os que tem. Sem isso, cada atualização derruba alguns pedidos, com ou sem mesh.

```ramos
O programa fala o quê?
HTTP ou gRPC -> Entra no mesh com tudo
Banco ou outro protocolo por TCP -> Entra, só com camada 4
UDP -> Passa por fora: o mesh não o vê
O servidor fala primeiro (MySQL, SMTP) -> Dê o nome tcp à porta, sem deixar o Istio adivinhar
```

> [!nao] Dois Services na mesma porta com línguas diferentes
>
> Se um Service diz que a 8080 é `http` e outro diz que é `tcp`, para o mesmo pod, o proxy não tem como obedecer aos dois. O resultado muda conforme a ordem. Use portas diferentes.

> [!atencao] Sete itens no YAML
>
> Service, nome da porta, etiquetas, conta própria, portas livres, usuário diferente de 1337 e escuta fora do 127.0.0.1. Confira antes de ligar o mesh, e a entrada é tranquila.
