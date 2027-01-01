> [!definicao]
>
> Os quatro mais lembrados quando se fala em service mesh são **Istio**, **Linkerd**, **Cilium** e **Consul**. Todos cifram, identificam e medem. Mudam o tamanho, o ponto de partida e quem mantém.

> [!analogia] Quatro ferramentas para cortar
>
> Um **canivete suíço** (faz de tudo, você aprende aos poucos), uma **faca de cozinha** (uma lâmina, muito bem feita), a **serra que já veio com a bancada** e a **multiferramenta da oficina**, que serve também fora da cozinha. Nenhuma é a melhor sem saber o que vai ser cortado.

```animacao
canivete-e-faca-de-cozinha-istio
```

## Lado a lado

| | Istio | Linkerd | Cilium | Consul |
| --- | --- | --- | --- | --- |
| Ponto de partida | Mesh completo | Mesh enxuto | Rede do cluster (CNI) | Catálogo de serviços |
| Proxy | Envoy e ztunnel | Um próprio, em Rust | eBPF, com Envoy para HTTP | Envoy |
| Sem sidecar? | Sim, no ambient | Não | Sim | Não |
| Regras de HTTP | Muitas | O essencial | O essencial | Muitas |
| Fora do Kubernetes | Sim, máquinas virtuais | Sim | Sim | É o ponto forte |
| Quem cuida | CNCF | CNCF, com a Buoyant | CNCF, com a Isovalent (Cisco) | HashiCorp (IBM) |

**eBPF** é um jeito de rodar pequenos programas dentro do núcleo do Linux; há [um artigo sobre ele](/conceitos/ebpf).

## Licença e pacotes prontos

- **Istio e Cilium** publicam versões estáveis gratuitas.
- **Linkerd** tem o código aberto, mas desde 2024 o projeto publica só versões de ponta ("edge"); os pacotes estáveis vêm da empresa Buoyant, com condições próprias.
- **Consul** usa, desde 2023, a licença BSL: dá para usar, com restrição a quem quer vendê-lo como serviço concorrente.

Condições mudam. Leia a página de licença de cada um antes de decidir por uma empresa.

## Como escolher

```ramos
O que pesa mais?
Muitos recursos de rota e uma comunidade grande -> Istio
Só cifra, medida e pouca coisa para aprender -> Linkerd, ou Istio ambient só na camada 4
O cluster já usa Cilium como rede -> Experimente o mesh do Cilium antes
Metade dos serviços roda em máquinas virtuais -> Consul, ou Istio com máquinas virtuais
A nuvem já oferece um mesh gerenciado -> Compare com ela primeiro
```

## O que é igual em todos

- A ideia: proteger e medir sem mexer no código.
- O **mTLS**, em que os dois lados provam quem são.
- A **Gateway API**, um padrão do Kubernetes para escrever rotas. Regra escrita nela muda pouco de um mesh para outro.

Esse último ponto é um bom motivo para preferir a [Gateway API](/conceitos/gateway-api-para-o-istio) quando ela atende: a sua escolha de hoje fica menos definitiva.

> [!sim] Dois meshes no mesmo cluster
>
> É possível, em namespaces separados, e quase nunca é uma boa ideia. Os dois querem desviar o mesmo tráfego, e você passa a ter dois lugares para procurar cada problema.

> [!nao] Escolher pelo gráfico de velocidade de um blog
>
> Cada teste mede uma máquina, uma versão e uma carga. Quase sempre quem publica é quem faz um dos produtos. Meça com os **seus** serviços; o módulo de desempenho mostra como.

> [!atencao] Escolha pela necessidade
>
> Istio é o mais completo, Linkerd o mais enxuto, Cilium nasce da rede do cluster e Consul brilha fora do Kubernetes. Escolha pela necessidade e escreva as rotas na Gateway API para não ficar preso.
