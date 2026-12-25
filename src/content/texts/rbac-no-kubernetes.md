> [!analogia] O molho de chaves
>
> A **Role** é o molho: "sala 1, sala 2, só abrir". O **RoleBinding** é entregar o molho para alguém. Molho na gaveta não abre porta.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ler-e-reiniciar
  namespace: loja
rules:
  - apiGroups: [""]
    resources: [pods, pods/log]
    verbs: [get, list, watch]
  - apiGroups: [apps]
    resources: [deployments]
    verbs: [get, list, watch, patch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: time-loja
  namespace: loja
subjects:
  - kind: Group
    name: time-loja                  # vem do login da empresa
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: ler-e-reiniciar
  apiGroup: rbac.authorization.k8s.io
```

## Quatro peças

| | No namespace | No cluster todo |
| --- | --- | --- |
| **O que pode** | Role | ClusterRole |
| **Quem pode** | RoleBinding | ClusterRoleBinding |

Um RoleBinding pode apontar para uma **ClusterRole**: a lista é uma só, e vale apenas naquele namespace. Já existem prontas `view`, `edit` e `admin`.

## Conferir

```bash
kubectl auth can-i patch deployments -n loja
kubectl auth can-i --list -n loja --as=system:serviceaccount:loja:api
```

> [!atencao] Permissões que valem mais do que parecem
>
> - **Criar pods:** lê qualquer Secret do namespace.
> - **`pods/exec`:** entra em qualquer container.
> - **`list` em Secrets:** já devolve o conteúdo.
> - **`bind`, `escalate`, `impersonate`:** dá a si mesmo o que quiser.

> [!nao] `cluster-admin` para "resolver logo"
>
> O erro `Forbidden` já diz o que falta: o usuário, o verbo e o recurso. Dê **só isso**.
