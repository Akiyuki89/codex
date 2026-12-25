> [!analogia] A portaria
>
> **Autenticação** é mostrar o documento. **[Autorização](/conceitos/rbac-no-kubernetes)** é a lista de salas. **Service account** é o crachá do robô: ele também precisa de um.

```animacao
portaria-da-api
```

## Pessoas

Não existe `kubectl create user`. As opções:

- **Login da empresa (OIDC), ou o IAM da nuvem.** É o caminho: saiu da empresa, perdeu o acesso.
- **Certificado de cliente.** É o que o `kubeadm` e o `kind` criam. Não dá para revogar um só: serve para emergência.

```bash
kubectl auth whoami
```

## Programas

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: api
  namespace: loja
automountServiceAccountToken: false     # a API não fala com o Kubernetes
```

No pod: `serviceAccountName: api`.

Uma service account **por aplicação**. Se todas usam a `default`, dar permissão a uma é dar a todas.

> [!atencao] Token que não vence
>
> Tutorial antigo cria um Secret com token eterno. Prefira o curto: `kubectl create token api --duration=1h`.

> [!nao] O kubeconfig de administrador no grupo do time
>
> Quem está em `system:masters` passa por cima do RBAC, e o certificado vale até vencer. Guarde como a chave do cofre.
