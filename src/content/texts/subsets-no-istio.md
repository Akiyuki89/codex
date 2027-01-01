> [!definicao]
>
> Um **subset** é um **apelido** para parte das cópias de um serviço, escolhidas pela etiqueta. Com ele, uma regra pode dizer "vá para o frete **v2**", mesmo que o Service junte todas.

> [!analogia] As alas do hospital
>
> O endereço é um só. Dentro, há a ala **azul** e a ala **verde**, com placas. "Vá ao hospital" leva a qualquer uma. "Vá à ala verde" só é possível porque alguém **pendurou as placas**. Mandar para a ala roxa, que não existe, deixa a pessoa perdida no corredor.

```animacao
alas-do-hospital-istio
```

## As placas

Os pods já têm a etiqueta `version`. A DestinationRule cria os apelidos, e o VirtualService os usa:

```yaml frete-versoes.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets:
    - { name: v1, labels: { version: v1 } }
    - { name: v2, labels: { version: v2 } }
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http: [{ route: [{ destination: { host: frete, subset: v2 } }] }]
```

Antes e depois, em dez chamadas:

```bash
dez() { kubectl exec deploy/site -- sh -c 'for i in $(seq 10); do curl -s frete; done' | sort | uniq -c; }
dez
kubectl apply -f frete-versoes.yaml
dez
```

```text saída
      5 frete v1
      5 frete v2
destinationrule.networking.istio.io/frete created
virtualservice.networking.istio.io/frete created
     10 frete v2
```

## A placa que falta

O que acontece com um subset que ninguém definiu?

```bash
kubectl patch virtualservice frete --type=json \
  -p '[{"op":"replace","path":"/spec/http/0/route/0/destination/subset","value":"v3"}]'
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' frete
istioctl analyze
```

```text saída
503
Error [IST0101] (VirtualService default/frete) Referenced host+subset in destinationrule not found: "frete+v3"
Error: Analyzers found issues when analyzing namespace: default.
```

**503** na hora, e o `istioctl analyze` aponta o motivo exato. Rode-o antes de aplicar.

## A ordem segura

**Para criar uma versão nova**

```fluxo
Subir os pods com version v3
Acrescentar o subset v3 na DestinationRule
Esperar alguns segundos
Só então citar o v3 no VirtualService
```

Para **tirar** uma versão, o caminho inverso: primeiro o VirtualService, depois o subset, depois os pods.

## Na Gateway API

O HTTPRoute não conhece subsets. Cada versão ganha o próprio Service:

```yaml trecho
apiVersion: v1
kind: Service
metadata: { name: frete-v2 }
spec:
  selector: { app: frete, version: v2 }
  ports: [{ name: http, port: 80, targetPort: 5678 }]
```

É um pouco mais de texto, e em troca cada versão pode ser testada pelo próprio nome.

| | Subset | Service por versão |
| --- | --- | --- |
| Funciona com | VirtualService | HTTPRoute e VirtualService |
| Política por versão | Sim, dentro do subset | Uma DestinationRule por Service |
| No modo ambient | Prefira o outro | Recomendado |

> [!nao] Aplicar os dois arquivos em qualquer ordem
>
> Se o VirtualService chega primeiro, os proxies recebem "vá à ala v3" antes da placa, e há segundos de 503. DestinationRule sempre antes.

> [!atencao] Pendure a placa antes
>
> O subset é um apelido para cópias com uma etiqueta. Crie-o antes de usar, tire-o depois de parar de usar, e deixe o `istioctl analyze` conferir.
