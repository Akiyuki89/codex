> [!definicao]
>
> O **Istio** é um service mesh de código aberto. Roda no **Kubernetes**, usa proxies para levar as mensagens dos serviços e é comandado por um programa central chamado **istiod**.

> [!analogia] A torre de controle
>
> Os aviões (os serviços) sabem voar. O que evita a batida é a **torre**: ela conhece todos, diz quem passa, por onde e em que ordem, e anota cada pouso. "Istio" vem do grego e quer dizer **vela de barco**; já Kubernetes quer dizer timoneiro.

```animacao
torre-de-controle-istio
```

## De onde veio

| Quando | O que aconteceu |
| --- | --- |
| 2017 | Google, IBM e Lyft apresentam o Istio |
| 2018 | Sai a versão 1.0 |
| 2020 | O comando, que era dividido em vários programas, vira um só: o istiod |
| 2022 | Entra na CNCF, a fundação que também cuida do Kubernetes |
| 2023 | Chega ao nível mais alto da fundação ("graduated") |
| 2024 | O modo ambient fica estável, na versão 1.24 |
| Novembro de 2026 | Sai a 1.32, usada neste curso |

## As peças, em uma linha cada

- **istiod**: lê as suas regras e as envia aos proxies.
- **Envoy**: o proxy que entende HTTP. Nasceu na Lyft e existe também fora do Istio.
- **ztunnel**: um proxy pequeno, que só cifra e confere quem é quem. É do modo ambient.
- **Gateway**: a porta de entrada e de saída do mesh.
- **istioctl**: o comando que você usa no terminal.

## Dois modos

```ramos
Onde fica o ajudante?
Um dentro de cada pod -> Modo sidecar, o mais antigo
Um por máquina, com outro só onde precisa -> Modo ambient, o mais novo
```

O **pod** é a menor unidade do Kubernetes: uma caixa com um ou mais programas. No modo sidecar, o Istio coloca um proxy dentro de cada caixa. No ambient, não mexe na caixa. Os dois convivem no mesmo cluster, e o curso ensina ambos.

## Como se conversa com ele

Você escreve uma regra em YAML e a entrega ao Kubernetes, como faz com qualquer outra coisa. Esta manda 90% das chamadas para a versão 1 e 10% para a 2:

```yaml exemplo
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - route:
        - { destination: { host: frete, subset: v1 }, weight: 90 }
        - { destination: { host: frete, subset: v2 }, weight: 10 }
```

Nenhum programa foi alterado nem reiniciado. O istiod percebe a regra e avisa os proxies em instantes. Não se preocupe com os nomes agora: cada linha terá o seu artigo.

> [!nao] Confundir Istio com Envoy
>
> O **Envoy** é o proxy, o que trabalha. O **Istio** é o sistema que instala, configura e comanda muitos Envoys. Dá para usar Envoy sem Istio, e no modo ambient o Istio trabalha sem Envoy enquanto você só precisa de cifra e identidade.

> [!atencao] Um cérebro e muitos proxies
>
> O Istio é o service mesh de código aberto que comanda proxies em um cluster Kubernetes. O istiod dá as ordens, os proxies cumprem, e você escreve as regras em YAML. Há dois modos: sidecar e ambient.
