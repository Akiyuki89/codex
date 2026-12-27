> [!definicao]
>
> O **projeto final** junta tudo: uma loja que recebe pedidos, com organização, rede, identidade, dados, mensagens, observabilidade, entrega automática e recuperação, **em código**.

> [!analogia] O jantar para os amigos
>
> Você já fez a massa, o molho e a sobremesa, cada um em um dia. Agora são **oito pessoas às 20h**. O desafio não é mais a receita. É a **ordem**, o fogão que só tem quatro bocas, e o convidado que avisa na hora que não come glúten.

## O pedido do cliente

*"Uma loja com 50 mil pedidos por dia, e dez vezes mais na Black Friday. Nenhum pedido pode se perder. Em um desastre, aceito uma hora parada. Os dados ficam no Brasil. E cabe em US$ 1.200 por mês."*

**O caminho de um pedido**

```fluxo
Cloud DNS e balanceador com Cloud Armor
API no Cloud Run ou no GKE, em três zonas
Pub/Sub entre a API e quem processa
Cloud SQL sem IP público, com reserva em outra zona
Memorystore para o catálogo
BigQuery para as perguntas do negócio
```

## As etapas

| # | Entrega | Pronto quando |
| --- | --- | --- |
| 1 | **Fundação**: pastas, projetos, políticas, orçamento, state | Criar uma chave de conta de serviço é **recusado** |
| 2 | **Rede**: Shared VPC, sub-redes, NAT, DNS privado | O banco não responde pela internet |
| 3 | **Aplicação**: API, trabalhador, tópico | Um pedido repetido não duplica |
| 4 | **Dados**: banco, cache, backup, BigQuery | Você restaurou uma cópia **e cronometrou** |
| 5 | **Entrega**: plano no pedido, aprovação, canary | Do merge ao ar sem abrir o painel |
| 6 | **Segurança**: Cloud Armor, Secret Manager, auditoria | Nenhuma senha em lugar nenhum |
| 7 | **Observar**: painel, SLO, alertas, rastro | Um alerta de teste chegou ao celular |
| 8 | **Quebrar**: carga, zona, banco, versão ruim | Há um relatório com números |
| 9 | **Custo**: conta real, labels, melhorias | Você sabe quanto custa **um pedido** |

Comece pela etapa 3, do jeito mais simples possível, e **depois** volte à fundação. Um sistema que funciona mostra o que falta.

## Cloud Run ou GKE?

| Pese | Cloud Run | GKE |
| --- | --- | --- |
| Tempo até a primeira versão | Uma tarde | Alguns dias |
| Cuidado semanal | Quase nenhum | Atualizações, recursos, políticas |
| Muitos serviços, com regras próprias | Limitado | Forte |
| Você quer aprender Kubernetes | Não ajuda | **Ótimo motivo**, se escrito como tal |

As duas respostas podem estar certas. O que não vale é escolher sem dizer **por quê**.

## Escreva as decisões

Um **ADR** cabe em uma página:

```text decisoes/0003-mensagens.md
# 3. Pub/Sub entre a API e o processamento

Situação: aceita, 27/12/2026

Contexto: na Black Friday chegam 10x mais pedidos. O sistema de
nota fiscal aguenta 20 por segundo e cai às vezes.

Decisão: a API publica no Pub/Sub e responde 202. O trabalhador
recebe por push, com no máximo 4 cópias de 5 pedidos cada.

Consequências:
+ Pico e queda da nota fiscal não derrubam a loja
- O cliente vê "em processamento" por alguns segundos
- Mensagens podem se repetir: gravar precisa ser idempotente

Alternativas: Cloud Tasks (controla melhor o ritmo, mas entrega a
um só destino, e o BigQuery também quer o evento); chamar direto
com novas tentativas (perde pedidos se a API cair).
```

Escreva pelo menos **seis**: computação, banco, mensagens, rede, o plano de desastre e algo que você decidiu **não** fazer.

## Quebre

| Falha | Pergunta |
| --- | --- |
| Dez vezes mais pedidos por 15 minutos | Quanto a fila cresceu, e em quanto tempo esvaziou? |
| `gcloud sql instances failover` | Quantos segundos? Algum pedido se perdeu? |
| Mensagem que sempre falha | As outras seguiram? Alguém foi avisado? |
| Versão com defeito | Em quanto tempo você voltou? |
| Alguém apaga a tabela de pedidos | Quanto dado se perdeu, e quanto tempo levou? |
| `terraform destroy` e `apply` | Voltou igual? O que faltou? |

Anote antes o que você **prevê**. A diferença entre o previsto e o acontecido é o aprendizado inteiro.

## Como avaliar

- [ ] Outra pessoa cria tudo seguindo só o README
- [ ] Nenhuma chave de conta de serviço, em nenhum projeto
- [ ] Nenhum banco, bucket ou cluster aberto para a internet
- [ ] Cada serviço com a própria conta, e só os papéis de que precisa
- [ ] Cópia restaurada, com o tempo medido
- [ ] Um SLO, e um alerta que dispara quando o orçamento de erro queima rápido
- [ ] Custo real a menos de 20% do estimado
- [ ] Uma lista do que ficou de fora, e por quê

> [!sim] Para o portfólio
>
> Um desenho, seis decisões, um gráfico do teste de carga e um parágrafo sobre a **pior surpresa**. Em uma entrevista, isso diz mais que uma lista de trinta serviços.

> [!nao] Não esqueça ligado
>
> No fim, `terraform destroy`. No dia seguinte, confira o relatório de cobrança por serviço. IPs reservados, discos, snapshots e buckets com versões costumam ficar para trás. Se o projeto era só para isto, **apague o projeto**: é o único jeito de ter certeza.

> [!dominio]
>
> O melhor projeto final não é o que tem mais peças, e sim aquele cujo autor consegue tirar qualquer uma e explicar **o que se perde**. Se você não sabe por que o Memorystore está lá, meça sem ele. Talvez a versão mais simples passe em todos os testes. Essa descoberta, bem contada, vale mais que o cache.
