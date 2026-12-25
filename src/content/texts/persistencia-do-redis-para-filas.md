> [!definicao]
>
> **Persistência** é gravar em disco o que está na memória. **Eviction** é o Redis apagar chaves quando a memória acaba. Para filas, você quer a primeira e **proíbe** a segunda.

> [!analogia] Quadro branco ou caderno
>
> Um cache é um quadro branco: apagou, você escreve de novo. Uma fila é o **caderno de encomendas**: se alguém arrancar uma página para ganhar espaço, um cliente fica sem o bolo.

## RDB e AOF

| | RDB | AOF |
| --- | --- | --- |
| O que grava | Uma foto de tempos em tempos | Cada comando, em sequência |
| Perda em uma queda | Tudo desde a última foto | Cerca de 1 segundo, com `everysec` |
| Para filas | Sozinho, é pouco | **O recomendado** |

```ini
appendonly yes
appendfsync everysec
maxmemory-policy noeviction
```

## Memória cheia

Com `noeviction`, o Redis cheio **recusa** novas gravações com erro. Isso é bom: você percebe. Com `allkeys-lru`, ele apaga chaves da fila em silêncio.

> [!nao] Usar o mesmo Redis para tudo
>
> O cache quer descartar, e a fila proíbe. Com uma política só, um dos dois perde. Use instâncias separadas.

O que mais enche a memória é job concluído que ninguém apaga. Veja [a retenção](/conceitos/adicionar-jobs-no-bullmq).
