> [!definicao]
>
> O **Argo CD** é um programa que mora **dentro do cluster Kubernetes**. Ele lê num repositório Git como o sistema **deveria** estar, olha como ele **está** e aproxima um do outro.

> [!analogia] O decorador com a foto da revista
>
> Você contrata um decorador e entrega a ele uma **foto** da sala ideal. Ele olha a foto, olha a sala e arruma. Alguém trocou o sofá de lugar? Ele percebe. Você quer outra sala? Não mexa nos móveis: **troque a foto**. No Argo CD, a foto é o Git, a sala é o cluster e o decorador nunca vai embora.

```animacao
decorador-com-a-foto-argocd
```

## O problema que ele resolve

Sem ele, publicar costuma ser alguém rodando `kubectl apply` do próprio computador. Funciona, até aparecerem estas perguntas:

- **O que está no ar agora?** Só o cluster sabe.
- **Quem mudou, e por quê?** Ninguém anotou.
- **Como volto para ontem?** Depende da memória de alguém.
- **O arquivo do repositório é o que está rodando?** Talvez.

Com o Argo CD, as quatro respostas estão no histórico do Git.

## O ciclo, em quatro passos

**Do commit ao cluster**

```fluxo
Você muda um arquivo e envia para o Git
O Argo CD percebe o commit novo
Ele compara o arquivo com o que está rodando
Ele aplica a diferença e acompanha até ficar saudável
```

O nome técnico desse vaivém é **reconciliação** (*reconciliation*): comparar o desejado com o real, e repetir para sempre.

## Um gostinho de como é

O pedido ao Argo CD também é um arquivo YAML. Você vai escrever este daqui a pouco:

```yaml vitrine.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: vitrine
  namespace: argocd
spec:
  project: default
  source:                                          # a foto
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: vitrine
  destination:                                     # a sala
    server: https://kubernetes.default.svc
    namespace: loja
```

Leia assim: “deixe o namespace `loja` igual à pasta `vitrine` do repositório `entregas`”.

## O que ele faz e o que não faz

| Tarefa | Quem faz |
| --- | --- |
| Rodar testes | O CI, como o [GitHub Actions](/conceitos/o-que-e-github-actions) |
| Construir e guardar a imagem | O CI e o [registry](/conceitos/escolher-um-registry) |
| Dizer qual versão deve rodar | Um commit no Git |
| **Levar isso ao cluster e manter assim** | **O Argo CD** |
| Criar o cluster, a rede, o banco na nuvem | Terraform e parentes |

A primeira metade é a **integração contínua** (CI). A segunda é a **entrega contínua** (CD). O “CD” do nome vem daí.

## Quando usar

> [!sim] Vale a pena
>
> Você já usa Kubernetes, tem mais de uma aplicação ou mais de um ambiente e quer saber quem publicou o quê.

> [!nao] Ainda não
>
> Você não usa Kubernetes. O Argo CD só fala com clusters. Para um site num servidor só, um [deploy com GitHub Actions](/conceitos/deploy-com-github-actions) basta.

## O erro comum

Instalar o Argo CD e continuar corrigindo coisas com `kubectl edit`. A sala muda, a foto não. Mais cedo ou mais tarde, o decorador põe tudo de volta, e a sua correção some.

> [!atencao] Argo é uma família
>
> Existem quatro projetos irmãos, com nomes parecidos: **Argo CD** (entrega), **Argo Rollouts** (publicação aos poucos), **Argo Workflows** (tarefas em sequência) e **Argo Events** (reagir a eventos). Cada um se instala separado. Esta trilha é sobre o primeiro, com um módulo para o [Argo Rollouts](/conceitos/argo-rollouts).
