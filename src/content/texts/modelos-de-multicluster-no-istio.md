> [!definicao]
>
> Montar um mesh sobre vários clusters é responder a uma pergunta: **onde mora o istiod?** Um cluster com istiod próprio se chama **primary**. Um cluster cuidado por um istiod de fora se chama **remote**. Todos os desenhos são combinações desses dois.

> [!analogia] Os semáforos de duas cidades
>
> Cada cidade pode ter a **sua central** de semáforos, e as duas trocam informação. Ou uma central só comanda **as duas**. Com uma, há menos gente para pagar. Mas, se o cabo entre elas romper, a cidade sem central fica com os semáforos **parados no último plano**: funcionam, e ninguém consegue mudar.

```animacao
centrais-de-semaforo-istio
```

## Os três desenhos

| | Multi-primary | Primary-remote | Plano externo |
| --- | --- | --- | --- |
| Onde está o istiod | Em cada cluster | Em um deles | Em um cluster só para isso |
| Se o cluster do istiod cai | O outro segue mudando | O outro para de receber mudanças | Todos param de receber mudanças |
| Instalações para cuidar | Uma por cluster | Uma e pedaços | Uma e pedaços |
| Certificados | Raiz comum, uma autoridade em cada | Uma autoridade só | Uma autoridade só |
| Serve para sidecar | Sim | Sim | Sim |
| Serve para ambient | Sim | **Não**, hoje | **Não** entre clusters |

Em todos, "parar de receber mudanças" não é "cair". Os proxies seguem com a última configuração. O problema aparece quando pods novos nascem e os antigos somem.

## Como um istiod vê o outro cluster

Não há conversa entre os istiods. Cada um lê a **API do Kubernetes** do vizinho, com uma credencial guardada em um Secret:

**Descoberta entre clusters**

```fluxo
O istiod do cluster um lê a API do próprio cluster
Com o Secret do vizinho, lê também a API do cluster dois
Ele junta os pods dos dois em uma lista só por serviço
Manda essa lista aos proxies do cluster um
O istiod do cluster dois faz o mesmo, ao contrário
```

Daí sai uma exigência que surpreende: a **API** de cada cluster precisa ser alcançável pelo outro. Em nuvem com API privada, isso pede um caminho de rede.

## O que é junto e o que é separado

- **Serviços**: juntos. Mesmo nome e mesmo namespace nos dois clusters contam como **um** serviço;
- **pods**: juntos, dentro desse serviço;
- **regras** (HTTPRoute, AuthorizationPolicy, DestinationRule): **separadas**. Cada istiod usa as do próprio cluster. Aplique nos dois;
- **DNS**: separado. Para `http://frete` ter endereço no cluster um, o Service precisa **existir** lá, mesmo sem nenhum pod.

As duas últimas causam a maioria dos "funciona de um lado e do outro não".

## Quatro perguntas independentes

| Pergunta | Opções |
| --- | --- |
| Quantos clusters? | Um ou vários |
| A rede é a mesma? | [Uma ou várias](/conceitos/mesma-rede-e-redes-diferentes) |
| Quantos istiods? | Um, um por região, um por cluster |
| Um mesh ou vários? | Um só, ou [meshes separados que conversam](/conceitos/varios-meshes-que-conversam) |

Elas se combinam. Três clusters podem ter dois istiods e duas redes, e continuar sendo um mesh.

## Escolha

```ramos
Como é o seu caso?
Dois clusters de produção, e nenhum pode depender do outro -> Multi-primary
Muitos clusters pequenos, perto uns dos outros -> Primary-remote por região
Uma equipe vende o Istio pronto para as outras -> Plano externo
Modo ambient -> Multi-primary
Não sei -> Multi-primary: é o mais usado e o que falha melhor
```

> [!nao] Nomes iguais viram o mesmo serviço
>
> Se o cluster de testes também tem um `frete` no namespace `loja` e entrar no mesh da produção, os dois viram **um só**, e cliente de verdade cai no teste. Só junte clusters em que o mesmo nome quer dizer a mesma coisa.

> [!atencao] Uma central em cada cidade
>
> O multi-primary põe um istiod em cada cluster, e cada um lê a API do outro. Os serviços se juntam, as regras não: aplique dos dois lados.
