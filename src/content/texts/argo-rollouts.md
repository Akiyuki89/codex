> [!definicao]
>
> O **Argo Rollouts** é um programa que acrescenta ao Kubernetes o recurso **Rollout**: um Deployment com **entrega progressiva**, isto é, que libera a versão nova aos poucos e pode parar ou voltar no caminho.

> [!analogia] A panela de sopa
>
> Você temperou a sopa da festa. Pode despejar tudo nos cem pratos e torcer. Ou pode servir **uma colher**, provar, servir uma mesa, perguntar, e só então o salão. Se a colher estiver salgada, noventa e nove pessoas nem ficam sabendo.

```animacao
colher-de-sopa-argocd
```

## O que falta no Deployment

O Deployment já troca as cópias uma a uma e espera cada uma ficar pronta. Mas “pronta” quer dizer: respondeu ao teste de vida. Um programa pode ligar, responder ao teste e **errar a conta do carrinho**. O Deployment segue em frente até 100%.

| | Deployment | Rollout |
| --- | --- | --- |
| Troca gradual | sim | sim |
| Parar numa porcentagem e esperar | não | sim |
| Medir erros e decidir | não | sim |
| Testar a nova antes do público | não | sim |
| Voltar sozinho | não | sim, com análise |

## Instalar

```bash
kubectl create namespace argo-rollouts
kubectl apply -n argo-rollouts --server-side \
  -f https://github.com/argoproj/argo-rollouts/releases/download/v1.11.0/install.yaml
```

E o *plugin* do `kubectl`, que desenha o andamento:

```bash
curl -sLo kubectl-argo-rollouts \
  https://github.com/argoproj/argo-rollouts/releases/download/v1.11.0/kubectl-argo-rollouts-linux-amd64
chmod +x kubectl-argo-rollouts
sudo mv kubectl-argo-rollouts /usr/local/bin/
kubectl argo rollouts version
```

```text
kubectl-argo-rollouts: v1.11.0+4087e5c
```

## De Deployment para Rollout

Três mudanças no arquivo, e o resto fica igual:

```diff
-apiVersion: apps/v1
-kind: Deployment
+apiVersion: argoproj.io/v1alpha1
+kind: Rollout
 metadata:
   name: vitrine
 spec:
   replicas: 2
+  strategy:
+    canary:
+      steps:
+        - setWeight: 50
+        - pause: {}
```

A **primeira** publicação não tem etapas: não existe versão anterior com que comparar, então ele sobe tudo de uma vez. As etapas valem da segunda em diante.

Se a aplicação já atende gente, não troque de uma vez. Suba o Rollout **ao lado** do Deployment, confira, e só então remova o antigo.

## Junto com o Argo CD

Cada um cuida de uma parte:

**Quem faz o quê**

```fluxo
Você muda a imagem no Git
O Argo CD aplica o Rollout no cluster
O Argo Rollouts libera a versão aos poucos
O Argo CD mostra Suspended enquanto espera uma decisão
O Argo Rollouts termina, e o Argo CD mostra Healthy
```

O Argo CD já conhece o Rollout e sabe ler a saúde dele. `Suspended` ali não é defeito: é uma pausa que você pediu.

## Qual estratégia

| | Blue/green | Canary |
| --- | --- | --- |
| Como troca | tudo de uma vez, depois de testar | aos poucos |
| Quem vê a nova primeiro | quem você convidar | uma parte do público |
| Custo durante a troca | o dobro de cópias | um pouco mais |
| Duas versões atendendo juntas | não | sim |
| Bom para | sistema que não aceita duas versões | serviço com muito acesso |

> [!sim] Onde um erro custa caro
>
> Pagamento, login, página inicial. O trabalho de medir se paga ali.

> [!nao] Em tudo
>
> Uma tarefa que lê uma fila não tem tráfego para dividir. E ferramentas do cluster, como o próprio Argo CD, devem seguir com o Deployment delas.

> [!atencao] Publicações de minutos, não de semanas
>
> O Rollout foi feito para durar de minutos a poucas horas. Se chega a versão 3 com a 2 ainda pela metade, ele joga a 2 fora e recomeça comparando a 3 com a **1**. Para deixar uma novidade em teste por semanas, use uma chave liga e desliga dentro do programa.
