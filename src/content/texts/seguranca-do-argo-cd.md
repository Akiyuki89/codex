> [!definicao]
>
> Proteger o Argo CD é cuidar de **quem consegue mandar nele**: pela tela, pelo repositório ou pelo próprio cluster. Ele tem poder para criar e apagar quase tudo, então cada uma dessas entradas é uma porta do cluster.

> [!analogia] O chaveiro do prédio
>
> O zelador guarda uma chave-mestra. Você pode trocar a fechadura de cada apartamento por uma melhor. Mas, se o quadro de chaves fica aberto no corredor, nada disso adianta. O Argo CD é esse quadro. Primeiro tranque o quadro. Depois, dê ao zelador uma chave por andar em vez da mestra.

```animacao
quadro-de-chaves-argocd
```

## O tamanho do poder

Olhe a permissão do controlador numa instalação padrão:

```bash
kubectl get clusterrole argocd-application-controller -o yaml
```

```yaml
rules:
  - apiGroups: ["*"]
    resources: ["*"]
    verbs: ["*"]
  - nonResourceURLs: ["*"]
    verbs: ["*"]
```

Tudo, em tudo. Faz sentido: ele precisa criar o que você pedir. E explica por que as portas abaixo importam.

## As cinco portas

**1. A tela.** Não a exponha na internet aberta. Deixe-a atrás da rede da empresa ou de uma VPN, com HTTPS, [SSO](/conceitos/usuarios-e-sso-no-argo-cd) e o `admin` desligado.

**2. O repositório.** Quem consegue juntar um commit na `main` manda no cluster. Exija revisão, proteja a branch e limite quem aprova a pasta de produção.

**3. Os projetos.** Um [AppProject](/conceitos/appproject) por time, e o `default` trancado.

**4. O namespace `argocd`.** Nele ficam as credenciais dos repositórios e dos outros clusters. Quem lê os Secrets dali tem as chaves de tudo. Poucas pessoas, e nenhuma aplicação comum rodando ao lado.

**5. Os segredos.** Não passe senhas por dentro dele. O que o Argo CD renderiza fica no cache, em texto. Veja [Segredos no GitOps](/conceitos/segredos-no-gitops).

## Uma chave por andar

Desde a versão 3.5, em fase beta, existe a ***impersonation*** (agir em nome de outro). Em vez de usar a conta poderosa, o Argo CD sincroniza **como** uma conta de serviço que você escolheu para o projeto.

Ligue em `argocd-cm`:

```yaml argocd-cm.yaml
data:
  application.sync.impersonation.enabled: "true"
```

Crie a conta, só com o necessário:

```yaml entregador.yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: entregador
  namespace: vendas-loja
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: entregador
  namespace: vendas-loja
rules:
  - apiGroups: ["", apps]
    resources: [namespaces, services, deployments]
    verbs: [get, list, watch, create, update, patch, delete]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: entregador
  namespace: vendas-loja
subjects:
  - kind: ServiceAccount
    name: entregador
    namespace: vendas-loja
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: entregador
```

E diga ao projeto qual conta usar:

```yaml projeto-vendas.yaml
spec:
  destinationServiceAccounts:
    - server: https://kubernetes.default.svc
      namespace: vendas-*
      defaultServiceAccount: entregador
```

Se faltar a conta para aquele destino, ele não volta para a chave-mestra. Ele para:

```text
Phase:    Error
Message:  no matching service account found for destination server
          https://kubernetes.default.svc and namespace vendas-loja
```

E, se a conta existir sem a permissão, quem nega é o próprio Kubernetes:

```text
namespaces "vendas-loja" is forbidden: User "system:serviceaccount:vendas-loja:entregador"
cannot get resource "namespaces" in API group "" in the namespace "vendas-loja"
```

Esse segundo erro vem de uma pegadinha: com a opção `CreateNamespace=true`, a conta também precisa **ler** o namespace. Por isso `namespaces` está na lista acima.

## Lista de conferência

- [ ] Tela só na rede interna, com HTTPS e SSO.
- [ ] `admin` desligado e papel padrão sem poder.
- [ ] Branch protegida, com revisão, no repositório de entregas.
- [ ] Credenciais de repositório só de leitura.
- [ ] `default` trancado e nenhum projeto com destino `argocd`.
- [ ] Versão com suporte. Veja [Backup e atualização](/conceitos/backup-e-atualizacao-do-argo-cd).

> [!sim] Fechar nessa ordem
>
> Tela e repositório primeiro, porque são as portas que alguém de fora alcança. A impersonation vem por último, quando os projetos já estão separados.

> [!nao] Confiar que ninguém conhece o endereço
>
> Endereço escondido não é tranca. Há robôs varrendo a internet em busca de painéis abertos.

> [!atencao] O CI não precisa da chave do cluster
>
> Este é um ganho que costuma passar batido. No modelo de empurrar, a pipeline guarda uma credencial de produção. Com o Argo CD, ela só escreve no Git. Se alguém invadir o CI, ainda terá de passar pela revisão do *pull request*.
