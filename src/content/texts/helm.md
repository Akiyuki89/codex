> [!analogia] O móvel na caixa
>
> O **chart** é a caixa, com peças e manual. Os **values** são as escolhas: cor e tamanho. A **release** é o móvel **montado na sua sala**. Da mesma caixa saem vários, um em cada sala.

```animacao
caixa-e-moveis
```

## Usar um chart pronto

```bash
helm show values oci://quay.io/jetstack/charts/cert-manager > opcoes.yaml
helm upgrade --install cert-manager oci://quay.io/jetstack/charts/cert-manager \
  --version v1.22.0 --namespace cert-manager --create-namespace \
  --set crds.enabled=true --wait --timeout 5m
```

- **`--version`:** sempre. Sem ela, você instala o que saiu hoje.
- **`upgrade --install`:** instala, ou atualiza se já existe.
- **`--wait`:** espera ficar pronto.

## O dia a dia

```bash
helm list -A
helm status loja -n loja
helm history loja -n loja
helm rollback loja 3 -n loja --wait
helm get values loja -n loja          # o que foi escolhido
helm get manifest loja -n loja        # o que foi aplicado
helm uninstall loja -n loja
```

> [!atencao] O Helm 4 mudou nomes
>
> | Antes | Agora |
> | --- | --- |
> | `--atomic` | `--rollback-on-failure` |
> | `--force` | `--force-replace` |
>
> Os charts continuam funcionando sem mudança.

> [!nao] Mudar com `kubectl edit` o que o Helm instalou
>
> No próximo `upgrade`, a mudança some, ou dá conflito. Mude nos values.

> [!atencao] CRDs na pasta `crds/`
>
> O Helm instala na primeira vez e **nunca mais atualiza**. Leia as notas da versão antes de cada upgrade.
