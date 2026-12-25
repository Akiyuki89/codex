> [!analogia] As regras da piscina
>
> **Privileged:** vale tudo. **Baseline:** sem correr e sem vidro. **Restricted:** touca, exame médico e salva-vidas olhando.

| Nível | Permite | Para |
| --- | --- | --- |
| **privileged** | Tudo | Agentes do sistema |
| **baseline** | O comum, sem o que é claramente perigoso | O mínimo de qualquer aplicação |
| **restricted** | Só quem segue as boas práticas | As suas aplicações |

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: loja
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
```

Assim, o perigoso é recusado, e o que falta para o nível mais alto aparece como aviso.

## Antes de ligar

```bash
kubectl label --dry-run=server --overwrite ns loja \
  pod-security.kubernetes.io/enforce=restricted
```

Nada muda, e o cluster lista **quem quebraria**.

## O que o restricted exige

- Rodar sem root: `runAsNonRoot: true`.
- `allowPrivilegeEscalation: false`.
- Largar as capabilities: `drop: [ALL]`.
- `seccompProfile: RuntimeDefault`.

O manifest completo está em [securityContext](/conceitos/securitycontext).

> [!atencao] Pods que já existem continuam
>
> A regra só vale para quem é **criado**. O problema aparece dias depois, quando a máquina cai e o pod não volta.

> [!nao] PodSecurityPolicy
>
> Foi removida na versão 1.25. Se um guia manda usar `kind: PodSecurityPolicy`, ele é antigo.
