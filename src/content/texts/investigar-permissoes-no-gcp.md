> [!definicao]
>
> Um erro **403** quer dizer "sei quem você é, e você não pode". O Google Cloud tem ferramentas para responder as duas perguntas que importam: **por que este não pode?** e **quem mais pode?**

> [!analogia] O porteiro com a prancheta
>
> O porteiro barrou. Você pode dar a chave mestra para acabar com a discussão, ou **pedir para ver a prancheta**: o nome está escrito errado? O crachá é de outro prédio? Quase sempre é isso.

```animacao
porteiro-e-prancheta
```

## Leia a mensagem inteira

```text
ERROR: (gcloud.run.services.describe) PERMISSION_DENIED:
Permission 'run.services.get' denied on resource
'projects/loja-prod/locations/southamerica-east1/services/api'
```

Ela traz as duas pistas: **a permissão** que falta e **o recurso** exato. Falta a terceira: **quem** pediu.

## O roteiro

**Resolver um 403**

```fluxo
Descobrir com qual identidade a chamada foi feita
Conferir se o projeto é o certo
Rodar o Troubleshooter com a permissão da mensagem
Dar o menor papel que a contém, no nível mais baixo
Esperar uns minutos e testar de novo
```

```bash
# 1. quem sou eu, neste terminal?
gcloud auth list
gcloud config get project

# 2. esta conta pode fazer isto aqui? por quê?
gcloud policy-intelligence troubleshoot-policy iam \
  //cloudresourcemanager.googleapis.com/projects/loja-prod \
  --principal-email=loja-api@loja-prod.iam.gserviceaccount.com \
  --permission=run.services.get

# 3. quais papéis predefinidos têm essa permissão?
gcloud iam roles list --filter="includedPermissions:run.services.get" --format="value(name)"
```

> [!atencao] Às vezes o erro mente de propósito
>
> Alguns serviços respondem **404** quando você não tem acesso, para não confirmar que o recurso existe. Um "não encontrado" inexplicável pode ser falta de permissão.

## Quem consegue ler este dado?

O **Policy Analyzer** faz a pergunta ao contrário, e procura também dentro de grupos e nas permissões herdadas:

```bash
gcloud asset analyze-iam-policy \
  --organization=123456789012 \
  --full-resource-name="//storage.googleapis.com/loja-prod-notas" \
  --permissions="storage.objects.get" \
  --expand-groups
```

É a consulta certa antes de uma auditoria, ou no dia seguinte a uma demissão.

## Permissão que ninguém usa

```bash
# papéis maiores do que o necessário, com a sugestão de troca
gcloud recommender recommendations list \
  --project=loja-prod \
  --location=global \
  --recommender=google.iam.policy.Recommender
```

## Não é IAM

Nem todo 403 vem do IAM. Outros suspeitos:

| Sintoma | Causa provável |
| --- | --- |
| "Request is prohibited by organization's policy" com `vpcServiceControls` | [VPC Service Controls](/conceitos/vpc-service-controls) |
| "Constraint … violated" | [Organization Policy](/conceitos/organization-policy) |
| "API has not been used in project" | A API está desligada |
| Página de login no lugar da API | [Identity-Aware Proxy](/conceitos/identity-aware-proxy) na frente |

> [!nao] Dar Owner para ver se era permissão
>
> Se funcionar, você sabe o que já sabia, e o Owner **fica lá**. Descubra a permissão exata: leva cinco minutos.
