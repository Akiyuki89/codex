> [!definicao]
>
> Não existe configuração "melhor". Existe a que combina com **o que acontece se o dado sumir**. Este artigo junta os anteriores em uma decisão.

> [!analogia] Cada coisa com o seu cuidado
>
> O Beto não guarda tudo do mesmo jeito. O **cardápio do dia** no quadro: se apagar, copia-se do livro. As **mesas ocupadas**: chato, mas resolve-se perguntando. Os **pedidos ainda não feitos**: se sumirem, alguém fica com fome. Os **pagamentos**: esses vão direto para o **livro-caixa**, nem passam só pelo quadro.

```animacao
cada-coisa-no-seu-lugar-redis
```

## A decisão

```ramos
O que acontece se este dado sumir agora?
Nada, eu busco de novo no banco -> Sem gravação: save "" e appendonly no
Incomoda um pouco, minutos não fazem falta -> Só RDB, a configuração de fábrica
Muita gente reclama -> AOF everysec, com RDB para as cópias
Perco trabalho que não existe em outro lugar -> AOF everysec, RDB, réplica e cópia fora da máquina
Perco dinheiro ou quebro uma regra legal -> Banco relacional primeiro; o Redis só como cópia rápida
```

## As receitas prontas

Cache puro:

```ini
save ""
appendonly no
maxmemory 2gb
maxmemory-policy allkeys-lru
```

Sessões e carrinhos:

```ini
appendonly yes
appendfsync everysec
save 3600 1
maxmemory-policy noeviction
```

Filas e dados únicos: o mesmo, com uma réplica, cópias diárias para outro lugar e alerta de disco.

## Conferindo que a receita pega

A receita do cache, em um arquivo de verdade (com 50 MB, para o teste):

```ini cache.conf
port 6380
save ""
appendonly no
maxmemory 50mb
maxmemory-policy allkeys-lru
daemonize yes
```

```bash
redis-server ./cache.conf > /dev/null; sleep 0.5
redis-cli -p 6380 CONFIG GET maxmemory-policy
redis-cli -p 6380 SHUTDOWN
```

```text saída
maxmemory-policy
allkeys-lru
```

## E o custo?

| | Nada | RDB | AOF everysec | AOF always |
| --- | --- | --- | --- | --- |
| Velocidade de escrita | A maior | Igual, com pausas curtas | Quase igual | Bem menor |
| Uso de disco | Zero | Pequeno | De médio a grande | De médio a grande |
| Tempo para religar | Nenhum | Curto | Médio | Médio |
| Trabalho de manter | Nenhum | Pouco | Vigiar o disco | Vigiar o disco |

## Réplica não é cópia de segurança

Uma réplica copia tudo na hora, **inclusive o engano**. Um `FLUSHALL` no principal apaga a réplica em milissegundos.

| Protege de | Persistência | Réplica | Cópia fora |
| --- | --- | --- | --- |
| Programa caiu | Sim | Sim | Sim |
| Máquina morreu | Não | Sim | Sim |
| Alguém apagou tudo | Não | Não | **Sim** |

> [!atencao] Um Redis só para tudo
>
> Cache quer jogar fora quando enche; fila proíbe jogar fora. Cache não precisa de disco; sessão precisa. Com uma instância, um dos dois sai perdendo. Duas instâncias pequenas custam pouco e acabam com o dilema.
