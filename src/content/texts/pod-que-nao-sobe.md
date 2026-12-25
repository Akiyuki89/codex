> [!analogia] A viagem que não começou
>
> Não achou táxi (**Pending**). O táxi não achou a rua (**ImagePull**). Você esqueceu a carteira (**ConfigError**). Entrou, e o carro quebra na esquina, **toda vez** (**CrashLoop**).

```animacao
em-qual-etapa-parou
```

| Status | Parou em | Suspeitos |
| --- | --- | --- |
| **Pending** | Achar máquina | [Recursos, taint, disco](/conceitos/pod-pending) |
| **ContainerCreating** | Preparar | Volume, rede, Secret que não existe |
| **ErrImagePull** | Baixar | [Nome, tag, login](/conceitos/imagepullbackoff) |
| **CreateContainerConfigError** | Configurar | ConfigMap ou Secret faltando |
| **Init:0/1** | Preparação | O init container |
| **CrashLoopBackOff** | Ficar de pé | [O log do anterior](/conceitos/crashloopbackoff) |
| **OOMKilled** | Memória | [Limite](/conceitos/oomkilled-e-evicted) |
| **Running 0/1** | Ficar pronto | A readiness |
| **Terminating** | Ir embora | [Finalizer](/conceitos/donos-e-finalizers), node fora |

## Os cinco comandos

```bash
kubectl get pod POD -o wide
kubectl describe pod POD              # comece pelo fim: os eventos
kubectl logs POD
kubectl logs POD --previous
kubectl rollout history deployment/api
```

## Não existe pod nenhum?

O problema está acima. Olhe o ReplicaSet:

```bash
kubectl describe rs -l app=api
```

Costuma ser cota, política recusando ou service account que não existe.

> [!dominio]
>
> A melhor pergunta do diagnóstico: **o que mudou?**

> [!nao] Apagar o pod e torcer
>
> Se voltar igual, você perdeu o log. Se funcionar, você não sabe por quê, e vai acontecer de novo.
