> [!analogia] O telefone que não atende
>
> **Prazo:** desligue depois de 10 toques. **Nova tentativa:** ligue de novo daqui a pouco, e não trinta vezes seguidas. **Disjuntor:** não atendeu a manhã toda? Pare de ligar até a tarde.

```animacao
tempestade-de-tentativas
```

## Prazo, na rota

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: pagamentos
  namespace: loja
spec:
  parentRefs:
    - { kind: Service, group: "", name: pagamentos }
  rules:
    - timeouts:
        request: 3s
        backendRequest: 1s
      backendRefs:
        - { name: pagamentos, port: 80 }
```

## Tirar quem está doente

```yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: pagamentos
  namespace: loja
spec:
  host: pagamentos
  trafficPolicy:
    outlierDetection:
      consecutive5xxErrors: 5
      interval: 10s
      baseEjectionTime: 30s
      maxEjectionPercent: 50     # nunca tira mais da metade
```

## As contas da tempestade

```text
gateway tenta 3 × api tenta 3 × pedidos tenta 3 = 27 chamadas no banco
```

Um banco lento recebe **27 vezes** mais trabalho exatamente quando menos aguenta.

- Tente de novo em **um** nível só, o mais perto da borda.
- Só o que é seguro repetir: leitura, ou gravação [idempotente](/conceitos/idempotencia).
- Com espera crescente e um pouco sorteada.
- Com teto: no máximo 10% de tentativas extras no total.

> [!dominio]
>
> O prazo de quem chama precisa ser **maior** que o de quem é chamado. Senão, um desiste enquanto o outro ainda trabalha à toa.

> [!sim] Provoque a falha
>
> A malha consegue inserir atraso e erro de propósito. Ponha 2 segundos no serviço de frete em staging e veja se a compra ainda fecha.
