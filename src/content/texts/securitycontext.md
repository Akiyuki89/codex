> [!analogia] O visitante
>
> Crachá de visitante, sem chave mestra, sem ferramenta na mochila, e só olha, não mexe. Se for um ladrão disfarçado, ele **não tem com o que trabalhar**.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: loja
spec:
  automountServiceAccountToken: false
  hostUsers: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    fsGroup: 1000
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      image: ghcr.io/loja/api:1.4.0
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: [ALL]
      volumeMounts:
        - name: tmp
          mountPath: /tmp          # o único lugar onde ele grava
  volumes:
    - name: tmp
      emptyDir: {}
```

Este pod passa no nível **restricted**.

## Quebrou depois disso?

| Erro | Causa | Saída |
| --- | --- | --- |
| `container has runAsNonRoot and image will run as root` | A imagem não define usuário | `USER 1000` no Dockerfile, ou `runAsUser` |
| `Read-only file system` | A aplicação grava em algum lugar | `emptyDir` só naquela pasta |
| `Permission denied` no volume | O arquivo é de outro usuário | `fsGroup` |
| Não abre a porta 80 | Porta baixa pede privilégio | Escute na 8080 |

> [!sim] `hostUsers: false`
>
> Estável desde a versão 1.36. O usuário 0 dentro do pod vira um usuário **sem poder nenhum** na máquina. Se alguém escapar do container, escapa como ninguém.

> [!nao] `privileged: true`
>
> É entregar a máquina. Se um guia pede isso para a sua API, procure outro guia.
