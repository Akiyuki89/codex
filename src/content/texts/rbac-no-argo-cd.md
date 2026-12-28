> [!definicao]
>
> O **RBAC** do Argo CD (*role-based access control*, acesso por papéis) é a lista de regras que diz **quem pode fazer o quê** dentro do Argo CD. Ele é separado do RBAC do Kubernetes.

> [!analogia] Os botões do elevador de serviço
>
> No prédio, todos entram no elevador. Mas o cartão do entregador só acende os botões do térreo e da garagem. O do zelador acende todos. Ninguém é barrado na porta: cada um enxerga **os botões que o cartão dele acende**.

```animacao
botoes-do-elevador-argocd
```

## Anatomia de uma regra

```text
p, role:time-vendas, applications, sync, vendas/*, allow
```

| Pedaço | Aqui | Pergunta |
| --- | --- | --- |
| `p` | permissão | que tipo de linha é? |
| papel | `role:time-vendas` | para quem? |
| tipo | `applications` | sobre o quê? |
| ação | `sync` | fazendo o quê? |
| alvo | `vendas/*` | em qual? (projeto/aplicação) |
| efeito | `allow` | pode ou não pode? |

E a linha `g` liga alguém ao papel:

```text
g, ana, role:time-vendas
```

No lugar de `ana` pode vir um grupo do SSO. Com o GitHub, ele aparece como `organizacao:time`.

## Uma política inteira

```yaml argocd-rbac-cm.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-rbac-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-rbac-cm
    app.kubernetes.io/part-of: argocd
data:
  policy.default: role:nada
  policy.csv: |
    p, role:time-vendas, applications, get,      vendas/*, allow
    p, role:time-vendas, applications, sync,     vendas/*, allow
    p, role:time-vendas, logs,         get,      vendas/*, allow
    p, role:time-vendas, applications, action/apps/Deployment/restart, vendas/*, allow

    p, role:robo, applications, get,  */*, allow
    p, role:robo, applications, sync, */*, allow

    g, ana, role:time-vendas
    g, robo, role:robo
```

O time de vendas vê, sincroniza, lê logs e reinicia o que é dele. Não apaga, não edita e nem enxerga o resto.

`policy.default` é o papel de quem entrou e não casou com regra nenhuma. `role:nada` é um papel sem permissões, inventado aqui. Já vêm prontos dois papéis: `role:readonly` (só olha) e `role:admin` (tudo).

## Testar antes de valer

O comando lê o **arquivo**, sem tocar no servidor:

```bash
argocd admin settings rbac validate --policy-file argocd-rbac-cm.yaml
argocd admin settings rbac can role:time-vendas sync applications vendas/vendas-loja --policy-file argocd-rbac-cm.yaml
argocd admin settings rbac can role:time-vendas delete applications vendas/vendas-loja --policy-file argocd-rbac-cm.yaml
argocd admin settings rbac can role:time-vendas sync applications default/vitrine --policy-file argocd-rbac-cm.yaml
```

```text
Policy is valid.
Yes
No
No
```

Ponha essas perguntas na pipeline do repositório que guarda a política. Alguém muda uma linha, e o teste acusa.

## Como a Ana enxerga

A lista dela tem uma aplicação só, embora existam duas:

```text
NAME                NAMESPACE    PROJECT  STATUS  HEALTH   SYNCPOLICY
argocd/vendas-loja  vendas-loja  vendas   Synced  Healthy  Manual
```

Ao tentar apagar:

```text
permission denied: applications, delete, vendas/vendas-loja, sub: ana
```

E ao pedir a `vitrine`, de outro projeto, a resposta é só `permission denied`. Ele nem confirma se a aplicação existe.

## Token para a pipeline

Um projeto pode ter papéis próprios, com token. É o jeito indicado para o CI:

```bash
argocd proj role create vendas pipeline
argocd proj role add-policy vendas pipeline --action sync --permission allow --object vendas-loja
argocd proj role create-token vendas pipeline --expires-in 24h --token-only
```

O token sai com uma única regra: sincronizar `vendas-loja`. A pipeline o recebe na variável `ARGOCD_AUTH_TOKEN`.

> [!sim] Comece por ver e sincronizar
>
> Essas duas ações resolvem o dia a dia. Mudança de verdade passa pelo Git, onde há revisão.

> [!nao] Dar update e override a todos
>
> Quem pode editar a aplicação pode apontá-la para outro repositório. Quem tem `override` sincroniza arquivos do próprio computador. Os dois pulam o Git.

> [!atencao] Duas pegadinhas da versão 3
>
> Permissão de `update` ou `delete` na aplicação **não** vale mais para os recursos dentro dela: para apagar só pods, a ação é `delete/*/Pod/*/*`. E o que está em `policy.default` não pode ser negado depois: ele soma sempre. Por isso, o padrão deve ser o mínimo.
