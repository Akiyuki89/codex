> [!definicao]
>
> Você aplica a regra, o `kubectl` diz `created`, e o tráfego continua igual. Em algum ponto entre o arquivo e o proxy a regra **se perdeu**. A tarefa é achar o ponto, e não reescrever a regra às cegas.

> [!analogia] O bilhete colado na porta errada
>
> "Hoje a aula é no pátio." O bilhete está bem escrito. Só que foi colado na porta da **sala 12**, e a turma é da 21. Ou está na porta certa, e a turma entra **pelos fundos**. Escrever o bilhete com letra maior não muda nada.

```animacao
bilhete-na-porta-errada-istio
```

## Quatro regras mudas

Todas querem a mesma coisa: responder `418` em vez de entregar o `frete`, para sabermos se a regra agiu.

```yaml mudas.yaml
apiVersion: networking.istio.io/v1       # 1. nome do destino errado
kind: VirtualService
metadata: { name: um }
spec:
  hosts: [fretes]
  http: [{ directResponse: { status: 418 }, name: um }]
---
apiVersion: networking.istio.io/v1       # 2. presa a um gateway
kind: VirtualService
metadata: { name: dois }
spec:
  hosts: [frete]
  gateways: [entrada]
  http: [{ directResponse: { status: 418 }, name: dois }]
```

```bash
kubectl apply -f mudas.yaml
kubectl exec deploy/site -- curl -s frete
```

```text aceitas, e sem efeito
virtualservice.networking.istio.io/um created
virtualservice.networking.istio.io/dois created
frete v1
```

Uma linha do `analyze` já entrega as duas:

```bash
istioctl analyze
```

```text saída
Error [IST0101] (VirtualService default/dois) Referenced gateway not found: "entrada"
Warning [IST0132] (VirtualService default/dois) one or more host [frete] defined in VirtualService 
default/dois not found in Gateway default/entrada.
Error: Analyzers found issues when analyzing namespace: default.
See https://istio.io/v1.32/docs/reference/config/analysis for more information about causes and resolutions.
```

A terceira é a mesma regra, agora correta, vista de um pod **sem proxy**:

```yaml certa.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: tres }
spec:
  hosts: [frete.default.svc.cluster.local]
  http: [{ directResponse: { status: 418 }, name: tres }]
```

```text a mesma regra, dois clientes
site, com proxy:     418
site, de fora:       200
```

Quem aplica rota é o proxy de **quem chama**. Quem não tem proxy não conhece regra nenhuma.

A quarta está no Service. Alguém trocou o nome da porta de `http` para `tcp-web`:

```bash
kubectl patch service frete --type=json \
  -p '[{"op": "replace", "path": "/spec/ports/0/name", "value": "tcp-web"}]'
```

```text a regra certa, com a porta mal nomeada
frete v1
 200
```

O nome diz ao proxy que aquilo é TCP. Regras de HTTP não se aplicam a um cano de bytes.

## As sete causas

| # | Causa | Como confirmar |
| --- | --- | --- |
| 1 | `host` errado ou sem o namespace | `istioctl analyze` |
| 2 | `gateways:` errado, ou faltando `mesh` | A regra só vale naquele gateway |
| 3 | Quem chama está fora do mesh | `istioctl proxy-status` |
| 4 | A porta não é vista como HTTP | `proxy-config listener --port` |
| 5 | Duas regras para o mesmo destino | `kubectl get virtualservice -A` |
| 6 | Outra condição bate antes | A ordem em `proxy-config route -o json` |
| 7 | `exportTo` ou `Sidecar` escondem a regra | O destino não aparece em `proxy-config cluster` |

Sobre a primeira: `host: frete` quer dizer "frete **do namespace onde a regra está**". Uma regra em `rede` sobre um serviço de `loja` precisa do nome inteiro: `frete.loja.svc.cluster.local`.

## Os cinco comandos

**Onde a regra se perdeu?**

```fluxo
istioctl analyze: ela aponta para algo que existe?
istioctl proxy-status: quem chama está na lista, e em dia?
proxy-config listener: a porta é HTTP?
proxy-config route: a regra está lá, e em que posição?
proxy-config endpoint: há cópia atrás do destino?
```

```bash
istioctl proxy-config route deploy/site --name 80 -o json |
  jq -r '.[].virtualHosts[].routes[] | .metadata.filterMetadata.istio.config // empty' | sort -u
```

```text regras que o proxy do site conhece, com a porta consertada
/apis/networking.istio.io/v1/namespaces/default/virtual-service/tres
```

A sua está nessa lista? Então ela **chegou**, e o defeito é de condição ou de ordem. Não está? Ela se perdeu antes.

```ramos
E no modo ambient?
Regra de HTTP sem waypoint -> não há quem a leia: crie um
Há waypoint e nada muda -> o Service tem a etiqueta istio.io/use-waypoint?
VirtualService em waypoint -> fase alfa; prefira HTTPRoute
```

> [!nao] Mudar três coisas de uma vez
>
> Trocar o nome, a porta e a ordem, aplicar e funcionar deixa você sem saber qual era. Daqui a um mês o defeito volta. Um passo, um teste.

> [!atencao] Ache o ponto em que ela se perdeu
>
> Aceita não é entendida. `analyze`, `proxy-status`, `listener`, `route`, `endpoint`: o primeiro que estranhar é o lugar. E o proxy que importa é o de quem chama.
