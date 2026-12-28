> [!definicao]
>
> **Promover** é levar uma versão já aprovada num ambiente para o próximo. No GitOps, isso é **um commit** que muda a versão na pasta do ambiente seguinte.

> [!analogia] A prova do vestido
>
> A noiva provou **este** vestido e aprovou. No dia, você entrega **este** vestido. Não manda costurar outro “igualzinho”, nem pega um do cabide que tem a mesma etiqueta. O digest é a costura única daquele vestido.

```animacao
prova-do-vestido-argocd
```

## Tag é etiqueta, digest é impressão digital

`podinfo:7.1.0` é uma **tag**: um nome que alguém pode colar em outra imagem amanhã. `podinfo@sha256:74e7…` é o **digest**: uma conta feita sobre o conteúdo. Mudou um byte, muda o digest. A história completa está em [Tags e digests](/conceitos/tags-e-digests).

## O caminho

**De teste a produção**

```fluxo
O CI constrói a imagem uma vez e anota o digest
O CI grava o digest na pasta de teste
O Argo CD entrega em teste
Alguém confere, ou um teste automático confere
Um pull request copia o mesmo digest para produção
Revisão, merge, e o Argo CD entrega
```

Em teste, o passo do CI é este:

```bash
cd loja/teste
kustomize edit set image ghcr.io/stefanprodan/podinfo@sha256:74e709ee61beea900601e7ac55e3c5fc3e864ba11b853c4264aa4cbb6087429e
```

## O script de promoção

Ele lê o que está em teste, e grava igual em produção:

```bash promover.sh
#!/usr/bin/env bash
set -euo pipefail

imagem=ghcr.io/stefanprodan/podinfo
digest=$(kustomize build loja/teste | grep -oE "$imagem@sha256:[0-9a-f]{64}" | sort -u | cut -d@ -f2)

git switch -c "promover-${digest:7:8}"
(cd loja/producao && kustomize edit set image "$imagem@$digest")
git commit -am "Promove ${digest:7:8} para produção"
git push -u origin HEAD
```

A pessoa que revisa lê **uma linha**:

```diff
 images:
-- digest: sha256:c65807f0db417acb213e4e982c1be730f93a58f34a06ff5115c81b0fc0fa8ddf
+- digest: sha256:74e709ee61beea900601e7ac55e3c5fc3e864ba11b853c4264aa4cbb6087429e
   name: ghcr.io/stefanprodan/podinfo
```

Juntou, e a produção passa a rodar o mesmo digest do teste:

```bash
kubectl get deploy vitrine -n loja-producao -o jsonpath='{.spec.template.spec.containers[0].image}'
```

```text
ghcr.io/stefanprodan/podinfo@sha256:74e709ee61beea900601e7ac55e3c5fc3e864ba11b853c4264aa4cbb6087429e
```

## Um erro de verdade

A primeira versão desse script pegava a palavra errada do arquivo e gravou `digest: 'digest:'`. O commit entrou, e o Argo CD obedeceu:

```text
Sync Status:        Synced to main (08cd680)
Health Status:      Progressing

vitrine-5cf9c46858-j9xln   0/1     InvalidImageName   0          32s
vitrine-7cb89cf4f6-9dqb8   1/1     Running            0          57s
vitrine-7cb89cf4f6-pt69m   1/1     Running            0          57s
```

As cópias antigas seguraram o site, porque o Deployment só troca quando a nova fica pronta. Mas repare: `Synced`. O Argo CD garante que o cluster é **igual ao Git**. Ele não garante que o Git está certo. Por isso, a conferência vem antes do merge.

## Conferir no pull request

Faça o CI do repositório de entregas montar cada ambiente. Se a montagem falhar, o *merge* não acontece:

```bash conferir.sh
#!/usr/bin/env bash
set -euo pipefail

for ambiente in teste producao; do
  kustomize build "loja/$ambiente" > "/tmp/$ambiente.yaml"
  if ! grep -qE 'image: .+@sha256:[0-9a-f]{64}$' "/tmp/$ambiente.yaml"; then
    echo "$ambiente: imagem sem digest válido"
    exit 1
  fi
  echo "$ambiente: ok"
done
```

```text
teste: ok
producao: ok
```

Com o erro acima, ele teria parado em `producao: imagem sem digest válido`.

> [!sim] Uma construção, muitos ambientes
>
> O que muda de um para outro é configuração: endereço, cópias, credenciais. A imagem é a mesma.

> [!nao] Construir de novo para produção
>
> Mesmo código, outro dia: a imagem base mudou, uma dependência mudou. Você publicaria algo que ninguém testou.

> [!atencao] Banco de dados não se promove copiando
>
> Se a versão nova muda o banco, a antiga precisa continuar funcionando com ele, para você poder voltar. Some primeiro, remova depois, em publicações separadas. Veja [Migrations no Kubernetes](/conceitos/migrations-no-kubernetes).
