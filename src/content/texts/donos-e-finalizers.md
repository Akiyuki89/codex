> [!analogia] Devolver o apartamento
>
> Você avisou que vai sair, mas a imobiliária só encerra o contrato depois da **vistoria**. O finalizer é a vistoria. Rasgar o contrato não faz a vistoria: só deixa a pendência sem responsável.

## Donos

```ramos
Deployment
ReplicaSet: o dono é o Deployment
Pods: o dono é o ReplicaSet
```

```bash
kubectl delete deployment api                    # leva tudo
kubectl delete deployment api --cascade=orphan   # deixa os pods, sem dono
```

## Finalizers

```yaml
metadata:
  finalizers:
    - kubernetes.io/pvc-protection
  deletionTimestamp: "2026-12-25T12:00:00Z"   # já pediram para apagar
```

```fluxo
Você manda apagar
O objeto fica em Terminating
O controller faz a limpeza e tira o finalizer
O objeto some
```

## Ficou preso?

1. Veja a pendência: `kubectl get OBJETO -o yaml`, em `finalizers`.
2. Descubra de quem ela é. O nome costuma dizer.
3. Veja se esse controller está rodando e o que ele registra no log.
4. Resolva a causa: permissão, um pod usando o volume, um serviço externo fora do ar.

> [!nao] `patch` para zerar os finalizers
>
> A internet inteira sugere. O objeto some da tela, e o recurso de verdade, um disco ou um load balancer, continua existindo e **sendo cobrado**. Só faça se você já limpou à mão.

> [!atencao] Desinstalou a ferramenta antes dos objetos dela?
>
> Não sobra ninguém para tirar o finalizer. Apague primeiro os objetos, e depois o controller.
