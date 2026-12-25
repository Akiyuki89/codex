> [!analogia] O regulamento do condomínio
>
> Escrito, igual para todos, e aplicado pelo porteiro. Melhor do que o síndico lembrando cada um, um por um.

```ramos
Qual usar?
Uma regra que cabe em uma expressão: ValidatingAdmissionPolicy, que já vem
Gerar recursos, relatórios, assinatura de imagem: Kyverno
A empresa já usa OPA e Rego: Gatekeeper
```

## Um exemplo com Kyverno

```yaml
apiVersion: policies.kyverno.io/v1
kind: ValidatingPolicy
metadata:
  name: exige-dono
spec:
  validationActions: [Audit]         # primeiro só observa
  matchConstraints:
    resourceRules:
      - apiGroups: [apps]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [deployments]
  validations:
    - expression: "has(object.metadata.labels) && 'time' in object.metadata.labels"
      message: "Todo Deployment precisa da label time."
```

> [!atencao] `ClusterPolicy` está de saída
>
> É o tipo que quase todo exemplo usa. Nas versões atuais do Kyverno está descontinuado, e o lugar dele é dos tipos do grupo `policies.kyverno.io`.

## Regras que valem a pena

- [ ] Imagem só do seu registry, com versão.
- [ ] Todo container com `requests` e limite de memória.
- [ ] Uma label dizendo quem é o dono.
- [ ] Nada de `hostPath` nem `privileged`.
- [ ] Um único serviço pode criar `LoadBalancer`.

> [!dominio]
>
> A melhor regra **ensina**. "Negado" gera um chamado. "Falta a label `time`; veja o exemplo em…" se resolve sozinho.

> [!sim] Descubra antes do cluster
>
> Rode as mesmas regras no CI, com `kyverno apply` ou `gator test`. O erro aparece no pull request, e não no deploy.
