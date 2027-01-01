> [!definicao]
>
> Atualizar com **canário** é subir o istiod novo **ao lado** do antigo e mudar os serviços aos poucos. Enquanto os dois existem, voltar atrás é um comando. O antigo só sai quando ninguém mais o usa.

> [!analogia] A ponte nova ao lado da velha
>
> Ninguém derruba a ponte velha para construir a nova no mesmo lugar. Constrói ao lado, passa **um carro** de teste, depois uma faixa, depois todas. Só então vem a demolição. Se a nova rangeu, o trânsito volta para a velha **no mesmo dia**.

```animacao
ponte-nova-ao-lado-istio
```

## O ponto de partida

Um cluster com a versão 1.32.1, como revisão, e a tag `prod`:

```bash
istioctl tag list
istioctl proxy-status
```

```text a tag, e quantos pods de cada namespace em cada versão
TAG     REVISION NAMESPACES
default 1-32-1   
prod    1-32-1   default,estoque

4 pods  default  1.32.1
4 pods  estoque  1.32.1
```

## Passo 1: verificar

```bash
istioctl experimental precheck --from-version 1.31
```

```text saída
✔ No issues found when checking the cluster. Istio is safe to install or upgrade!
  To get started, check out https://istio.io/latest/docs/setup/getting-started/.
```

Ele compara o que você usa com o que mudou entre as versões. Leia também as **notas da versão**, na parte "Upgrade Notes": é onde ficam as mudanças de comportamento.

## Passo 2: subir a nova, sem ninguém

```bash
istioctl install --set profile=minimal --set revision=1-32-2 -y
kubectl get pods -n istio-system
```

```text lado a lado
NAME                             READY   STATUS    RESTARTS   AGE
istiod-1-32-1-569b584bd6-mm6mr   1/1     Running   0          26s
istiod-1-32-2-f4c48cdc9-h679p    1/1     Running   0          2s

4 pods  default  1.32.1
4 pods  estoque  1.32.1
```

A nova está no ar, e nenhum pod mudou. Com duas revisões no cluster, pergunte a cada uma: `istioctl proxy-status --revision 1-32-2` mostra só quem está com a nova. A contagem acima soma as duas respostas.

## Passo 3: um namespace pequeno

```bash
istioctl tag set prod-teste --revision 1-32-2
kubectl label namespace estoque istio.io/rev=prod-teste --overwrite
kubectl rollout restart deployment -n estoque
```

```text o estoque mudou, o resto não
4 pods  default  1.32.1
4 pods  estoque  1.32.2

do default (1.32.1) para o estoque (1.32.2):
    100 200
```

As duas versões **conversam**: o mTLS funciona entre elas, porque as duas usam a mesma autoridade.

Fique alguns dias aqui. Compare erros e tempo com a semana anterior.

```ramos
Algo piorou no namespace de teste?
Não -> siga para o passo 4
Sim, e não sei por quê -> VOLTE: a etiqueta para prod, e rollout restart
Sim, e sei -> volte do mesmo jeito, conserte com calma
```

## Passo 4: todos

```bash
istioctl tag set prod --revision 1-32-2 --overwrite
kubectl rollout restart deployment -n default      # um namespace por vez
```

```text ninguém mais na antiga
4 pods  default  1.32.2
4 pods  estoque  1.32.2
```

Não se esqueça da tag `default`, e dos **gateways**, que também têm proxy e também precisam renascer.

## Passo 5: tirar a antiga

```bash
istioctl proxy-status --revision 1-32-1      # tem que vir vazio
istioctl uninstall --revision 1-32-1 -y
```

```text saída
NAME     CLUSTER     ISTIOD     VERSION     SUBSCRIBED TYPES
---
  Removed rbac.authorization.k8s.io/v1, Kind=ClusterRoleBinding/istiod-clusterrole-1-32-1-istio-system..
  Removed rbac.authorization.k8s.io/v1, Kind=ClusterRoleBinding/istiod-gateway-controller-1-32-1-istio-system..

✔ Uninstall complete
---
NAME                            READY   STATUS    RESTARTS   AGE
istiod-1-32-2-f4c48cdc9-h679p   1/1     Running   0          44s
```

## E no modo ambient?

O ztunnel é um por **máquina**, então não dá para ter duas versões lado a lado no mesmo nó. A documentação orienta: o istiod e os waypoints aceitam revisões; o ztunnel e o agente CNI são trocados no lugar, máquina por máquina.

**A atualização inteira**

```fluxo
precheck e notas da versão
Versão nova como revisão, sem ninguém usando
Um namespace pequeno, por alguns dias
A tag prod, e reinícios em ondas
proxy-status vazio na antiga: remova
```

> [!nao] Trocar versão e regras no mesmo dia
>
> Se der problema, você não sabe de quem é a culpa. Na semana da atualização, nenhuma regra nova. A versão é a única coisa que muda.

> [!atencao] Ao lado, aos poucos, com volta
>
> Revisão nova, um namespace, observar, girar a tag, reiniciar, remover a antiga. Em cada passo antes do último, voltar é um comando.
