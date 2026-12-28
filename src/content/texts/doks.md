> [!definicao]
>
> O **DOKS** (*DigitalOcean Kubernetes*) é o [Kubernetes](/conceitos/o-que-e-kubernetes) **gerenciado**. A DigitalOcean cuida do **plano de controle**, a parte que toma as decisões. Você cuida dos **nós**, as máquinas onde os seus contêineres rodam, e do que roda neles.

> [!analogia] O porto e a torre
>
> Em um porto, a **torre de controle** decide em que cais cada navio para. Se um guindaste quebra, ela desvia a carga. No DOKS, a torre é da DigitalOcean. Os **cais** são seus: você escolhe quantos e de que tamanho, e o que é descarregado.

```animacao
torre-do-porto-digitalocean
```

## Quem cuida do quê

| Parte | Quem |
| --- | --- |
| Servidor da API e banco do cluster (etcd) | DigitalOcean |
| Sistema e correções dos nós | DigitalOcean |
| Rede entre os contêineres (Cilium) | DigitalOcean |
| Quantos nós, e de que tamanho | Você |
| Seus contêineres, limites e segredos | Você |
| Quando subir de versão menor | Você, dentro do prazo |

Você tem acesso de administrador pelo `kubectl`, mas **não** entra nos nós por SSH.

## Quanto custa

Preços por mês, em 27/12/2026.

| Item | Preço |
| --- | --- |
| Plano de controle simples | Sem custo |
| Plano de controle com alta disponibilidade | US$ 40 |
| Cada nó | O mesmo do Droplet daquele tamanho |
| [Balanceador](/conceitos/balanceadores-da-digitalocean) de rede | US$ 15 por nó dele |
| [Volumes](/conceitos/volumes-da-digitalocean) | US$ 0,10 por GiB |

Um começo comum: dois nós `s-2vcpu-4gb`, de US$ 24 cada, e um balanceador. São US$ 63 por mês.

## Preciso disso?

```ramos
Quantos serviços você tem?
  Um a cinco
    App Platform, ou Docker em um Droplet
  Muitos
    O time já conhece Kubernetes?
      Não
        App Platform, e estude antes
      Sim
        DOKS
```

Outros bons motivos: usar um programa que só é distribuído para Kubernetes, precisar de GPU dentro do cluster ou já ter tudo em [Helm](/conceitos/helm) vindo de outra nuvem.

## O que já vem

- Rede com Cilium e políticas de rede
- [Gateway API](/conceitos/gateway-api) pronta, a partir da versão 1.33
- Classes de armazenamento para volumes
- Painel, métricas e ajuste automático de nós

> [!sim] Comece no App Platform
>
> Se o contêiner é bem feito, ir do [App Platform](/conceitos/app-platform) para o DOKS depois é escrever manifestos, e não refazer o programa.

> [!nao] Kubernetes para um site
>
> Um blog em um cluster tem um custo fixo dez vezes maior e muito mais peças para quebrar.

> [!atencao] Alta disponibilidade ligada sem você pedir
>
> Em clusters criados na versão 1.36 ou mais nova, se a chamada à API não disser nada sobre `ha`, ela vem **ligada**, por US$ 40 ao mês. Em laboratório, escreva `ha = false`. E saiba que, depois de ligada, a escolha é parte do custo fixo do cluster.
