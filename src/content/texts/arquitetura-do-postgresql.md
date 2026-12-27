> [!definicao]
>
> O PostgreSQL é um **conjunto de programas** trabalhando juntos: um **porteiro** recebe as conexões, um **atendente** cuida de cada uma, e **ajudantes** fazem a manutenção por trás.

> [!analogia] Dentro da cozinha
>
> O **recepcionista** abre a porta e chama um garçom só para a sua mesa. O garçom pega os ingredientes na **bancada**, e só vai à **despensa** se faltar algo. Antes de mexer em qualquer coisa, anota no **caderno**. À noite, a **equipe de limpeza** joga fora o que estragou.

```animacao
por-dentro-da-cozinha
```

## Quem é quem

| Peça | Na cozinha | O que faz |
| --- | --- | --- |
| *postmaster* | Recepcionista | Aceita conexões e cria um processo para cada uma |
| *backend* | Garçom exclusivo | Executa as consultas **daquela** conexão |
| *shared buffers* | Bancada | Memória compartilhada com os dados mais usados |
| *WAL* | Caderno de anotações | Registra a mudança **antes** de ela ser feita |
| arquivos de dados | Despensa | As tabelas, no disco |
| *checkpointer* | Repositor | Leva da bancada para a despensa, aos poucos |
| *autovacuum* | Limpeza | Recolhe versões antigas de linhas |

Dá para ver os processos com os próprios olhos:

```sql
SELECT backend_type, count(*) FROM pg_stat_activity
GROUP BY backend_type ORDER BY backend_type;
```

| backend_type | count |
| --- | --- |
| autovacuum launcher | 1 |
| background writer | 1 |
| checkpointer | 1 |
| client backend | 2 |
| io worker | 2 |
| logical replication launcher | 1 |
| walwriter | 1 |

## O caminho de um SELECT

**Da pergunta à resposta**

```fluxo
O atendente confere se a frase está bem escrita
Confere se as tabelas existem e se você pode vê-las
O planejador escolhe o melhor caminho
As páginas vêm da memória, ou do disco se faltarem
As linhas voltam para você
```

## O caminho de um UPDATE

1. A página da linha vai para a **memória**.
2. A mudança é escrita no **[diário](/conceitos/wal)**.
3. A página é alterada **na memória**.
4. No `COMMIT`, o diário vai para o disco e você recebe “feito”.
5. Mais tarde, com calma, a página vai para a tabela no disco.

Se faltar luz entre o 4 e o 5, nada se perde: ao voltar, o PostgreSQL **relê o diário** e refaz.

## Por que isso importa para você

- **Uma conexão é um processo.** Mil conexões são mil processos, e isso custa memória. Daí a existência do [pool de conexões](/conceitos/pool-de-conexoes-no-postgresql).
- **Memória é tudo.** Página na bancada é muito mais rápida que na despensa.
- **A limpeza é obrigatória.** Se o [vacuum](/conceitos/vacuum) não roda, a cozinha enche de lixo.

> [!atencao] Cluster não é o que parece
>
> No PostgreSQL, *cluster* é **uma instalação** com vários bancos dentro, numa máquina só. Não é um grupo de máquinas.
