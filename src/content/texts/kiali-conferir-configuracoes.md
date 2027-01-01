> [!definicao]
>
> A tela **Istio Config** lista cada regra do mesh com um sinal: verde, amarelo ou vermelho. O Kiali cruza as regras entre si e com os serviços que existem, e avisa quando uma aponta para o nada.

> [!analogia] A vistoria da mudança
>
> Cada caixa tem etiqueta: "cozinha", "sala", **"quarto 3"**. O carregador entrega sem discutir. Quem anda pela casa com a lista na mão percebe: a casa só tem **dois quartos**. A etiqueta estava bem escrita, e aponta para um lugar que não existe.

```animacao
vistoria-da-mudanca-istio
```

## Três regras que o cluster aceita

```yaml etiquetas.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - route:
        - destination: { host: frete, subset: v3 }    # não há subset v3
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: frete
spec:
  host: frete
  subsets:
    - { name: v1, labels: { version: v1 } }
    - { name: v9, labels: { version: v9 } }            # nenhum pod tem v9
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pedidos
spec:
  selector: { matchLabels: { app: pedidos } }
  rules:
    - from: [{ source: { principals: ["cluster.local/ns/default/sa/sitio"] } }]  # conta que não existe
```

```bash
kubectl apply -f etiquetas.yaml
```

```text o Kubernetes aceitou as três
virtualservice.networking.istio.io/frete created
destinationrule.networking.istio.io/frete created
authorizationpolicy.security.istio.io/pedidos created
```

## O que a vistoria achou

O Kiali refaz a conferência de tempos em tempos: espere cerca de um minuto. Na tela, abra **Istio Config**. O mesmo resultado, pela API:

```bash
curl -s 'localhost:20001/kiali/api/istio/config?validate=true' |
  jq -r '.validations | to_entries[].value | to_entries[].value
         | select(.checks | length > 0) | .name as $n | .checks[]
         | "\($n)  \(.severity)  \(.code)  \(.message)  em \(.path)"'
```

```text saída
frete (DestinationRule)
unknown  KIA0203  This subset's labels are not found in any matching host
   em spec/subsets[1]
frete (VirtualService)
warning  KIA1107  Subset not found
   em spec/http[0]/route[0]/destination
pedidos (AuthorizationPolicy)
error  KIA0106  Service Account not found for this principal
   em spec/rules[0]/from[0]/source/principals[0]
```

Cada código **KIA** tem uma página na documentação do Kiali, com o motivo e o conserto. O caminho no fim diz a **linha** da regra que incomodou.

## Kiali ou istioctl analyze?

Os dois fazem o mesmo trabalho em lugares diferentes:

| | Kiali | [istioctl analyze](/conceitos/istioctl-analyze) |
| --- | --- | --- |
| Onde | Na tela, com o cluster vivo | No terminal ou na esteira |
| Antes de aplicar | Não | Sim, em arquivos |
| Vê o tráfego | Sim, ao lado da regra | Não |
| Quem usa | Quem está investigando | Quem está entregando |

Nenhum acha tudo. Os dois juntos acham quase tudo o que é contradição, e nenhum acha uma regra **bem escrita que faz a coisa errada**.

**A revisão em três portas**

```fluxo
Na esteira: istioctl analyze nos arquivos
No cluster: a portaria do Istio recusa o que é inválido
Depois: o Kiali aponta o que não combina com o resto
```

## Além da lista

Ao abrir um serviço no Kiali, há também:

- **Traffic**: as métricas dele, sem ir ao Grafana.
- **Logs**: o programa e o proxy lado a lado, com a hora alinhada.
- **Envoy**: rotas e clusters que aquele proxy recebeu.
- **Traces**: se houver Jaeger ou Tempo configurado.

É um bom lugar para começar uma investigação sem decorar comandos.

## Só leitura

O Kiali também **escreve**: tem assistentes que criam rotas, prazos e erros injetados com alguns cliques. Em produção isso contorna a revisão. Tire a permissão dele na instalação:

```yaml trecho
# no recurso Kiali, do operador
spec:
  deployment:
    view_only_mode: true
  auth:
    strategy: openid        # e login de verdade, em vez de "anonymous"
```

O addon de exemplo sobe com `anonymous`: quem alcançar a porta vê o mesh inteiro.

```ramos
Quem precisa do Kiali?
Quem está de plantão -> leitura em todos os namespaces
Equipe de um serviço -> leitura no próprio namespace
Quem muda regra -> não por aqui: pelo Git
```

> [!nao] Ignorar o amarelo por meses
>
> Amarelo é "funciona, e é estranho": um subset sem pods, dois Gateways com o mesmo domínio. Quando a lista tem quarenta avisos antigos, ninguém vê o quadragésimo primeiro, que é o do incidente.

> [!atencao] Etiqueta certa, quarto que não existe
>
> O Kubernetes confere a forma e o Kiali confere o conjunto. Use-o para ler e achar contradições, e deixe a escrita para o Git.
