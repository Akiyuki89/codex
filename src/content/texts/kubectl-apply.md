```bash
kubectl diff -f k8s/                       # o que vai mudar
kubectl apply -f k8s/                      # mudar
kubectl apply -f k8s/ --dry-run=server     # o cluster aceitaria?
```

> [!dominio]
>
> `diff` é olhar para os dois lados antes de atravessar.

## Quem é o dono do campo

> [!analogia] A planilha compartilhada
>
> Você cuida da coluna A, e o financeiro, da B. Se você mexer na B, a planilha avisa: "este campo é de outra pessoa". Isso é o **server-side apply**.

```bash
kubectl apply --server-side --field-manager=time-loja -f deployment.yaml
```

```text
error: Apply failed with 1 conflict: conflict with "kube-controller-manager":
.spec.replicas
```

Esse é o conflito mais comum: o autoscaler manda nas réplicas, e o seu arquivo também. A saída é **tirar `replicas` do arquivo**, e não usar `--force-conflicts`.

## Mudar só um pedaço

```bash
kubectl patch deployment api --type=merge -p '{"spec":{"replicas":5}}'
kubectl set image deployment/api api=ghcr.io/loja/api:1.4.1
kubectl edit deployment api
```

| Comando | Quando |
| --- | --- |
| **apply** | Sempre que houver arquivo |
| **patch**, **set** | Automação e emergência |
| **edit** | Laboratório |
| **replace** | Quase nunca: troca o objeto inteiro |

> [!atencao] `edit` em produção
>
> Resolve agora e some no próximo deploy, porque o Git não sabe da mudança. Se foi emergência, leve a correção para o repositório **no mesmo dia**.
