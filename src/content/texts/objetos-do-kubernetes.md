> [!analogia] A ficha do hospital
>
> Toda ficha tem os mesmos campos: tipo de atendimento, identificação, o que o médico **prescreveu** e como o paciente **está**. Prescrição é `spec`. Estado é `status`.

```yaml
apiVersion: apps/v1        # grupo e versão da API
kind: Deployment           # o tipo
metadata:                  # quem é
  name: api
  namespace: loja
spec:                      # o que você quer
  replicas: 3
  # ...
status:                    # como está (o cluster preenche)
  readyReplicas: 3
```

## apiVersion

| Exemplo | Grupo | Tipos |
| --- | --- | --- |
| `v1` | core | Pod, Service, ConfigMap, Secret |
| `apps/v1` | apps | Deployment, StatefulSet, DaemonSet |
| `batch/v1` | batch | Job, CronJob |
| `networking.k8s.io/v1` | networking | Ingress, NetworkPolicy |

- **v1:** estável.
- **v1beta1:** quase pronta. Pode mudar e será removida um dia.
- **v1alpha1:** experimental, e desligada por padrão.

Não decore. Pergunte ao cluster:

```bash
kubectl api-resources                       # todos os tipos
kubectl explain deployment.spec.strategy    # a documentação de um campo
```

## O que o cluster preenche

- **uid:** a identidade única. Apagou e recriou com o mesmo nome? É outro objeto.
- **resourceVersion:** muda a cada alteração. Evita que duas pessoas se sobrescrevam.
- **generation:** aumenta quando o `spec` muda. Se `observedGeneration` for menor, o controller ainda não viu a mudança.

> [!atencao] Não salve o que veio do cluster
>
> `kubectl get -o yaml` traz `status`, `uid` e outros campos gerados. Limpe antes de guardar no Git.

> [!nao] Senha em label ou annotation
>
> As duas aparecem em qualquer listagem, log e auditoria.
