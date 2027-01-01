> [!definicao]
>
> O **plano de controle** é o istiod, com as configurações do `istio-system`. Quem o domina emite o documento que quiser e desvia o tráfego para onde quiser. Proteger o mesh começa por ele.

> [!analogia] A sala do diretor
>
> Na escola, cada sala tem a sua porta. Mas na sala do diretor ficam o **carimbo**, o **quadro de horários** e o **microfone**. Quem entra ali muda a aula de todo mundo. Por isso ela tem outra chave, uma secretária na frente e uma lista curta de quem passa.

```animacao
sala-do-diretor-istio
```

## As portas

| Porta | Para quê | Quem usa |
| --- | --- | --- |
| 15012 | Configuração e certificados, com mTLS | Todos os proxies |
| 15010 | A mesma configuração, **sem cifra** | Quase ninguém |
| 15017 | Webhooks | O servidor de API do Kubernetes |
| 15014 | Métricas e versão | O Prometheus |
| 8080 | Depuração; fica fora do Service | O `istioctl` |

## Bata nas portas, de um pod comum

```bash
IP=$(kubectl get pod -n istio-system -l app=istiod -o jsonpath='{.items[0].status.podIP}')
kubectl exec deploy/site -- curl -s -w '  %{http_code}\n' $IP:8080/debug/configz
kubectl exec deploy/site -- curl -s -w '  %{http_code}\n' istiod.istio-system:15014/version
```

```text saída
8080/debug/configz    401
15014/version       1.32.2-6aa211025f72fd9e96f37d3b0b3a8502dedafacc-Clean  200
```

A depuração pede prova de identidade, que é o padrão atual (`ENABLE_DEBUG_ENDPOINT_AUTH`). A documentação recomenda ir além em produção e desligá-la com `ENABLE_DEBUG_ON_HTTP=false`. Já as métricas e a versão respondem a qualquer pod. Saber a versão exata ajuda quem procura uma falha conhecida.

## Uma cerca de rede

O pacote do Istio sabe criar uma [NetworkPolicy](/conceitos/ambient-com-networkpolicy) com `values.global.networkPolicy.enabled=true`. Veja o que ela libera:

```bash
istioctl manifest generate --set values.global.networkPolicy.enabled=true |
  yq 'select(.kind == "NetworkPolicy" and .metadata.name == "istiod") | .spec.ingress'
```

```text saída
de: qualquer lugar  portas: [15017]
de: qualquer lugar  portas: [15010, 15011, 15012, 8080, 15014]
```

Ela aceita as portas conhecidas **de qualquer lugar**, porque não sabe como é o seu cluster. Você sabe. Uma cerca mais justa:

```yaml cerca.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: cerca-do-istiod
  namespace: istio-system
spec:
  podSelector: { matchLabels: { app: istiod } }
  policyTypes: [Ingress]
  ingress:
    - ports: [{ port: 15012 }, { port: 15017 }]     # proxies e webhook
    - from:                                         # métricas, só para o monitoramento
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: monitoramento }
      ports: [{ port: 15014 }]
```

Primeiro, o que **precisa** funcionar: um pod novo pede certificado e configuração pela 15012.

```bash
kubectl rollout restart deployment site && kubectl rollout status deployment site
```

```text saída
deployment "site" successfully rolled out
```

Agora as mesmas portas, a partir do pod novo:

```text de novo, com a cerca
8080/debug/configz    000
15014/version         000
```

`503` ou `000` é o silêncio da cerca. Teste sempre com um pod **novo**: a cerca barra conexões que começam, e uma que já estava aberta pode continuar passando.

## Quem escreve lá dentro

A cerca não ajuda se alguém tiver permissão para editar o `istio-system`. Três perguntas para o seu cluster:

```bash
kubectl auth can-i --list -n istio-system --as system:serviceaccount:default:site | grep -E 'secrets|configmaps|istio.io' || echo "nada no istio-system"
```

```text o que a conta do site pode
nada no istio-system
```

- **Quem lê Secrets** do `istio-system`? Tem a chave da autoridade.
- **Quem edita o ConfigMap `istio`?** Muda a regra geral do mesh.
- **Quem cria EnvoyFilter ou regras sem `selector` ali?** Alcança todos os serviços.

**A ordem de proteger**

```fluxo
Ninguém edita o istio-system à mão: só a esteira, com revisão
Raiz própria, com a chave fora do cluster
NetworkPolicy com as portas necessárias
Imagens distroless, assinadas
Versão com suporte e avisos de segurança assinados
```

> [!nao] Expor o istiod para fora do cluster por comodidade
>
> Para ligar uma máquina virtual ou outro cluster, a documentação tem um gateway próprio, que só passa a 15012 com mTLS. Um LoadBalancer direto no istiod publica também a depuração e as métricas.

> [!atencao] A sala com o carimbo
>
> O istiod assina e desvia. Cerque as portas, tire a mão das pessoas do `istio-system` e trate a permissão naquele namespace como permissão no mesh inteiro.
