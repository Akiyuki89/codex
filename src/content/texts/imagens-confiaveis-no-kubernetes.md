> [!analogia] A cozinha do hospital
>
> Só entra comida do fornecedor aprovado (**registry**), com lacre (**assinatura**) e com a lista de ingredientes (**SBOM**). E, quando sai um recall, alguém precisa saber **quem já comeu**.

```fluxo
O CI constrói e varre
Assina o digest
O cluster confere a assinatura
O pod roda
O que está no ar é varrido todo dia
```

## Verificar na entrada

```yaml
apiVersion: policies.kyverno.io/v1
kind: ImageValidatingPolicy
metadata:
  name: so-assinadas
spec:
  validationActions: [Deny]
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: [v1]
        operations: [CREATE]
        resources: [pods]
  matchImageReferences:
    - glob: ghcr.io/loja/*
  attestors:
    - name: ci
      cosign:
        keyless:
          identities:
            - issuer: https://token.actions.githubusercontent.com
              subjectRegExp: https://github.com/loja/.+
  validations:
    - expression: >-
        images.containers.map(i,
        verifyImageSignatures(i, [attestors.ci])).all(e, e > 0)
      message: "Imagem sem a assinatura do nosso CI."
```

Como assinar está em [assinar imagens](/conceitos/assinar-imagens).

## imagePullPolicy

| Valor | Faz |
| --- | --- |
| **IfNotPresent** | Baixa só se não tiver. O padrão com versão |
| **Always** | Pergunta ao registry toda vez. O padrão com `latest` |
| **Never** | Só usa a que já está na máquina |

> [!atencao] O recall
>
> Hoje a imagem está limpa. Semana que vem descobrem uma falha nela. Só quem varre **o cluster**, e não apenas o CI, fica sabendo.
