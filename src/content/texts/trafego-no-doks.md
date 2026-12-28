> [!definicao]
>
> Para alguém de fora alcançar um contêiner, o DOKS cria um [balanceador](/conceitos/balanceadores-da-digitalocean) da DigitalOcean. Você não o cria à mão: descreve o que quer em um arquivo do Kubernetes, e o cluster **pede por você**.

> [!analogia] A portaria do shopping
>
> Cada loja poderia ter a própria entrada na rua, com porteiro e tudo. Fica caro. O shopping tem **uma portaria** e um **painel**: “sapatos, 2º piso; café, térreo”. O Gateway é essa portaria, e as rotas são o painel.

```animacao
portaria-do-shopping-digitalocean
```

## O jeito direto: um balanceador por serviço

```yaml servico.yaml
apiVersion: v1
kind: Service
metadata:
  name: api
  annotations:
    service.beta.kubernetes.io/do-loadbalancer-name: lb-api
    service.beta.kubernetes.io/do-loadbalancer-size-unit: "2"
spec:
  type: LoadBalancer
  selector:
    app: api
  ports:
    - name: http
      port: 80
      targetPort: 3000
```

Bom para **um** serviço. Com cinco, são cinco balanceadores na fatura.

## O jeito de vários: Gateway API

Em clusters com rede nativa de VPC e versão 1.33 ou mais nova, a [Gateway API](/conceitos/gateway-api) já está pronta. Criar o Gateway cria **um** balanceador:

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: entrada
spec:
  gatewayClassName: cilium
  listeners:
    - name: http
      protocol: HTTP
      port: 80
    - name: https
      protocol: HTTPS
      port: 443
      hostname: quiosque.example.com
      tls:
        mode: Terminate
        certificateRefs:
          - name: quiosque-tls
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: quiosque
spec:
  parentRefs:
    - name: entrada
      sectionName: https
  hostnames:
    - quiosque.example.com
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: api
          port: 80
    - backendRefs:
        - name: site
          port: 80
```

```bash
kubectl get gatewayclass cilium
kubectl get gateway entrada
```

O segundo comando mostra o endereço público. Aponte o [DNS](/conceitos/dns-na-digitalocean) para ele.

## O certificado

O segredo `quiosque-tls` guarda o certificado. O **cert-manager** cria e renova com o Let's Encrypt. O DOKS não cria sozinho esse certificado para os balanceadores do cluster, então a renovação precisa de alguém: o cert-manager ou você.

## E o Ingress?

O [Ingress](/conceitos/ingress-no-kubernetes) ainda funciona, com um controlador que você instala. Para começar hoje, prefira a Gateway API, que já está ali e é o caminho para onde o Kubernetes aponta.

## O IP do visitante

Desde a versão 1.33.1, o padrão é o balanceador **de rede** (`REGIONAL_NETWORK`), e ele entrega o endereço verdadeiro do visitante. Se você precisa de recursos de HTTP no próprio balanceador, como certificado e *sticky sessions*, peça o tipo `REGIONAL` na anotação `service.beta.kubernetes.io/do-loadbalancer-type`. Nesse caso, leia o cabeçalho `X-Forwarded-For` ou ligue o **PROXY protocol**, que só existe nesse tipo.

> [!sim] Um Gateway, muitos domínios
>
> O mesmo Gateway atende vários nomes e serviços. Cada time escreve a própria `HTTPRoute`, sem mexer na entrada.

> [!nao] Editar o balanceador no painel
>
> O Kubernetes confere e desfaz. Tamanho, protocolo e nome mudam nas anotações do arquivo.

> [!atencao] Nós marcados como fora do ar
>
> No painel, o balanceador pode mostrar vários nós com falha no teste. Se só alguns nós têm o contêiner, isso é **esperado**: os outros recusam de propósito. O que importa é ter ao menos um saudável.
