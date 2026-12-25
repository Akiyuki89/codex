> [!analogia] A revista do aeroporto
>
> Documento conferido, passagem válida, e mesmo assim a mala passa no raio X. Alguns fiscais **põem uma etiqueta** (mutação). Outros só dizem **passa ou não passa** (validação).

```fluxo
Autenticação: quem é
Autorização: pode?
Mutação: completa ou altera
Validação: aceita ou recusa
Grava no etcd
```

## Uma regra, sem instalar nada

Estável desde a versão 1.30. A expressão é em **CEL**:

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: sem-latest
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [deployments]
  validations:
    - expression: >-
        object.spec.template.spec.containers.all(c,
        c.image.contains(':') && !c.image.endsWith(':latest'))
      message: "Diga a versão da imagem. Nada de latest."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: sem-latest
spec:
  policyName: sem-latest
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        ambiente: producao
```

```text
deployments.apps "api" is forbidden: ValidatingAdmissionPolicy 'sem-latest' with
binding 'sem-latest' denied request: Diga a versão da imagem. Nada de latest.
```

Comece com `validationActions: [Warn, Audit]`, veja quem quebraria, e só depois troque para `Deny`.

## Webhook

Quando a regra precisa consultar algo de fora, como a assinatura de uma imagem, a API chama um **serviço seu**.

> [!atencao] O webhook que derruba tudo
>
> Com `failurePolicy: Fail`, se o serviço dele cair, **ninguém cria nada**, nem o próprio pod dele. Deixe `kube-system` e o namespace dele de fora, com `timeoutSeconds` curto e duas réplicas.
