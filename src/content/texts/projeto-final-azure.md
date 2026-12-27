> [!definicao]
>
> O **projeto final** junta tudo: uma loja que recebe pedidos, com rede, identidade, dados, mensagens, observabilidade, entrega automática e recuperação, **em código**.

> [!analogia] Prova de direção
>
> Você já fez baliza, ladeira e rotatória, cada uma sozinha. Agora é a **rua**: tudo junto, com chuva, e alguém ao lado perguntando *"por que você freou?"*.

## O pedido do cliente

*"Uma loja com 50 mil pedidos por dia e dez vezes mais na Black Friday. Não pode perder pedido. Pode ficar até uma hora fora do ar em um desastre. Os dados ficam no Brasil. E cabe em US$ 1.500 por mês."*

```fluxo
Front Door com WAF
API em Container Apps, em três zonas
Service Bus entre a API e quem processa
PostgreSQL privado, com cópia em outra zona
Key Vault, identidades e nenhuma senha
Azure Monitor com SLO e alertas
```

## As etapas

| # | Entrega | Pronto quando |
| --- | --- | --- |
| 1 | **Fundação**: assinaturas, políticas, orçamento, estado remoto | Um recurso sem tag é recusado |
| 2 | **Rede**: VNet, sub-redes, private endpoints, DNS | O banco não responde pela internet |
| 3 | **Aplicação**: API, trabalhador, fila | Um pedido repetido não duplica |
| 4 | **Dados**: banco, backup, migrações | Você restaurou um backup e cronometrou |
| 5 | **Entrega**: plano no PR, aprovação, OIDC | Do *merge* ao ar sem o portal |
| 6 | **Observar**: traces, SLO, alertas | Um alerta de teste chegou ao celular |
| 7 | **Quebrar**: carga, zona, banco | Há um relatório com números |
| 8 | **Custo**: conta real e melhorias | Você sabe quanto custa cada pedido |

Comece pequeno: faça a etapa 3 funcionar do jeito mais simples e **só depois** volte à fundação.

## Escreva as decisões

Um **ADR** cabe em uma página:

```text decisoes/0003-fila.md
# 3. Service Bus entre a API e o processamento

Situação: aceita, 27/12/2026

Contexto: na Black Friday chegam 10x mais pedidos. O sistema de
nota fiscal aguenta 20 por segundo e cai às vezes.

Decisão: a API grava na fila e responde 202. O trabalhador consome
no ritmo que a nota fiscal aguenta.

Consequências:
+ Pico e queda da nota fiscal não derrubam a loja
- O cliente vê "em processamento" por alguns segundos
- Precisamos tratar mensagens repetidas e a dead-letter

Alternativas: Event Hubs (não confirma mensagem por mensagem);
chamar direto com novas tentativas (perde pedidos se a API cair).
```

Escreva pelo menos cinco: computação, banco, mensageria, rede e o que você decidiu **não** fazer.

## Quebre

| Falha | Pergunta |
| --- | --- |
| Dez vezes mais pedidos por 15 minutos | Quanto a fila cresceu, e em quanto tempo esvaziou? |
| *Failover* do PostgreSQL | Quantos segundos? Algum pedido se perdeu? |
| Mensagem que sempre falha | As outras continuaram? Alguém foi avisado? |
| Versão com defeito | Em quanto tempo você voltou? |
| `terraform destroy` e `apply` | Voltou igual? O que faltou? |

Anote o que você **previu** e o que **aconteceu**. A diferença é o aprendizado.

## Como avaliar

- [ ] Alguém cria tudo seguindo só o README
- [ ] Nenhuma senha no repositório, no pipeline ou nas variáveis
- [ ] Nenhum banco ou cofre com endereço público aberto
- [ ] Cada identidade tem só os papéis de que precisa
- [ ] Há backup restaurado, com o tempo medido
- [ ] O SLO existe, e um alerta avisa quando ele é ameaçado
- [ ] O custo real está a menos de 20% do estimado
- [ ] Existe uma lista do que ficou de fora, e por quê

> [!sim] Para o portfólio
>
> Um desenho, cinco decisões, um gráfico do teste de carga e um parágrafo sobre a **pior surpresa**. Isso diz mais em uma entrevista do que trinta serviços na lista.

> [!nao] Não esqueça ligado
>
> Ao terminar, `terraform destroy`. Depois, confira no **Cost analysis** do dia seguinte se a conta zerou. Discos, IPs e cofres com *soft delete* costumam ficar para trás.
