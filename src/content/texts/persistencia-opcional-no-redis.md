> [!definicao]
>
> **Persistência** é fazer o dado sobreviver a um desligamento. A memória se apaga sem energia, então o Redis pode guardar uma cópia **no disco**. Isso é **opcional**: você liga, desliga e escolhe o jeito.

> [!analogia] E se alguém apagar o quadro?
>
> O Beto conhece dois jeitos de se proteger. No primeiro, ele **fotografa o quadro** de vez em quando: se apagarem, ele copia da última foto. No segundo, um ajudante **anota em um caderno cada mudança** do quadro: para recuperar, ele refaz tudo na ordem. A foto é rápida de usar; o caderno perde menos.

```animacao
foto-e-caderno-redis
```

## Sem nenhuma cópia

Vamos subir um Redis separado, na porta 6380, com a gravação desligada. Escrevemos, desligamos e ligamos de novo:

```bash
redis-server --port 6380 --save "" --appendonly no --daemonize yes > /dev/null
sleep 0.5
redis-cli -p 6380 SET mesa:4 calabresa
redis-cli -p 6380 SHUTDOWN
redis-server --port 6380 --save "" --appendonly no --daemonize yes > /dev/null
sleep 0.5
echo "Depois de religar: [$(redis-cli -p 6380 GET mesa:4)]"
redis-cli -p 6380 SHUTDOWN
```

```text saída
OK
Depois de religar: [calabresa]
```

Entre os colchetes, nada. O quadro foi apagado.

## Com o caderno ligado

O mesmo teste, com `--appendonly yes`:

```bash
redis-server --port 6380 --appendonly yes --daemonize yes > /dev/null
sleep 0.5
redis-cli -p 6380 SET mesa:4 calabresa
redis-cli -p 6380 SHUTDOWN
redis-server --port 6380 --appendonly yes --daemonize yes > /dev/null
sleep 0.5
echo "Depois de religar: [$(redis-cli -p 6380 GET mesa:4)]"
redis-cli -p 6380 SHUTDOWN
```

```text saída
OK
Depois de religar: [calabresa]
```

## Os dois jeitos

| | RDB (foto) | AOF (caderno) |
| --- | --- | --- |
| Como funciona | Copia a memória inteira para um arquivo | Anota cada comando que muda algo |
| Quando grava | Em intervalos | A cada segundo, no ajuste comum |
| Perda em uma queda | Minutos | Por volta de um segundo |
| Arquivo | Pequeno | Maior |
| Religar | Rápido | Mais lento, se usado sozinho |

De fábrica, o **RDB vem ligado** e o **AOF vem desligado**. Confira no `redis.conf` que você usa.

## Qual escolher, em uma linha

```ramos
O que acontece se o quadro for apagado?
Nada, é só cache -> Pode desligar tudo
Perder alguns minutos é aceitável -> RDB
Perder mais de um segundo é ruim -> AOF, de preferência com RDB junto
Não pode perder nada -> Um banco em disco cuida da verdade
```

O módulo de persistência explica cada opção com calma.

> [!atencao] Em contêiner, falta mais um passo
>
> Gravar em disco dentro de um contêiner não adianta se o disco some com ele. É preciso ligar um **volume**, como mostra [Redis com Docker](/conceitos/redis-com-docker).
