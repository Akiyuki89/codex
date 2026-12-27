> [!definicao]
>
> Um **servidor de jogo dedicado** simula a partida e diz a todos o que aconteceu. Diferente de um site, ele **guarda a partida na memória** e não pode ser trocado no meio.

> [!analogia] Quadras de aluguel
>
> Chegam dez pessoas, abre-se **uma quadra**. Ninguém muda de quadra no meio do jogo. Acabou, limpa e aluga de novo. Bom é ter sempre **duas prontas**, para ninguém esperar.

```animacao
quadras-de-aluguel
```

## Dois caminhos

| | **PlayFab** | **Agones no AKS** |
| --- | --- | --- |
| É | Serviço pronto da Microsoft | Projeto aberto, no seu cluster |
| Traz | Servidores, contas, salas, loja, placar | Só o ciclo dos servidores |
| Você cuida de | O jogo | O jogo, o cluster e a escala |
| Bom para | Começar, times pequenos | Regras próprias, várias nuvens |

O **PlayFab Multiplayer Servers** recebe o seu servidor em um contêiner, e mantém alguns **de prontidão** em cada região. Há uma cota gratuita para testes.

## Uma partida, do começo ao fim

```fluxo
Jogadores entram na fila
O matchmaking junta dez de nível parecido e latência boa
Um servidor de prontidão é reservado
Todos conectam por UDP no IP e na porta dele
Fim: grava o resultado e se desliga
```

Repare: **não há balanceador** no meio da partida. Cada jogador fala com **aquele** servidor.

## Os dados

| Dado | Onde |
| --- | --- |
| Posição, vida, munição | Memória do servidor |
| Placar ao vivo | [Redis](/conceitos/azure-managed-redis), com conjunto ordenado |
| Perfil e inventário | [Cosmos DB](/conceitos/azure-cosmos-db), por jogador |
| Compras | Banco relacional, com transação |
| Eventos do jogo | [Event Hubs](/conceitos/azure-event-hubs) e data lake |

> [!atencao] Atualizar no meio do jogo
>
> Um *deploy* comum mata a partida. Suba a versão nova **ao lado**, mande para ela só as partidas novas e espere as antigas acabarem.

> [!nao] O cliente que diz "acertei"
>
> Tudo que roda no computador do jogador pode ser alterado. Ele envia *"atirei nesta direção"*. Quem decide se acertou é o **servidor**.

> [!sim] Custo por jogador
>
> Jogos têm pico à noite e no fim de semana. Reserve a base, deixe o resto avulso, e tenha cuidado com **Spot**: perder a máquina derruba a partida de alguém.
