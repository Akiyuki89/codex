> [!definicao]
>
> Um **rastro** é a história de **um pedido**: por onde passou, em que ordem, quanto ficou em cada lugar. Ele é feito de **trechos** (*spans*). No Istio, os proxies criam os trechos sozinhos.

> [!analogia] O rastreio da encomenda
>
> "Saiu de Recife, 8h. Chegou ao centro de Salvador, 19h. **Parada na triagem, dois dias.** Saiu para entrega." O número médio de atrasos dos Correios não diria onde está o **seu** pacote. O rastreio diz, e mostra que o caminhão andou bem: a demora foi na triagem.

```animacao
rastreio-da-encomenda-istio
```

## Três perguntas, três ferramentas

```ramos
O que você quer saber?
Quantos pedidos falharam na última hora? -> métrica
O que aconteceu com o pedido das 10h42? -> log
Em qual dos seis serviços ele demorou? -> rastro
```

## Um pedido que passa por quatro

Para este módulo, a loja ganhou um serviço: a `caixa`. Quando o `site` a chama, ela consulta o `frete` e depois o `pedidos`, que leva dois décimos de segundo para responder.

**O caminho**

```fluxo
O site chama a caixa
A caixa chama o frete
A caixa chama o pedidos, que é lento
A caixa responde ao site
```

Um pedido, com os rastros ligados. Os proxies mandaram os trechos a um **coletor**, e um programa pequeno desenhou a árvore:

```bash
kubectl exec deploy/site -- curl -s caixa
kubectl logs -n observabilidade deploy/coletor | node arvore.mjs
```

```text o pedido, por dentro
rastro 1 (6d24a9db...), 6 trechos
  site chama caixa                257 ms  200
    caixa atende                  254 ms  200
      caixa chama frete           6 ms  200
        frete atende              2 ms  200
      caixa chama pedidos         207 ms  200
        pedidos atende            203 ms  200
```

A coleta e o programa estão em [OpenTelemetry com Istio](/conceitos/opentelemetry-com-istio).

## Como ler

- **Recuo** quer dizer "aconteceu dentro de".
- Cada chamada aparece duas vezes: `chama`, medida pelo proxy de quem pediu, e `atende`, medida pelo de quem respondeu.
- A diferença entre as duas é **rede e proxy**.
- O tempo da `caixa` é quase todo do `pedidos`. Melhorar o `frete` não ajudaria ninguém.

Para achar o culpado, desça sempre pelo galho **mais demorado**, até ele não ter filhos.

## O que o mesh vê e o que não vê

| Vê | Não vê |
| --- | --- |
| Cada chamada entre serviços | O que o programa fez por dentro |
| Código de resposta e tamanho | A consulta que ele mandou ao banco |
| A repetição e o tempo do proxy | A função que travou |

Se um trecho demora e não tem filhos, o tempo está **dentro do programa**. Para abrir essa caixa, o programa cria trechos também, com a [instrumentação do OpenTelemetry](/conceitos/instrumentacao-com-opentelemetry). Os dois tipos se encaixam na mesma árvore.

No modo ambient, o ztunnel não cria trechos HTTP: quem os cria é o [waypoint](/conceitos/waypoint).

## Quando compensa

```ramos
Como é o seu sistema?
Dois ou três serviços em linha -> o log de acesso resolve
Um pedido passa por cinco ou mais -> rastro paga a conta no primeiro incidente
"Está lento e ninguém sabe onde" -> é o caso de livro
```

> [!nao] Ligar e esperar árvores completas
>
> Sem a ajuda do programa, cada chamada vira um rastro **separado**, de dois trechos. Parece defeito do Istio, e é falta de [repassar os cabeçalhos](/conceitos/repassar-os-cabecalhos-de-rastro).

> [!atencao] Um pedido, uma árvore
>
> O proxy cria os trechos, o coletor junta, e você desce pelo galho mais demorado. Métrica diz que há um problema; rastro diz onde.
