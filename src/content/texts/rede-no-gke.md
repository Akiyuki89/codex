> [!definicao]
>
> O GKE usa rede **nativa da VPC**: nós, Pods e Services têm faixas de IP na sua [sub-rede](/conceitos/sub-redes-no-gcp). Para o resto da rede, um Pod é um endereço como outro qualquer.

> [!analogia] Hotel com ramal em cada quarto
>
> O **nó** é o andar, o **Pod** é o quarto. Cada quarto tem ramal próprio: quem liga cai direto lá, sem a telefonista. Mas o hotel compra os ramais **por andar**, em blocos fechados. Andar com três hóspedes gasta o bloco inteiro.

```animacao
ramais-por-andar
```

## As três faixas

| Faixa | Para quem | Exemplo da loja |
| --- | --- | --- |
| Principal da sub-rede | Os nós | `10.10.16.0/20` |
| Secundária `pods` | Os Pods | `10.100.0.0/16` |
| Secundária `services` | Os Services | `10.10.48.0/20` |

## A conta dos IPs

Cada nó recebe um bloco com o **dobro** de endereços do máximo de Pods dele, para que um Pod novo não herde o IP de um que acabou de sair.

| Máximo de Pods por nó | Bloco por nó | Nós que cabem em um /16 |
| --- | --- | --- |
| 110, padrão no Standard | `/24` (256) | 256 |
| 64 | `/25` (128) | 512 |
| 32 | `/26` (64) | 1.024 |

> [!atencao] "IP space exhausted"
>
> O cluster para de crescer com CPU sobrando e fila de Pods esperando. A faixa de Pods acabou. Dá para **acrescentar** outra faixa ao cluster, e é bem melhor planejar uma `/16` desde o começo.

> [!nao] Usar uma faixa que o escritório já usa
>
> O cluster nasce, funciona, e no dia da VPN os dois lados têm o mesmo endereço. Anote as faixas em uma planilha da empresa inteira antes de escolher.

## Quem entra e quem sai

- **Nós privados**: sem IP público. Para baixar algo da internet, passam pelo [Cloud NAT](/conceitos/cloud-nat). Para falar com os serviços do Google, usam o [Private Google Access](/conceitos/private-google-access).
- **Plano de controle**: alcançado pelo endereço de DNS, com o IAM na porta.
- **Pedidos de fora**: pelo balanceador, criado com a [Gateway API](/conceitos/gateway-api-no-gke).

O balanceador usa um **NEG**, a lista com o IP de cada Pod. Ele entrega direto no Pod e verifica a saúde dele, sem um pulo a mais pelo nó.

## Fechar portas entre Pods

No Autopilot, o **Dataplane V2** já vem ligado. No Standard, peça na criação, com `datapath_provider = "ADVANCED_DATAPATH"`. Ele aplica as regras no núcleo do Linux, com eBPF, e pode registrar o que barrou.

```yaml so-a-api.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: estoque-so-da-api
  namespace: loja
spec:
  podSelector:
    matchLabels:
      app: estoque
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 8080
```

> [!sim] Teste com um Pod que deveria falhar
>
> Regra de rede que ninguém testou costuma estar aberta. Suba um Pod sem o rótulo `app: api` e confirme que ele **não** consegue falar com o estoque.

> [!dominio]
>
> Quando um Pod sai pela internet, o endereço de origem é o do **NAT**. Mas, dentro da VPC, os outros servidores veem o IP **do Pod**. Regras de firewall no banco precisam liberar a faixa `pods`, e não só a dos nós. É o motivo número um de "da VM conecta, do cluster não".
