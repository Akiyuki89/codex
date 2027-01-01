> [!definicao]
>
> O **istioctl analyze** lê as suas regras e o que existe no cluster, compara e diz o que **não vai funcionar**. O Kubernetes confere só se o YAML está bem escrito; ele confere se **faz sentido**.

> [!analogia] O revisor de texto
>
> O corretor do editor garante que cada palavra existe. O **revisor** percebe que o texto cita o capítulo 12 de um livro que tem 10. As frases estão certas, e o leitor ficaria perdido.

```animacao
capitulo-que-nao-existe-istio
```

## Uma regra que o Kubernetes aceita

```yaml rota.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - route:
        - { destination: { host: frete, subset: v9 }, weight: 50 }
        - { destination: { host: fretes }, weight: 50 }
```

Há dois enganos: a versão `v9` não foi definida, e o serviço `fretes` não existe.

```bash
kubectl apply -f rota.yaml
```

```text saída
virtualservice.networking.istio.io/frete created
```

Aceito, sem um pio. E todos os pedidos passaram a falhar:

```bash
for i in $(seq 8); do
  kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' frete
done | sort | uniq -c
```

```text saída
      8 503
```

Agora o revisor:

```bash
istioctl analyze
```

```text saída
Error [IST0101] (VirtualService default/frete) Referenced host not found: "fretes"
Error [IST0101] (VirtualService default/frete) Referenced host+subset in destinationrule not found: "frete+v9"
Error: Analyzers found issues when analyzing namespace: default.
See https://istio.io/v1.32/docs/reference/config/analysis for more information about causes and resolutions.
```

## Antes de aplicar

É o melhor momento. Ele soma o arquivo ao que está no cluster e responde como ficaria:

```bash
istioctl analyze rota.yaml
```

```text saída
Error [IST0101] (VirtualService default/frete rota.yaml:8) Referenced host+subset in destinationrule not 
found: "frete+v9"
Error [IST0101] (VirtualService default/frete rota.yaml:9) Referenced host not found: "fretes"
Error: Analyzers found issues when analyzing namespace: default.
See https://istio.io/v1.32/docs/reference/config/analysis for more information about causes and resolutions.
```

E, em uma esteira sem acesso ao cluster, lê uma pasta inteira:

```bash
istioctl analyze --use-kube=false regras/
echo "saiu com $?"
```

```text saída
Error [IST0101] (VirtualService default/frete regras/rota.yaml:8) Referenced host+subset in destinationrule 
not found: "frete+v9"
Error: Analyzers found issues when analyzing namespace: default.
See https://istio.io/v1.32/docs/reference/config/analysis for more information about causes and resolutions.
saiu com 79
```

Sem o cluster, ele acusou a `v9` e **não** acusou o `fretes`: não tem como saber se o serviço existe em outro lugar. Vale a pena, e não substitui a conferência com o cluster. O número diferente de zero faz a esteira parar. Há um [artigo](/conceitos/testar-configuracoes-do-istio-no-ci) sobre isso.

## Os códigos mais vistos

| Código | Quer dizer |
| --- | --- |
| **IST0101** | A regra cita algo que não existe |
| **IST0102** | O namespace não está no mesh |
| **IST0103** | O pod devia ter proxy e não tem |
| **IST0106** | Erro no formato da regra |
| **IST0118** | Nome de porta que o Istio não entende |
| **IST0144** | O programa usa o usuário 1337 |

A lista inteira está em `istio.io`, em "Configuration Analysis Messages". Para calar um aviso que você já conhece:

```bash trecho
istioctl analyze --suppress "IST0102=Namespace default"
```

```ramos
O analyze não reclama, e a regra não funciona
A regra chegou ao proxy? -> istioctl proxy-config routes
A porta tem nome de HTTP? -> Veja o Service
O pedido passa pelo mesh? -> Veja os registros do proxy
```

> [!nao] Rodar em um namespace e achar que viu tudo
>
> Sem opção, ele olha só o namespace atual. Use `--all-namespaces` (ou `-A`) antes de concluir que está tudo certo.

> [!atencao] Peça a revisão antes de publicar
>
> O Kubernetes aceita regra que cita o que não existe. O `istioctl analyze arquivo.yaml` acha o engano em segundos, e na esteira ele impede a publicação.
