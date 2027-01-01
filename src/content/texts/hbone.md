> [!definicao]
>
> **HBONE** é o nome do túnel que ztunnels, waypoints e gateways usam entre si. A ligação do seu programa vai **dentro** de uma ligação HTTP/2 cifrada, na porta **15008**.

> [!analogia] Carta dentro do malote
>
> A empresa não manda cada carta pelo correio comum. Põe todas em um **malote lacrado**, com uma etiqueta: "da filial A para a filial B". Quem carrega vê o malote. As cartas, com os endereços originais, só reaparecem quando ele é **aberto**.

```animacao
carta-dentro-do-malote-istio
```

## As três peças

| Peça | Para que serve aqui |
| --- | --- |
| **mTLS** | Lacra e prova quem são as duas pontas |
| **HTTP/2** | Leva muitas ligações em uma só |
| **CONNECT** | O pedido "abra caminho até este endereço" |

Nenhuma foi inventada para o Istio. Por isso balanceadores e firewalls entendem o tráfego como TLS comum.

## Veja o malote na estrada

Um observador na rede do pod do frete mostra só **de onde, para onde e em que porta**:

```bash
ID=$(docker exec mesh-control-plane crictl ps --name '^frete$' -q | head -1)
PID=$(docker exec mesh-control-plane crictl inspect $ID | jq .info.pid)
docker exec mesh-control-plane nsenter -t $PID -n ss -Htnl
```

```text saída
LISTEN  *:15001
LISTEN  *:15006
LISTEN  *:15008
LISTEN  *:5678
LISTEN  127.0.0.1:15053
LISTEN  [::1]:15053
```

O frete escuta na **5678**. As portas 15001, 15006 e **15008** são do ztunnel, abertas dentro da rede do pod. E, durante uma chamada:

```bash
kubectl exec deploy/site -- sh -c 'curl -s frete >/dev/null; sleep 1' &
sleep 0.7
docker exec mesh-control-plane nsenter -t $PID -n ss -Htn state established | awk '{print $3, "<-", $4}'
```

```text saída
[::ffff:10.244.0.104]:15008 <- [::ffff:10.244.0.103]:34714
```

A chegada é na **15008**. Quem espiasse o caminho veria TLS nessa porta, e mais nada.

## Uma ligação, muitas conversas

Abrir um túnel custa um aperto de mãos. Como o HTTP/2 leva várias conversas na mesma ligação, o ztunnel **reaproveita** o túnel entre os mesmos dois lados. A primeira chamada paga; as seguintes, quase nada.

```ramos
Quem fala HBONE com quem?
Ztunnel com ztunnel -> Entre pods do ambient
Ztunnel com waypoint, nos dois sentidos -> Quando há camada 7
Gateway com ztunnel -> Entrada para pods do ambient
Sidecar com ztunnel -> Quando os dois modos se falam
```

> [!nao] Liberar só a porta do programa no firewall
>
> Entre máquinas, o que viaja é a **15008**. Uma regra que libera apenas a 5678 bloqueia tudo que está no mesh, e a mensagem é um genérico "connection reset". Veja [Ambient com NetworkPolicy](/conceitos/ambient-com-networkpolicy).

> [!atencao] Malote lacrado, uma porta
>
> HBONE embrulha a ligação do programa em HTTP/2 com mTLS, na 15008. Lembre dessa porta em todo firewall e em toda política de rede.
