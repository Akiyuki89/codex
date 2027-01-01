> [!definicao]
>
> O **ztunnel** ("zero trust tunnel") é o proxy de **camada 4** do modo ambient. Roda **um por máquina** do cluster e cuida da cifra, da identidade e das permissões por serviço de todos os pods dali.

> [!analogia] O túnel do banco no shopping
>
> O dinheiro das lojas não passa pelo corredor. Cada loja entrega no **guichê do andar**, e dali ele segue por um túnel fechado até o outro lado. O guichê confere o crachá de quem entrega e anota o peso do malote. Ele **não abre** o malote.

```animacao
tunel-do-banco-istio
```

## Onde ele está

```bash
kubectl get daemonset ztunnel -n istio-system
```

```text saída
NAME      DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE   NODE SELECTOR            AG
ztunnel   1         1         1       1            1           kubernetes.io/os=linux   8m
```

Um **DaemonSet** garante uma cópia em cada máquina. Se o cluster ganha uma máquina nova, ganha um ztunnel junto.

## O que ele faz e o que não faz

| Faz | Não faz |
| --- | --- |
| Cifra com mTLS | Ler caminho, método ou cabeçalho |
| Prova a identidade dos dois lados | Dividir por porcentagem |
| Permite ou nega por serviço de origem | Tentar de novo um erro 503 |
| Divide **ligações** entre as cópias | Dividir **pedidos** |
| Conta ligações e bytes | Contar códigos de resposta |

A coluna da direita é trabalho do [waypoint](/conceitos/waypoint).

## A identidade é a do pod

O ztunnel atende dezenas de pods, e cada um tem o próprio documento. Ele guarda um por **conta de serviço** e usa o certo para cada ligação:

```bash
istioctl ztunnel-config certificates
```

```text saída
CONTA                                         TIPO  ESTADO     VALIDO  VENCE
spiffe://cluster.local/ns/default/sa/frete    Leaf  Available  true    2027-01-01T16:36:42Z
spiffe://cluster.local/ns/default/sa/frete    Root  Available  true    2036-12-28T16:28:08Z
spiffe://cluster.local/ns/default/sa/pedidos  Leaf  Available  true    2027-01-01T16:36:42Z
spiffe://cluster.local/ns/default/sa/pedidos  Root  Available  true    2036-12-28T16:28:08Z
spiffe://cluster.local/ns/default/sa/site     Leaf  Available  true    2027-01-01T16:36:42Z
spiffe://cluster.local/ns/default/sa/site     Root  Available  true    2036-12-28T16:28:08Z
```

Uma máquina só recebe os documentos das contas que **rodam nela**. Se alguém tomar conta de uma máquina, leva as identidades dali, e não as do cluster inteiro.

## O registro de cada ligação

Ele escreve uma linha quando a ligação acaba:

```bash
kubectl logs -n istio-system daemonset/ztunnel | grep 'dst.service="frete' | tail -1
```

```text saída
2026-12-31T16:36:46.749079Z info access connection complete src.addr=10.244.0.99:35442 
src.workload="site-79977674f5-8zd7x" src.namespace="default" 
src.identity="spiffe://cluster.local/ns/default/sa/site" src.cluster="Kubernetes" dst.addr=10.244.0.100:15008 
dst.hbone_addr=10.244.0.100:5678 dst.service="frete.default.svc.cluster.local" 
dst.workload="frete-v1-58f9b5b999-2p728" dst.namespace="default" 
dst.identity="spiffe://cluster.local/ns/default/sa/frete" dst.cluster="Kubernetes" direction="outbound" 
bytes_sent=69 bytes_recv=170 duration="0ms"
```

Leia três pedaços: **src.identity** e **dst.identity** dizem quem são os dois lados, e **bytes** diz quanto passou. O caminho pedido não aparece: ele não leu.

**Uma ligação pelo ztunnel**

```fluxo
O pod do site abre a ligação
O ztunnel da máquina a recebe, dentro da rede do próprio pod
Escolhe uma cópia do frete
Abre o túnel cifrado com o ztunnel de lá
O outro lado confere quem é e entrega ao pod
```

> [!sim] Ele trabalha dentro da rede do pod
>
> Embora o programa rode fora, o ztunnel abre as suas escutas **na rede de cada pod**. Por isso nenhum trecho sem cifra passa de um pod a outro, nem dentro da mesma máquina.

> [!nao] Tratar o ztunnel como um pod qualquer
>
> Se ele cai, os pods daquela máquina ficam sem as ligações do mesh até ele voltar. Dê reserva de memória, prioridade alta e não o reinicie todo de uma vez.

> [!atencao] O guichê do andar
>
> Um por máquina, leve, cifra e confere o crachá sem abrir o malote. Resolve a maior exigência de segurança sem ninguém reiniciar programa.
