> [!definicao]
>
> O programa chama `http://frete` como sempre. Quem muda o caminho é o **Linux**: regras na rede do pod entregam cada ligação ao proxy, que olha o destino original e segue dali.

> [!analogia] O redirecionamento dos correios
>
> Você se mudou e pediu o **redirecionamento** das cartas. Quem escreve continua pondo o endereço antigo; o carteiro lê, vê o aviso e leva para outro lugar. Quem mandou **não ficou sabendo**, e o envelope ainda traz o endereço original.

```animacao
redirecionamento-dos-correios-istio
```

## Os números para guardar

| Porta no pod | Para que serve |
| --- | --- |
| **15001** | Entrada do que está **saindo** do pod |
| **15006** | Entrada do que está **chegando** |
| 15008 | Chegada pelo túnel do modo ambient |
| 15021 | "O proxy está pronto?" |
| 15000 | Janela de administração, só dentro do pod |
| 15020 | Medidas do proxy e do programa, juntas |
| 15090 | Medidas só do Envoy |

O número de usuário **1337** é o do proxy. O seu programa não pode usar nenhum desses números.

## Veja as regras

A rede de um pod é um espaço separado no Linux. No kind, dá para entrar nele a partir do contêiner que faz o papel de máquina:

```bash
ID=$(docker exec mesh-control-plane crictl ps --name '^site$' -q | head -1)
PID=$(docker exec mesh-control-plane crictl inspect $ID | jq .info.pid)
docker exec mesh-control-plane nsenter -t $PID -n iptables-save -t nat | grep -E '^-A'
```

```text saída
-A PREROUTING -p tcp -j ISTIO_INBOUND
-A OUTPUT -j ISTIO_OUTPUT
-A ISTIO_INBOUND -p tcp -m tcp --dport 15008 -j RETURN
-A ISTIO_INBOUND -p tcp -m tcp --dport 15020 -j RETURN
-A ISTIO_INBOUND -p tcp -m tcp --dport 15021 -j RETURN
-A ISTIO_INBOUND -p tcp -m tcp --dport 15090 -j RETURN
-A ISTIO_INBOUND -p tcp -j ISTIO_IN_REDIRECT
-A ISTIO_IN_REDIRECT -p tcp -j REDIRECT --to-ports 15006
-A ISTIO_OUTPUT -p tcp -m tcp --dport 15020 -j RETURN
-A ISTIO_OUTPUT -p udp -m udp --dport 15020 -j RETURN
-A ISTIO_OUTPUT -s 127.0.0.6/32 -o lo -j RETURN
-A ISTIO_OUTPUT ! -d 127.0.0.1/32 -o lo -p tcp -m tcp ! --dport 15008 -m owner --uid-owner 1337 -j ISTIO_IN_REDIRECT
-A ISTIO_OUTPUT -o lo -m owner ! --uid-owner 1337 -j RETURN
-A ISTIO_OUTPUT -m owner --uid-owner 1337 -j RETURN
-A ISTIO_OUTPUT ! -d 127.0.0.1/32 -o lo -p tcp -m tcp ! --dport 15008 -m owner --gid-owner 1337 -j ISTIO_IN_REDIRECT
-A ISTIO_OUTPUT -o lo -m owner ! --gid-owner 1337 -j RETURN
-A ISTIO_OUTPUT -m owner --gid-owner 1337 -j RETURN
-A ISTIO_OUTPUT -d 127.0.0.1/32 -j RETURN
-A ISTIO_OUTPUT -j ISTIO_REDIRECT
-A ISTIO_REDIRECT -p tcp -j REDIRECT --to-ports 15001
```

Leia como uma lista de instruções, de cima para baixo. As que importam:

- `ISTIO_IN_REDIRECT ... --to-ports 15006`: o que chega vai para a 15006.
- `ISTIO_REDIRECT ... --to-ports 15001`: o que sai vai para a 15001.
- `--uid-owner 1337 -j RETURN`: se quem está saindo é o **proxy**, deixe passar.

> [!sim] Sem a regra do 1337, seria um laço sem fim
>
> O proxy recebe do programa e manda para fora. Se a saída dele também fosse desviada, voltaria para ele mesmo, para sempre.

## Quem escreve essas regras?

```ramos
Como o Istio foi instalado?
Com o agente CNI -> Um programa por máquina escreve as regras quando o pod nasce
Sem ele -> Uma caixa chamada istio-init, dentro de cada pod, escreve e vai embora
```

A caixa `istio-init` precisa de permissão para mexer na rede, e muitas empresas não aceitam isso em pods comuns. O [agente CNI](/conceitos/agente-cni-do-istio) tira essa exigência. Neste laboratório é ele quem trabalha, e por isso o pod só mostra a conferência, `istio-validation`.

## Deixar algo de fora

Às vezes uma porta não pode passar pelo proxy. As anotações no pod resolvem:

```yaml trecho
template:
  metadata:
    annotations:
      traffic.sidecar.istio.io/excludeOutboundPorts: "3306"     # sai direto
      traffic.sidecar.istio.io/excludeInboundPorts: "9999"      # chega direto
      traffic.sidecar.istio.io/excludeOutboundIPRanges: 10.9.0.0/16
```

O que fica de fora perde tudo: cifra, permissão e medida.

> [!nao] Rodar o programa com o usuário 1337
>
> Alguém copia um Dockerfile com `USER 1337`. O Linux confunde o programa com o proxy, e o tráfego dele **sai sem passar pelo mesh**, em silêncio. Use outro número.

> [!atencao] O endereço no envelope não muda
>
> O Linux do pod entrega ao proxy o que entra (15006) e o que sai (15001). O programa não sabe, e o 1337 é a senha para o proxy não desviar a si mesmo.
