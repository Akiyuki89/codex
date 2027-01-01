> [!definicao]
>
> **Zero Trust** quer dizer que nenhum pedido ganha confiança pelo **lugar** de onde veio. Estar dentro do cluster não prova nada. Cada chamada prova quem é, e só faz o que foi liberado para ela.

> [!analogia] O castelo e o hospital
>
> O **castelo** tem um muro alto: quem passou da ponte anda por onde quiser. No **hospital** ninguém confia no jaleco. A farmácia pede crachá, o centro cirúrgico pede outro, e cada remédio retirado fica anotado. Um impostor que entre pela porta da frente não chega longe.

```animacao
castelo-e-hospital-istio
```

## As quatro perguntas, e quem responde

| Pergunta | Peça do Istio |
| --- | --- |
| Que **serviço** está chamando? | [PeerAuthentication](/conceitos/peerauthentication) em STRICT |
| Que **pessoa** está por trás? | [RequestAuthentication](/conceitos/requestauthentication) |
| Ela pode fazer **isto**? | [AuthorizationPolicy](/conceitos/authorizationpolicy) |
| O que ficou **registrado**? | [Log de acesso](/conceitos/logs-de-acesso-do-envoy) e métricas |

## Um invasor de mentira

Imagine que alguém conseguiu rodar um programa **dentro** do cluster. Não importa como. O que ele alcança? Montamos a loja em três estágios e fizemos as mesmas perguntas em cada um, com um pod chamado `intruso`.

```text estágio 0: Istio recém-instalado
pod sem proxy, lendo pedidos:      200
pod com proxy, outra conta, lendo: 200
o site, apagando:                  200
o site, lendo:                     200
```

Tudo aberto. A conversa entre os pods com proxy já é cifrada, e mesmo assim ninguém foi barrado.

```yaml estagio1.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default }
spec:
  mtls: { mode: STRICT }
```

```text estágio 1: só com documento
pod sem proxy, lendo pedidos:      cortado
pod com proxy, outra conta, lendo: 200
o site, apagando:                  200
o site, lendo:                     200
```

```yaml estagio2.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: nega-tudo }
spec: {}
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos }
spec:
  selector: { matchLabels: { app: pedidos } }
  rules:
    - from: [{ source: { serviceAccounts: ["site"] } }]
      to: [{ operation: { methods: ["GET"] } }]
```

```text estágio 2: cada um com a sua permissão
pod sem proxy, lendo pedidos:      cortado
pod com proxy, outra conta, lendo: 403
o site, apagando:                  200
o site, lendo:                     200
```

Sobrou **uma** linha com 200, a única que a loja precisa. O invasor continua dentro do cluster, e não fala com ninguém. E se ele tomar o próprio `site`? Aí ele lê pedidos, e não apaga: o estrago ficou do tamanho da permissão.

## O que o Istio não cobre

```ramos
O problema é este?
Falha no código do pedidos -> atualização e teste; o mesh entrega o pedido "bom" com o veneno dentro
Imagem adulterada -> assinatura e admissão
O pod que fala por fora do proxy -> NetworkPolicy, uma camada abaixo
A senha da administradora no papel -> segundo fator e treino
Quem edita as regras do mesh -> revisão e RBAC do Kubernetes
```

O penúltimo ponto da documentação merece destaque: entre um programa e o **próprio** sidecar não há muro. O que o Istio garante é a entrada do **vizinho**. Por isso a saída para a internet pede [gateway de saída](/conceitos/egress-gateway) com NetworkPolicy.

**Uma ordem que funciona**

```fluxo
Uma conta de serviço por programa
STRICT, namespace por namespace
Negar tudo e liberar pela tabela de quem fala com quem
Identidade da pessoa, nos caminhos sensíveis
Saída controlada
Revisar as liberações a cada três meses
```

> [!nao] Comprar "Zero Trust" como produto
>
> Nenhuma instalação entrega isso pronta. O Istio dá as peças, e a parte difícil é a tabela de quem precisa falar com quem, que só a sua equipe sabe escrever.

> [!atencao] O lugar não prova nada
>
> Serviço, pessoa, permissão e registro, em toda chamada. O Istio responde às quatro entre os serviços; código, imagem e gente ficam com você.
