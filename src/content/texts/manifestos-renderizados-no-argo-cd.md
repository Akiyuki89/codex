> [!definicao]
>
> No padrão de **manifestos renderizados** (*rendered manifests*), o Git guarda também o **YAML final**, já montado pelo Helm ou pelo Kustomize. O Argo CD aplica esse resultado, sem montar nada na hora.

> [!analogia] A maquete e a planta
>
> O arquiteto muda **um número** na planta: a altura do pé-direito. Só quem entende de planta percebe que a escada não encaixa mais. Se ele trouxer a **maquete** refeita, qualquer pessoa vê. A planta é o Helm. A maquete é o manifesto pronto. Revise a maquete.

```animacao
planta-e-maquete-argocd
```

## O que se ganha

| | Só a receita no Git | Receita e resultado |
| --- | --- | --- |
| **O *pull request* mostra** | `newTag: 7.1.0` | Cada recurso que muda |
| **Trocar a versão do Helm** | Pode mudar o resultado sem aviso | O resultado está congelado |
| **Auditoria** | “O que o chart gerou naquele dia?” | Está escrito |
| **Custo** | Nenhum | Mais um ramo e mais uma peça |

## Do jeito manual

Não precisa de ferramenta nova. O CI roda e grava:

```bash
kubectl kustomize loja/producao > prontos/producao/manifesto.yaml
```

A `Application` aponta para `prontos/producao`. Para muitos times, isso já basta.

## Com o Source Hydrator

O Argo CD tem um componente que faz esse trabalho. Está em **beta** desde a 3.5: funciona bem, e detalhes ainda podem mudar. A palavra “hidratar” vem de comida desidratada: você junta água e ela vira o prato.

Instale a versão com ele e reinicie as peças que leem a configuração:

```bash
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install-with-hydrator.yaml
kubectl rollout restart -n argocd deploy/argocd-server statefulset/argocd-application-controller
```

Ele vai **escrever** no Git. Precisa de uma credencial separada da de leitura:

```yaml entregas-escrita.yaml
apiVersion: v1
kind: Secret
metadata:
  name: entregas-escrita
  namespace: argocd
  labels:
    argocd.argoproj.io/secret-type: repository-write
stringData:
  type: git
  url: http://gitea.git.svc/loja/entregas.git
  username: loja
  password: segredo123
```

No lugar de `source`, a `Application` ganha `sourceHydrator`:

```yaml vitrine-pronta.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine-pronta
  namespace: argocd
spec:
  project: default
  sourceHydrator:
    drySource:                                  # a planta
      repoURL: http://gitea.git.svc/loja/entregas.git
      targetRevision: main
      path: loja/producao
    hydrateTo:                                  # a maquete, para revisar
      targetBranch: ambientes/producao-proxima
    syncSource:                                 # o que vai para o cluster
      targetBranch: ambientes/producao
      path: vitrine
  destination:
    server: https://kubernetes.default.svc
    namespace: vitrine-pronta
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
```

## O resultado no Git

Segundos depois, há dois ramos novos. No `producao-proxima`:

```text
.gitattributes
hydrator.metadata
vitrine/README.md
vitrine/hydrator.metadata
vitrine/manifest.yaml
```

Troque `newTag` para `7.1.0` no `main`. A diferença entre o ramo atual e o próximo é a maquete refeita:

```bash
git fetch
git diff origin/ambientes/producao origin/ambientes/producao-proxima -- vitrine/manifest.yaml
```

```diff
         app: vitrine
     spec:
       containers:
-        - image: ghcr.io/stefanprodan/podinfo:7.0.0
+        - image: ghcr.io/stefanprodan/podinfo:7.1.0
           name: vitrine
```

Nada foi ao cluster ainda. Você abre um *pull request* de `producao-proxima` para `producao`, alguém revisa, e o *merge* publica. O Argo CD grava o ramo; **abrir o *pull request* é com você** ou com o seu CI.

Não quer essa parada? Tire o bloco `hydrateTo`, e ele escreve direto no ramo final.

> [!sim] Quando vale
>
> Charts grandes, produção regulada, muitos times mexendo na mesma base.

> [!nao] Quando é demais
>
> Três serviços em YAML puro. O que você escreve já é o resultado.

> [!atencao] Não renderize segredos
>
> Se o seu Helm coloca uma senha no resultado, ela vai parar no Git, em texto, num ramo que todo mundo lê. Resolva [os segredos](/conceitos/segredos-no-gitops) antes de adotar este padrão.
