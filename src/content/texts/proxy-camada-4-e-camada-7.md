> [!definicao]
>
> **Proxy** é um programa que fica no meio da conversa e repassa as mensagens. Um proxy de **camada 4** só enxerga a ligação (endereço, porta, quantidade de bytes). Um de **camada 7** entende o que está sendo dito (no nosso caso, HTTP).

> [!analogia] O carteiro e a secretária
>
> O **carteiro** lê o envelope: de quem, para quem, qual o peso. A **secretária** abre a carta, vê que é uma reclamação e a leva ao setor certo. Ela resolve muito mais, demora um pouco mais e precisa saber **ler a língua** da carta.

```animacao
carteiro-e-secretaria-istio
```

## A mesma chamada, vista por cada um

A chamada é `GET /pedidos/731`, feita pelo site.

| | Camada 4 vê | Camada 7 vê também |
| --- | --- | --- |
| Quem | `10.244.0.12` ligou | O mesmo |
| Para onde | `10.244.0.31`, porta 8080 | O caminho `/pedidos/731` |
| Como | 1 ligação, 512 bytes | Método `GET`, cabeçalhos |
| Resultado | Fechou sem erro | Código `404`, em 12 ms |

Para a camada 4, uma resposta "erro 500" e uma "tudo certo" são iguais: bytes que passaram.

## O que cada uma consegue fazer

```ramos
O que eu quero?
Cifrar a conversa -> Camada 4 basta
Deixar só o site chamar pedidos -> Camada 4 basta
Deixar o site ler, mas não apagar pedidos -> Camada 7, porque depende do método
Mandar 10% dos pedidos para a versão nova -> Camada 7
Tentar de novo quando vier 503 -> Camada 7
Contar quantos bytes passaram -> Camada 4 basta
```

## Ligação não é pedido

Uma ligação HTTP fica aberta e leva muitos pedidos. Um proxy de camada 4 divide **ligações**; o de camada 7 divide **pedidos**.

**Uma ligação com 100 pedidos, duas cópias do destino**

```fluxo
Camada 4: a ligação inteira vai para a cópia A
Cópia A recebe 100, cópia B recebe 0
Camada 7: cada pedido é uma nova escolha
Cópia A recebe 50, cópia B recebe 50
```

Isso pega muita gente com [gRPC](/conceitos/balanceamento-no-grpc), que usa uma ligação longa para tudo.

## No Istio

| Peça | Camada | Onde fica |
| --- | --- | --- |
| **ztunnel** | 4 | Um por máquina, no modo ambient |
| **Waypoint** (um Envoy) | 7 | Um por namespace ou serviço, no ambient |
| **Sidecar** (um Envoy) | 4 e 7 | Um dentro de cada pod |
| **Gateway** (um Envoy) | 4 e 7 | Na entrada e na saída do cluster |

> [!sim] Cifrado, ninguém lê
>
> Se o programa já fala HTTPS com o outro, o proxy vê só bytes embaralhados e fica preso à camada 4. Por isso, dentro do mesh, os programas falam **HTTP comum** e deixam a cifra com o Istio.

> [!nao] Escrever regra de caminho e ela não valer
>
> Se só há camada 4 naquele trecho, uma regra que fala de `/admin` não tem como ser lida. O módulo do ambient mostra o que o Istio faz nesse caso.

> [!atencao] Envelope ou carta
>
> Camada 4 lê o envelope: ligação, endereço, bytes. Camada 7 lê a carta: método, caminho, cabeçalho e código. A segunda permite mais e custa mais. Saber em qual delas uma regra mora explica metade dos enganos com Istio.
