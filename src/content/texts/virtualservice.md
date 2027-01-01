> [!definicao]
>
> O **VirtualService** diz **aonde vai** cada pedido feito a um endereço. Ele tem três partes: o endereço (`hosts`), as condições (`match`) e o destino (`route`).

> [!analogia] O guia na bifurcação
>
> Na entrada do parque, um guia pergunta e aponta: "Com criança? **Por ali.** Com bicicleta? **Por lá.** Os outros, **em frente**". As pessoas compraram ingresso para o mesmo parque. O guia só escolhe o caminho.

```animacao
guia-na-bifurcacao-istio
```

## O menor que existe

```yaml frete-rota.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete] # o nome que os programas chamam
  http:
    - name: ensaio # 1ª regra: quem traz este cabeçalho
      match: [{ headers: { x-ensaio: { exact: "sim" } } }]
      directResponse: { status: 200, body: { string: "resposta de ensaio\n" } }
    - name: resto # 2ª regra: sem condição, pega o que sobrou
      route: [{ destination: { host: frete } }]
```

```bash
kubectl apply -f frete-rota.yaml
kubectl exec deploy/site -- curl -s frete
kubectl exec deploy/site -- curl -s -H 'x-ensaio: sim' frete
```

```text saída
frete v2
resposta de ensaio
```

O programa chamou `frete` nas duas vezes. O proxy do **site** olhou o cabeçalho e decidiu.

## A ordem importa

**Como o proxy lê a lista**

```fluxo
Chega um pedido para frete
Serve na 1ª regra? Usa e para
Serve na 2ª? Usa e para
Nenhuma serve? Responde 404
```

Regras mais **específicas** vêm primeiro. Uma regra sem `match` no topo engole tudo, e as de baixo nunca são lidas.

## O que uma regra pode fazer

| Campo | Faz |
| --- | --- |
| `route` | Manda para um ou vários destinos, com pesos |
| `redirect` | Responde "o endereço agora é outro" |
| `rewrite` | Troca o caminho antes de entregar |
| `timeout` e `retries` | [Prazo](/conceitos/prazo-no-istio) e [nova tentativa](/conceitos/novas-tentativas-no-istio) |
| `fault` | [Falha de ensaio](/conceitos/injetar-erro-no-istio) |
| `mirror` | [Copia o pedido](/conceitos/espelhar-o-trafego) para outro lugar |
| `headers` e `corsPolicy` | Mexe nos cabeçalhos |

## Quem cumpre a regra

O proxy de **quem chama**. Por isso um cliente fora do mesh não a obedece: ele não tem quem a leia. Para quem entra de fora do cluster, a regra precisa citar o gateway, no campo `gateways`.

## E a Gateway API?

O [HTTPRoute](/conceitos/gateway-e-httproute-no-istio) faz quase o mesmo e é o padrão do Kubernetes. Para projetos novos, comece por ele. O VirtualService segue com suporte, está em muitas empresas e ainda faz coisas que o outro não faz, como atraso de ensaio.

```ramos
Qual usar?
Projeto novo, ou modo ambient -> HTTPRoute
Já tem dezenas de VirtualServices -> Continue com eles
Precisa de subsets, falha de ensaio ou nova tentativa detalhada -> VirtualService
```

Só não misture os dois para o **mesmo** serviço: o resultado não é garantido.

> [!nao] Criar dois VirtualServices para o mesmo host
>
> Dentro do mesh, eles não se somam: vale um, e o outro é ignorado sem erro. Junte as regras em um arquivo só, na ordem certa.

> [!atencao] O guia e a lista dele
>
> `hosts` diz de quem se fala, `match` pergunta, `route` aponta. De cima para baixo, a primeira que serve ganha. Termine com uma regra sem condição.
