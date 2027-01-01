> [!definicao]
>
> **KeyDB** é uma cópia do Redis, feita em 2019, com uma mudança grande: **várias threads** atendem os clientes ao mesmo tempo. Thread é uma linha de trabalho dentro do programa. Ele pertence à Snap, dona do Snapchat, e é livre (BSD). Não o executamos aqui: este artigo vem **da documentação e do repositório**, lidos em janeiro de 2027.

> [!analogia] Mais atendentes no mesmo quadro
>
> No Redis, **uma** atendente escreve no quadro; as outras, quando existem, só levam papéis. No KeyDB, **quatro** atendem no mesmo quadro. Para duas não escreverem uma por cima da outra, há um **giz só**: quem está com ele, escreve. Atender, ler o pedido e responder acontece em paralelo; **escrever no quadro**, um de cada vez.

```animacao
um-giz-so-redis
```

## O que ele acrescentou

| Recurso | Ideia | No Redis de hoje |
| --- | --- | --- |
| Várias threads | Cada uma tem os seus clientes; uma trava protege os dados | Os comandos seguem em uma só; `io-threads` divide a leitura e a escrita da rede |
| Réplica ativa (`active-replica yes`) | Dois servidores copiam um ao outro, e **ambos aceitam escrita** | Só no ativo-ativo pago |
| Prazo por item (`EXPIREMEMBER`) | Um item de um conjunto vence sozinho | Há prazo por campo de hash, desde a 7.4 |
| Dados em disco (`storage-provider flash`) | O que não cabe na memória vai para o SSD; marcado como experimental | Só no Flex, pago |

Um arquivo de configuração, montado a partir da documentação:

```ini
# keydb.conf
server-threads 4
active-replica yes
replicaof 10.0.0.2 6379
```

O restante é igual ao `redis.conf`. O programa se chama `keydb-server`, e o cliente, `keydb-cli`. As bibliotecas do Redis funcionam sem mudança.

## Réplica ativa: o cuidado

Parece perfeito: se um cai, o outro continua, sem Sentinel. Só que duas pessoas podem escrever na **mesma chave**, uma em cada servidor. Quando eles se acertam, vale a escrita **mais recente**, e a outra some. Para cache, tudo bem. Para contador ou estoque, não.

## Como está o projeto

| Fato | Data |
| --- | --- |
| Compra pela Snap e fim da versão paga | 2022 |
| Última versão, a 6.3.4 | 30 de outubro de 2023 |
| Último código enviado ao repositório | 4 de abril de 2024 |
| Parte do Redis que ele acompanha | A linha 6 |

Quase três anos sem movimento, para um programa que guarda dados e fica na rede, quer dizer: **falhas de segurança novas não têm conserto**. Falhas do Redis descobertas depois disso podem existir nele também.

Além disso, faltam os recursos das versões 7 e 8: funções, ACL com seletores, prazo por campo no formato do Redis, JSON e busca.

```ramos
Você está com o KeyDB na mão?
Projeto novo -> não comece por ele
Já uso, como cache -> troque o servidor e deixe encher de novo
Já uso, com dados que importam -> planeje a saída; teste a cópia pelo RDB ou por comandos
Uso réplica ativa -> redesenhe: um principal, réplicas e Sentinel
```

O formato do arquivo é parente do da linha 6, e a documentação do KeyDB promete compatibilidade com ela. Recursos só dele, como o `EXPIREMEMBER`, não têm para onde ir. Ensaie com uma cópia antes.

## Mais threads é sempre melhor?

Na maior parte dos sistemas, o Redis está esperando a rede, não o processador. Antes de trocar de programa:

1. Meça: o processo do Redis passa de 80% de **um** núcleo?
2. Procure o comando pesado no `SLOWLOG`. Um `KEYS *` trava o Redis com qualquer número de núcleos.
3. Junte pedidos com [pipeline](/conceitos/pipelining-no-redis).
4. Ligue `io-threads`, que já vem no Redis.
5. Só então pense em dividir os dados em um cluster, ou em [outro servidor](/conceitos/dragonfly).

> [!atencao] Escolher pelo gráfico antigo
>
> Os gráficos que mostram o KeyDB cinco vezes à frente comparam com o Redis 5 ou 6, e em máquinas escolhidas por quem fez o teste. O Redis mudou muito desde então. Um número sem data e sem versão não serve para decidir.
