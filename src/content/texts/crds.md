> [!analogia] O formulário novo
>
> O **CRD** é um formulário novo na repartição: "Pedido de Site". Agora dá para preencher e arquivar. Mas, sem um **funcionário** que leia, o papel fica na gaveta. O funcionário é o [operator](/conceitos/operators).

```animacao
formulario-novo
```

## Criar o tipo

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: sites.loja.exemplo.com         # plural.grupo
spec:
  group: loja.exemplo.com
  scope: Namespaced
  names:
    kind: Site
    plural: sites
    singular: site
    shortNames: [st]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - { name: Dominio, type: string, jsonPath: .spec.dominio }
        - { name: Pronto, type: string, jsonPath: .status.pronto }
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [dominio, imagem]
              properties:
                dominio: { type: string, format: hostname }
                imagem: { type: string }
                replicas: { type: integer, minimum: 1, maximum: 10, default: 2 }
              x-kubernetes-validations:
                - rule: "!self.imagem.endsWith(':latest')"
                  message: "Diga a versão da imagem."
            status:
              type: object
              properties:
                pronto: { type: string }
```

## Usar

```yaml
apiVersion: loja.exemplo.com/v1alpha1
kind: Site
metadata:
  name: vitrine
  namespace: loja
spec:
  dominio: vitrine.exemplo.com
  imagem: ghcr.io/loja/vitrine:2.0.0
```

```bash
kubectl get sites -A
kubectl explain site.spec
```

> [!nao] `kubectl delete crd`
>
> Apaga **todos** os objetos daquele tipo, em todos os namespaces. No caso de um banco com operator, pode levar os bancos.

> [!atencao] Precisa mesmo de um tipo novo?
>
> Se um chart resolve, use um chart. CRD é uma API: tem versão, documentação e usuários para sempre.
