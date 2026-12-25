## Quem fez isso?

```yaml audit-policy.yaml
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: [RequestReceived]
rules:
  - level: Metadata              # quem e o quê, sem o conteúdo
    resources:
      - group: ""
        resources: [secrets, configmaps]
  - level: Request
    verbs: [create, update, patch, delete]
  - level: None                  # o resto é barulho
```

> [!nao] Nível `RequestResponse` em Secrets
>
> O log de auditoria passa a ter as suas senhas em texto. Para Secrets, só `Metadata`.

No EKS, é uma opção do cluster, e o log vai para o CloudWatch.

## O que está estranho agora?

**Falco** e **Tetragon** olham as chamadas ao kernel e avisam: "um terminal foi aberto no container da API", "o nginx está lendo `/etc/shadow`".

> [!analogia]
>
> A câmera (**auditoria**) mostra o que aconteceu. O alarme (**detecção**) toca **enquanto** acontece.

## Suspeita de invasão

```animacao
quarentena-do-pod
```

1. **Isole.** Tire o pod do Service e corte a rede, sem matar:

```bash
kubectl label pod POD app- quarentena=sim
```

Sem a etiqueta `app`, ele sai do balanceamento, e o Deployment põe outro no lugar. Uma NetworkPolicy que nega tudo para `quarentena=sim` faz o resto.

2. **Guarde a prova:** logs, `describe`, o YAML e, se preciso, uma cópia do disco.
3. **Trave o node** com `cordon`, se houver chance de ter escapado.
4. **Troque as credenciais** que o pod lia: Secrets, token da service account, permissões da nuvem.
5. **Descubra a entrada** antes de voltar. Senão, ele volta também.
6. **Escreva** o que aconteceu, sem procurar culpado.

> [!nao] `kubectl delete pod` como primeira reação
>
> O Deployment cria outro com a **mesma falha**, e você perdeu o que havia para investigar.
