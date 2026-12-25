> [!analogia] Os ramais da empresa
>
> No Docker puro, cada máquina é um prédio com telefonista: para falar com alguém, você precisa da porta certa. No Kubernetes, **todo mundo tem ramal direto**, não importa em qual prédio trabalhe.

```animacao
pacote-entre-nodes
```

## Os três endereços

| Endereço | De quem | Dura |
| --- | --- | --- |
| **Node IP** | Da máquina | Enquanto ela existir |
| **Pod IP** | De um pod | Até ele ser recriado |
| **ClusterIP** | De um Service | Enquanto o Service existir |

O ClusterIP é **virtual**: nenhuma máquina tem esse IP. Regras em cada node trocam o endereço pelo de um pod.

## Como o pacote chega

- **No mesmo node:** por um par de cabos virtuais (`veth`), como no Docker.
- **Em outro node, com overlay:** o pacote vai dentro de outro pacote, em um túnel VXLAN. Funciona em qualquer rede.
- **Em outro node, com rota nativa:** a rede conhece os IPs dos pods. Mais rápido, e exige apoio da infraestrutura. É o caso do EKS.

> [!atencao] Túnel e MTU
>
> O túnel ocupa alguns bytes de cada pacote. Com a MTU errada, o ping funciona e a resposta **grande** trava. É um dos defeitos mais difíceis de achar.

> [!nao] Guardar o IP de um pod
>
> Ele vale até o próximo deploy. Use o nome do [Service](/conceitos/services-no-kubernetes).
