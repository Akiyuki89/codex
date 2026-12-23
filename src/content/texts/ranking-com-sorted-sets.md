Sistemas de ranking são o queridinho dos games, das apostas e dos apps sociais.

## Usando Sorted Sets

Adicione cada jogador com o seu score:

```redis
ZADD leaderboard 100 "player1"
ZADD leaderboard 200 "player2"
ZADD leaderboard 150 "player3"
```

Para pegar o ranking em ordem crescente:

```redis
ZRANGE leaderboard 0 -1 WITHSCORES
```

Ou em ordem decrescente, com quem está no topo primeiro:

```redis
ZRANGE leaderboard 0 -1 REV WITHSCORES
```

## Exibição paginada

Para mostrar o top 10:

```redis
ZRANGE leaderboard 0 9 REV WITHSCORES
```

Para mostrar a posição e o score de um jogador específico:

```redis
ZREVRANK leaderboard "player3"
ZSCORE leaderboard "player3"
```

A contagem do `ZREVRANK` começa em zero: o líder tem posição 0, e o `player3`, posição 1.

> [!sim] Em tempo real
>
> Sorted Sets dão um ranking sempre atualizado, sem recalcular nada manualmente.

## Resumindo o módulo

O Redis não é só “um cache rápido”:

- **Cache:** reduz a latência de APIs e bancos.
- **Sessões:** gerencia o login com expiração automática.
- **Filas:** coordena tarefas assíncronas.
- **Rankings:** mantém placares atualizados em tempo real.

Cada estrutura de dados que vimos (strings, lists, sets, sorted sets e streams) se conecta a um problema real do dia a dia.
