> [!definicao]
>
> Publicar com **domínio** é ligar três pontos: o **DNS** aponta o nome para um IP, o **gateway** escuta nesse IP, e a **rota** reconhece o nome e escolhe o serviço.

> [!analogia] "Vamos no Zé"
>
> Todo mundo do bairro sabe onde é o bar do Zé. Ninguém sabe a **rua e o número**. Quem é de fora precisa que alguém traduza. O DNS é o vizinho que traduz. E, chegando à galeria, ainda é preciso dizer "vim ao Zé", porque há **dez bares** na mesma porta.

```animacao
vamos-no-ze-istio
```

## As três ligações

**Do nome ao pod**

```fluxo
O navegador pergunta ao DNS quem é loja.exemplo.com.br
O DNS responde um IP, o do gateway
O navegador bate nesse IP e diz o nome no cabeçalho Host
O gateway acha a rota com esse nome
A rota escolhe o serviço
```

## 1. O endereço IP

Sem a anotação de `ClusterIP`, o gateway pede um **LoadBalancer**, e a nuvem entrega um IP público:

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: loja }
spec:
  gatewayClassName: istio
  listeners:
    - { name: http, port: 80, protocol: HTTP, hostname: "*.exemplo.com.br" }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja }
spec:
  parentRefs: [{ name: loja }]
  hostnames: [loja.exemplo.com.br]
  rules:
    - backendRefs: [{ name: frete, port: 80 }]
```

No seu computador não há nuvem, e o endereço fica à espera:

```bash
kubectl get service loja-istio
kubectl get gateway loja
```

```text saída
NAME         TYPE           CLUSTER-IP    EXTERNAL-IP   PORT(S)                        AGE
loja-istio   LoadBalancer   10.96.1.176   <pending>     15021:30662/TCP,80:32202/TCP   10s
NAME   CLASS   ADDRESS   PROGRAMMED   AGE
loja   istio             False        10s
```

`<pending>` e `PROGRAMMED False` não são defeito do Istio: ninguém entregou um IP. O proxy já está de pé, e serve pelo túnel. Em servidores próprios, quem faz o papel da nuvem é o **MetalLB**. No kind, existe o `cloud-provider-kind`.

## 2. O DNS

Com o IP em mãos, crie o registro no painel do seu domínio:

| Se a nuvem deu | Tipo de registro | Valor |
| --- | --- | --- |
| Um IP | `A` | `203.0.113.10` |
| Um nome, como na AWS | `CNAME` | O nome do balanceador |
| IP, e vários subdomínios | `A` em `*.exemplo.com.br` | O mesmo IP |

Fazer na mão serve para um nome. Para muitos, o **ExternalDNS**, um programa que roda no cluster, lê as HTTPRoutes e cria os registros.

## 3. Teste antes de mexer no DNS

O `--resolve` faz o curl fingir que o DNS já respondeu:

```bash
kubectl port-forward service/loja-istio 8080:80 &
```

```bash
curl -s --resolve loja.exemplo.com.br:8080:127.0.0.1 http://loja.exemplo.com.br:8080/
curl -s -o /dev/null -w "sem o nome: %{http_code}\n" http://localhost:8080/
curl -s -o /dev/null -w "outro nome: %{http_code}\n" -H "Host: blog.exemplo.com.br" http://localhost:8080/
```

```text saída
frete v1
sem o nome: 404
outro nome: 404
```

O gateway atende pelo **nome**, e não pelo IP. Quem bate sem dizer quem procura recebe 404.

## Onde parou?

```ramos
O site não abre
O nome não resolve (nslookup) -> DNS: registro errado ou ainda se espalhando
Resolve, e a conexão não abre -> IP, firewall ou balanceador da nuvem
Responde 404 -> O nome não está na rota
Responde 503 -> A rota achou o serviço, e o serviço não tem pods prontos
```

> [!nao] Esquecer o tempo do DNS
>
> Cada resposta do DNS fica guardada pelo **TTL**. Se era de um dia, a mudança leva um dia para todos verem. Baixe o TTL para cinco minutos **na véspera** da troca.

> [!atencao] Nome, porta e rota
>
> O DNS leva até o gateway, o cabeçalho Host diz quem se procura, e a rota escolhe o serviço. Teste com `--resolve` antes de contar para o mundo.
