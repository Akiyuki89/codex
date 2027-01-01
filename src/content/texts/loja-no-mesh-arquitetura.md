> [!definicao]
>
> Antes de escrever regras, desenhe o **mapa**: que serviços existem, quem chama quem, onde passa a **fronteira** entre equipes e em que proxy cada regra é cumprida.

> [!analogia] A planta da casa
>
> Ninguém compra fechadura antes de saber onde ficam as portas. A planta mostra os cômodos, por onde se passa e **que porta precisa de chave**. O cofre não fica no corredor, e a cozinha não precisa de cofre.

```animacao
planta-da-casa-istio
```

## O mapa

| Quem chama | Chama | Para quê | Se falhar |
| --- | --- | --- | --- |
| Visitante | vitrine | Ver e comprar | Não há loja |
| vitrine | catalogo | Lista de itens | Não há loja |
| vitrine | frete | Valor da entrega | Mostra "a combinar" |
| vitrine | pedidos | Fechar a compra | Avisa a pessoa |
| pedidos | pagamento | Cobrar | Avisa a pessoa |

Cada linha deste quadro vira uma linha de permissão no fim do projeto. O que não está aqui será **negado**.

## As fronteiras

**Do visitante ao pagamento**

```fluxo
Rua: o gateway, no namespace borda
Namespace loja: vitrine, catálogo, frete e pedidos, com um waypoint
Namespace financeiro: pagamento, com o waypoint dele
```

O financeiro é separado por três motivos: outra equipe, outro ritmo de mudança e um risco maior. Se a configuração da loja for estragada, a dele continua de pé.

## Que modo usar?

```ramos
O que pesou na escolha
Quero HTTP só em parte dos caminhos -> Ambient
Quero ligar o mesh sem recriar pods -> Ambient
Preciso de EnvoyFilter ou de falha ensaiada -> Sidecar
```

A loja usa **ambient** com um waypoint por namespace. O artigo de [desempenho](/conceitos/loja-no-mesh-desempenho) mede as duas opções com este mesmo programa.

## Quem cumpre cada regra

| Regra | Onde | Dono |
| --- | --- | --- |
| Cifra para todos | ztunnel | Plataforma |
| Certificado do site | Gateway | Plataforma |
| Rotas e pesos do frete | Waypoint da loja | Equipe da loja |
| Prazo e nova tentativa | Waypoint do destino | Dono do destino |
| Quem pode cobrar | Waypoint do financeiro | Equipe do financeiro |
| "Sem frete, mostre a combinar" | Programa | Equipe da loja |

A última linha é a mais esquecida. O mesh sabe tentar de novo e desistir na hora certa. Só o programa sabe **o que mostrar** no lugar.

## Ligue o mesh

```bash
for n in loja financeiro; do
  kubectl label namespace $n istio.io/dataplane-mode=ambient
  istioctl waypoint apply -n $n --enroll-namespace --wait
done
istioctl ztunnel-config services | grep -E 'NAMESPACE|loja|financeiro'
```

```text saída
NAMESPACE    SERVICE NAME                SERVICE VIP   WAYPOINT ENDPOINTS
financeiro   pagamento                   10.96.34.113  waypoint 1/1
financeiro   waypoint                    10.96.75.124  None     1/1
loja         catalogo                    10.96.70.193  waypoint 1/1
loja         frete                       10.96.163.215 waypoint 1/1
loja         pedidos                     10.96.69.169  waypoint 1/1
loja         vitrine                     10.96.211.133 waypoint 1/1
loja         waypoint                    10.96.47.181  None     1/1
```

Nenhum pod reiniciou, e toda conversa entre os cinco já está cifrada:

```bash
kubectl run visita -n loja --image=curlimages/curl:8.16.0 --restart=Never -- curl -s vitrine
kubectl run compra -n loja --image=curlimages/curl:8.16.0 --restart=Never -- curl -s -X POST vitrine/compra
istioctl ztunnel-config connections -o json | jq -r '.[] | select(.connections.inbound | length > 0) |
  "\(.info.name | sub("-v1-.*"; "")) recebe \(.connections.inbound | map(.protocol) | unique | join(","))"'
istioctl ztunnel-config connections | grep -oE 'waypoint-[a-z0-9]+-[a-z0-9]+\.[a-z]+' | sort | uniq -c
```

```text saída
catalogo recebe HBONE
frete recebe HBONE
pagamento recebe HBONE
pedidos recebe HBONE
vitrine recebe HBONE
      1 waypoint-576f59cfb8-29t2w.financeiro
      4 waypoint-68589bc79d-grshm.loja
```

**HBONE** é o túnel cifrado do mesh: ninguém recebe nada fora dele. E do outro lado só aparecem dois nomes, um waypoint por namespace. Quem bate à porta do pod é sempre o **waypoint**: é por ele que todo pedido passa, e é nele que as regras de HTTP vão morar.

> [!nao] Um waypoint para o cluster inteiro
>
> Parece econômico, e junta todos os riscos: a regra errada de uma equipe afeta as outras, e o pico de uma ocupa o proxy de todas. Comece com um por namespace.

> [!atencao] A planta antes da fechadura
>
> Um quadro de quem chama quem, fronteiras por equipe e risco, e um dono para cada regra. O que é essencial ou não, só o programa sabe.
