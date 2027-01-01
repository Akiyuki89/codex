> [!definicao]
>
> **Espelhar** é mandar cada pedido para a versão atual **e uma cópia** para a versão nova. O cliente só vê a resposta da atual. A da nova é descartada; o que interessa são os números dela.

> [!analogia] O piloto no simulador
>
> O avião de verdade voa com o comandante. No chão, um aluno recebe os **mesmos dados**, no mesmo instante, e move os controles do simulador. Se ele errar, ninguém cai. E, depois de cem voos assim, dá para confiar.

```animacao
piloto-no-simulador-istio
```

## A regra

```yaml frete-espelho.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets: [{ name: v1, labels: { version: v1 } }, { name: v2, labels: { version: v2 } }]
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - route: [{ destination: { host: frete, subset: v1 } }] # quem responde
      mirror: { host: frete, subset: v2 } # quem recebe a cópia
      mirrorPercentage: { value: 50 } # de metade dos pedidos
```

```bash
kubectl apply -f frete-espelho.yaml
kubectl exec deploy/site -- sh -c 'for i in $(seq 100); do curl -s frete; done' | sort | uniq -c
echo "a v2 recebeu $(kubectl logs deploy/frete-v2 -c frete --since=60s | grep -c 'GET /')"
```

```text saída
    100 frete v1
a v2 recebeu 41
```

As cem respostas vieram da v1. A v2 trabalhou em cerca de metade, sem que ninguém percebesse.

## Quem é a cópia

O pedido copiado chega com **`-shadow`** no fim do nome do destino. O programa e os registros podem reconhecê-lo:

```bash
kubectl logs deploy/frete-v2 -c frete --tail=1
```

```text saída
2026/12/31 17:42:17 frete 127.0.0.6:45248 "GET / HTTP/1.1" 200 9 "curl/8.16.0" 2.913µs
```

## O perigo

A cópia é um pedido **de verdade**. Se a versão nova cobra o cartão, o cliente é cobrado duas vezes.

```ramos
Posso espelhar este serviço?
Só lê -> Pode
Grava em um banco -> Só com um banco separado para o espelho
Cobra, manda e-mail, avisa parceiros -> Não, a menos que isso seja trocado por imitação
É caro de atender -> Pode, com porcentagem baixa
```

## O que olhar

- **Erros** da nova, comparados com os da antiga.
- **Tempo** de resposta e consumo de memória, com carga real.
- As **respostas**: o mesh não compara. Se precisar, o programa grava e uma tarefa confere.

E some a carga: um banco compartilhado passa a receber quase o dobro de leituras.

No HTTPRoute, é o filtro `RequestMirror`, também com porcentagem.

> [!sim] Primeiro o espelho, depois o canário
>
> Os dois se completam. O espelho acha o que quebra **sem risco para o cliente**; o canário prova que as pessoas de verdade estão bem. Em mudanças grandes, faça os dois, nessa ordem.

> [!nao] Espelhar escritas "só por um minuto"
>
> Um minuto de pedidos duplicados são pedidos duplicados. Separe a rota por método, com `match`, e espelhe apenas os `GET`.

> [!atencao] Os mesmos dados, sem passageiros
>
> `mirror` diz para onde vai a cópia e `mirrorPercentage`, quanta. Só leituras, ou um ambiente separado para o que grava.
