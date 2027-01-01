> [!definicao]
>
> **Injetar atraso** é mandar o proxy esperar um pouco antes de entregar a chamada. Assim você descobre como a loja se comporta com um serviço lento, sem estragar o serviço.

> [!analogia] O treino com peso no tornozelo
>
> O corredor treina com **pesos nas canelas**. Nada nele está quebrado: só ficou mais difícil. Ali aparece o joelho fraco e o tênis ruim, **no treino**, com água ao lado. Tirou o peso, voltou ao normal.

```animacao
peso-no-tornozelo-istio
```

## Dois segundos para todos

```yaml atraso.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - fault:
        delay:
          percentage: { value: 100 }
          fixedDelay: 2s
      route:
        - destination: { host: frete }
```

```bash
kubectl exec deploy/site -- curl -s -w '%{http_code} em %{time_total}s\n' frete
```

```text saída
frete v2
200 em 2.007101s
```

A resposta está certa, e chegou tarde. O pod do `frete` respondeu na hora; quem segurou foi o proxy do `site`.

## Só para quem está testando

Em um ambiente dividido, atrase apenas as chamadas com um cabeçalho seu:

```yaml so-eu.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - match:
        - headers:
            x-ensaio: { exact: ana }
      fault:
        delay: { percentage: { value: 100 }, fixedDelay: 2s }
      route:
        - destination: { host: frete }
    - route:
        - destination: { host: frete }
```

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w 'todos: %{time_total}s\n' frete
kubectl exec deploy/site -- curl -s -o /dev/null -w 'ana:   %{time_total}s\n' -H 'x-ensaio: ana' frete
```

```text saída
todos: 0.009926s
ana:   2.005624s
```

Para o cabeçalho chegar ao fundo da corrente, cada programa do caminho precisa **repassá-lo**, como faz com os [cabeçalhos de rastro](/conceitos/repassar-os-cabecalhos-de-rastro).

## Uma parte lenta

Troque `value: 100` por `value: 10`, e uma em cada dez atrasa. É o caso mais parecido com a vida real, e o mais difícil de perceber: a média continua bonita.

```text 40 chamadas com 10% de atraso, da mais rápida à mais lenta
média: 0.30 s
metade em até: 0.001 s
a pior: 2.01 s
```

## A pegadinha do prazo

Parece natural pôr o atraso e o [prazo](/conceitos/prazo-no-istio) na mesma regra, para ver o prazo funcionar:

```yaml junto.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - timeout: 1s
      fault:
        delay: { percentage: { value: 100 }, fixedDelay: 3s }
      route:
        - destination: { host: frete }
```

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code} em %{time_total}s\n' frete
```

```text saída
200 em 3.003372s
```

O prazo de 1 segundo não cortou. No proxy, o atraso acontece **antes** de o relógio do prazo começar. Os dois na mesma rota não se enxergam.

```ramos
Como testar o prazo, então?
O prazo está no programa que chama -> injete o atraso; o programa vê a demora
O prazo está no Istio -> use um serviço lento de verdade, como o /delay do httpbin
Há dois serviços na corrente -> atrase o segundo e ponha o prazo na rota do primeiro
```

## O que observar

- A página abre, mesmo sem o pedaço lento?
- O aviso ao usuário aparece ou a tela fica branca?
- Serviços **que não usam** o frete ficaram lentos também? Então há uma fila dividida em algum lugar.

> [!nao] Esquecer a regra ligada
>
> O ensaio acaba e a loja fica "misteriosamente" lenta na segunda-feira. Dê às regras de ensaio um nome próprio, uma etiqueta como `ensaio: sim`, e termine com `kubectl delete virtualservice -l ensaio=sim`.

> [!atencao] Lento é pior que quebrado
>
> Um erro aparece na hora. A lentidão enche filas e derruba quem não tinha nada a ver. Ensaie primeiro o atraso.
