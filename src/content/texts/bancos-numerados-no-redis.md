> [!definicao]
>
> Um servidor Redis tem, de fábrica, **16 bancos** separados, com números de **0 a 15**. Você começa no 0 e troca com `SELECT`. A chave `mesa:4` do banco 0 e a do banco 1 são **coisas diferentes**.

> [!analogia] Dezesseis quadros na mesma parede
>
> Atrás do balcão há 16 quadros iguais, **sem nome, só com número**. Parece organizado. Mas é **a mesma Ana** que escreve em todos, a parede é uma só, e um dia alguém apaga o quadro 3 achando que era o de teste. Quadros com **título** ("clientes", "vendas") seriam mais claros, e, para separar de verdade, **outro balcão**.

```animacao
dezesseis-quadros-redis
```

## Trocar de banco

```text conversa
> SET mesa:4 "atum"
OK
> SELECT 1
OK
> GET mesa:4
(nil)
> SET mesa:4 "milho"
OK
> SELECT 0
OK
> GET mesa:4
"atum"
> SELECT 99
(error) ERR DB index is out of range
```

No `redis-cli`, o número aparece na linha: `127.0.0.1:6379[1]>`. Para já entrar no banco certo, use `redis-cli -n 1`. Em um endereço, é o número do fim: `redis://localhost:6379/1`.

O total se muda no `redis.conf`, com `databases 16`.

## Mover, trocar, apagar

```text conversa
> SET cupom "PIZZA10"
OK
> MOVE cupom 1
(integer) 1
> EXISTS cupom
(integer) 0
> SWAPDB 0 1
OK
> EXISTS cupom
(integer) 1
> FLUSHDB
OK
> DBSIZE
(integer) 0
```

| Comando | Faz |
| --- | --- |
| `MOVE` | Leva uma chave para outro banco |
| `SWAPDB 0 1` | Troca os dois inteiros, na hora |
| `FLUSHDB` | Apaga **o banco atual** |
| `FLUSHALL` | Apaga **todos os 16** |

## Por que evitar

- **Não separa desempenho.** Um `KEYS *` no banco 5 trava todos.
- **Não separa memória.** Se o teste enche a máquina, as chaves da loja podem ser descartadas.
- **Não separa configuração.** Persistência e senha valem para o servidor inteiro.
- **Um número não explica nada.** Ninguém lembra o que é o banco 7.
- **Não existe no Redis Cluster.** Lá só há o 0, e migrar depois dá trabalho.
- **`SELECT` vale para a conexão.** Em um pool, uma conexão devolvida no banco errado confunde o próximo.

## O que usar

```ramos
O que você quer separar?
Assuntos do mesmo sistema -> Prefixo no nome: loja:mesa:4
Sistemas diferentes, com acesso separado -> Prefixo e um usuário com ACL para cada um
Cache e fila -> Dois servidores, pois um pode perder dados e o outro não
Produção e testes -> Dois servidores, sempre
```

Um Redis vazio ocupa poucos megabytes. Ter dois processos na mesma máquina, em portas diferentes, é barato.

## Quando ainda faz sentido

No seu computador, para experimentar sem misturar, ou em programas antigos que já usam assim. O `SWAPDB` também é prático para trocar uma base inteira de uma vez: monte tudo no banco 1, confira e troque.

> [!nao] No Valkey 9 mudou
>
> O Valkey, primo aberto do Redis, passou a aceitar vários bancos no modo cluster a partir da versão 9. No Redis, a regra de um banco só no cluster continua.

> [!atencao] FLUSHDB não pergunta
>
> Ele apaga o banco em que você **está**, e é fácil esquecer em qual está. Em produção, bloqueie esses comandos para os usuários comuns, como mostra o módulo de segurança.
