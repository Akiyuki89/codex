> [!definicao]
>
> **Service mesh** (malha de serviços) é uma camada de infraestrutura que cuida da comunicação entre serviços: **protege**, **direciona** e **mede** cada chamada, sem mudar o código dos programas.

> [!analogia] Os porteiros do condomínio
>
> Cada prédio tem um **porteiro**. Quem quer mandar algo entrega ao porteiro do próprio prédio; ele confere, leva ao porteiro do destino, que confere de novo e entrega. O morador não sabe o caminho. E uma **administração** passa as regras a todos os porteiros de uma vez.

```animacao
porteiros-do-condominio-istio
```

## As duas partes

| Parte | Na analogia | O que faz |
| --- | --- | --- |
| **Plano de dados** | Os porteiros | São os ajudantes (proxies) por onde passa cada mensagem |
| **Plano de controle** | A administração | Guarda as regras e as distribui aos ajudantes |

Um **proxy** é um programa que recebe uma mensagem em nome de outro e a repassa. Há [um artigo só sobre ele](/conceitos/proxy-camada-4-e-camada-7).

## O caminho de uma chamada

**Pedidos chama Frete**

```fluxo
Pedidos manda a mensagem, como sempre fez
O ajudante de Pedidos pega a mensagem no caminho
Ele cifra, escolhe uma cópia de Frete e marca a hora
O ajudante de Frete recebe, confere quem mandou e abre
Frete lê uma mensagem comum e responde
```

Pedidos continua chamando `http://frete`. Quem trocou o caminho foi a rede em volta dele.

## O que você ganha

- **Segurança**: a conversa é cifrada, e cada serviço prova quem é.
- **Controle do tráfego**: 5% das pessoas na versão nova, 95% na antiga.
- **Resiliência**: prazo, nova tentativa e desvio de cópias doentes.
- **Visão**: tempo, erros e volume de cada par de serviços, já medidos.

## O que você paga

- Mais peças no cluster, que alguém precisa entender e atualizar.
- Um pouco de tempo a mais em cada chamada.
- Memória e processador para os ajudantes.
- Mais um lugar para procurar quando algo dá errado.

O curso mede os três primeiros de verdade, no módulo de desempenho.

## Isso não é o que o Kubernetes já faz?

Só uma parte. O [Service do Kubernetes](/conceitos/services-no-kubernetes) dá um nome fixo a um grupo de cópias e divide as conexões entre elas. Ele não cifra, não confere quem chama, não sabe o que é um erro 500 e não separa 5% dos pedidos.

```ramos
O que eu preciso?
Um nome para achar o serviço -> Service do Kubernetes
Uma porta de entrada para a internet -> Gateway ou Ingress
Bloquear conexões por endereço -> NetworkPolicy
Cifrar, dividir por porcentagem e medir cada chamada -> Service mesh
```

> [!nao] Achar que o mesh conserta o programa
>
> Se Frete demora 8 segundos porque faz uma consulta ruim, o mesh **mostra** isso e limita o estrago. A consulta continua ruim até alguém arrumá-la.

> [!atencao] Malha de ajudantes
>
> O service mesh é um conjunto de ajudantes ao lado dos serviços, comandado por um cérebro central. Ele protege, direciona e mede as conversas sem tocar no código, em troca de mais peças para cuidar.
