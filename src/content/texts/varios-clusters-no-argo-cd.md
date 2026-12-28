> [!definicao]
>
> O Argo CD pode entregar em **outros clusters** além daquele em que está instalado. Cada um é **cadastrado** com um endereço e uma credencial.

> [!analogia] O síndico de três prédios
>
> Um síndico cuida de três prédios da rua. Ele tem uma mesa só, com um painel, e um molho com a chave de cada portaria. É cômodo: tudo se vê da mesma mesa. É arriscado: quem levar o molho entra nos três.

```animacao
sindico-de-tres-predios-argocd
```

## Cadastrar

O comando usa um **contexto** do seu kubeconfig, o mesmo que aparece em `kubectl config get-contexts`:

```bash
argocd cluster add contexto-producao --name producao --label ambiente=producao --label regiao=sul
```

```text
ServiceAccount "argocd-manager" created in namespace "kube-system"
ClusterRole "argocd-manager-role" created
ClusterRoleBinding "argocd-manager-role-binding" created
Created bearer token secret "argocd-manager-long-lived-token" for ServiceAccount "argocd-manager"
Cluster 'https://codex-argocd-control-plane:6443' added
```

Ele criou, **no cluster de destino**, uma conta com poder total. E guardou a chave dela **no Argo CD**.

```bash
argocd cluster list
```

```text
SERVER                                   NAME        VERSION  STATUS
https://codex-argocd-control-plane:6443  producao    v1.37.0  Successful
https://kubernetes.default.svc           in-cluster  v1.37.0  Successful
```

O `in-cluster` é a própria casa, e já vem pronto.

## Entregar lá

Na aplicação, use o nome no destino:

```yaml
destination:
  name: producao
  namespace: loja
```

`name` ou `server`, nunca os dois. O nome é mais legível, e sobrevive a uma troca de endereço.

## O cadastro é um Secret

```bash
kubectl get secret -n argocd -l argocd.argoproj.io/secret-type=cluster --show-labels
```

Dentro dele há `name`, `server` e `config`, que guarda a credencial. Os rótulos `ambiente` e `regiao` são seus, e é por eles que o [gerador de clusters](/conceitos/geradores-do-applicationset) escolhe onde entregar.

Você também pode criar esse Secret por arquivo. Como ele tem credencial, trate-o como [segredo](/conceitos/segredos-no-gitops). Em nuvem, prefira a identidade do provedor a um token fixo.

## Um central ou um por cluster

| | Um Argo CD central | Um em cada cluster |
| --- | --- | --- |
| Ver tudo numa tela | sim | não |
| Manter e atualizar | um | vários |
| Se ele cair | ninguém recebe mudança nova | só aquele cluster para |
| Se for invadido | todos os clusters expostos | um cluster exposto |
| Rede | precisa alcançar todas as APIs | não precisa sair |

Em qualquer dos dois, se o Argo CD parar, **as aplicações continuam de pé**. O que para é a entrega.

Um meio-termo comum: um central para teste, e outro separado para produção.

> [!sim] Comece com um só
>
> Poucos clusters e um time: um central resolve. Separe quando a segurança ou a rede pedir.

> [!nao] Reusar a chave do seu usuário
>
> O cadastro deve ter conta própria. Se for a sua, o dia em que você trocar de senha derruba os deploys.

> [!atencao] Tirar o cadastro não limpa o cluster
>
> `argocd cluster rm` apaga o cadastro no Argo CD. Apague antes as aplicações que entregam ali. Se o cluster sair primeiro, elas ficam presas tentando limpar um lugar que ninguém mais alcança. E confira a conta `argocd-manager` no destino. No nosso teste, o cadastro saiu, mas a conta com poder total ficou lá, porque o comando não achou um contexto com o nome do cluster.
