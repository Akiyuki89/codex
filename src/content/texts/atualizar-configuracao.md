> [!analogia]
>
> Você trocou o cardápio na parede, mas os garçons decoraram o antigo quando chegaram. Só quem entra no próximo turno lê o novo.

## Por tipo de uso

| Como usa | Quando muda |
| --- | --- |
| `env`, `envFrom` | Só em pod novo |
| Volume | Em até um ou dois minutos |
| Volume com `subPath` | **Nunca**, até recriar |

## Jeito 1: reiniciar na mão

```bash
kubectl rollout restart deployment/api
```

Funciona, mas depende de alguém lembrar. E o `rollout undo` não traz a configuração antiga.

## Jeito 2: o hash na annotation

O molde do pod muda junto com a configuração, e isso dispara o rollout. No Helm:

```yaml
spec:
  template:
    metadata:
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
```

## Jeito 3: um nome por versão

O `configMapGenerator` do [Kustomize](/conceitos/kustomize) cria `api-config-7h2k9d`, com o hash no nome, e atualiza quem usa.

> [!sim] É o melhor dos três
>
> A troca é gradual, e voltar a versão volta a configuração **junto**, porque o ConfigMap antigo ainda existe.

> [!dominio]
>
> Configuração também derruba produção. Trate a mudança como um deploy: revisada, gradual e com volta.

Se o ConfigMap não vai mudar nunca, marque `immutable: true`. Evita edição por acidente e alivia a API em clusters grandes.
