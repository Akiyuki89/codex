> [!definicao]
>
> Quando um ajudante pega um evento e **não confirma**, ele entra na lista de **pendentes** (*PEL*, *pending entries list*). `XPENDING` mostra essa lista. `XAUTOCLAIM` **transfere** para você os que estão parados há tempo demais.

> [!analogia] O pedido com inicial e sem visto
>
> O Caio pôs a inicial no pedido da mesa 4 e **passou mal**. Foi para casa. O pedido está marcado como dele, e ninguém mexe. A cada cinco minutos, a Lia olha: "pedido com inicial, **sem visto, há mais de cinco minutos**?". Ela risca o "C", põe um "L" e faz. Se o mesmo pedido já passou por três pessoas e **queima toda vez**, o problema é o pedido: vai para a gaveta do Beto.

```animacao
pedido-sem-visto-redis
```

## Ver os pendentes

```text conversa
> XPENDING pedidos cozinha
1) (integer) 2
2) "1-0"
3) "2-0"
4) 1) 1) "caio"
      2) "2"
> XPENDING pedidos cozinha - + 10
1) 1) "1-0"
   2) "caio"
   3) (integer) 515
   4) (integer) 1
2) 1) "2-0"
   2) "caio"
   3) (integer) 515
   4) (integer) 1
```

A forma curta traz: quantos pendentes, o menor e o maior ID, e **quantos por ajudante**.

A forma longa traz, para cada evento:

| Linha | O que é |
| --- | --- |
| 1 | O ID do evento |
| 2 | Com quem está |
| 3 | Há quantos milissegundos foi entregue |
| 4 | Quantas vezes já foi entregue |

## Assumir o que está parado

```text conversa
> XAUTOCLAIM pedidos cozinha lia 300 0 COUNT 10
1) "0-0"
2) 1) 1) "1-0"
      2) 1) "mesa"
         2) "4"
   2) 1) "2-0"
      2) 1) "mesa"
         2) "7"
3) (empty array)
> XPENDING pedidos cozinha - + 10
1) 1) "1-0"
   2) "lia"
   3) (integer) 6
   4) (integer) 2
2) 1) "2-0"
   2) "lia"
   3) (integer) 6
   4) (integer) 2
```

"Passe para a **lia** tudo que está parado há mais de **300** milissegundos, a partir do começo." Na vida real, use minutos.

A resposta tem três partes: por onde continuar (`0-0` quer dizer que acabou), os eventos que agora são seus e os IDs que já não existem mais no stream.

Repare na última linha de cada um: o contador de entregas subiu para **2**.

`XCLAIM` faz o mesmo, mas você diz **quais** IDs quer.

## Novidade: ler novos e parados de uma vez

Desde a versão 8.4, o próprio `XREADGROUP` traz primeiro os parados e depois os novos:

```text conversa
> XREADGROUP GROUP cozinha lia COUNT 10 CLAIM 300 STREAMS pedidos >
1) 1) "pedidos"
   2) 1) 1) "1-0"
         2) 1) "mesa"
            2) "4"
         3) (integer) 521
         4) (integer) 1
      2) 1) "2-0"
         2) 1) "mesa"
            2) "7"
         3) (integer) 0
         4) (integer) 0
```

Com essa opção, cada evento traz dois números a mais no fim: há quantos milissegundos estava parado e quantas vezes já tinha sido entregue. O pedido novo vem com zero e zero.

## "Não vou conseguir": XNACK

Desde a 8.8, o ajudante pode **devolver** em vez de ficar calado:

```text conversa
> XNACK pedidos cozinha FAIL IDS 1 1-0
(integer) 1
> XPENDING pedidos cozinha - + 10
1) 1) "1-0"
   2) ""
   3) (integer) -1
   4) (integer) 1
> XAUTOCLAIM pedidos cozinha lia 300000 0
1) "0-0"
2) 1) 1) "1-0"
      2) 1) "mesa"
         2) "4"
3) (empty array)
```

O evento ficou **sem dono**, e a Lia pôde assumi-lo na hora, sem esperar os cinco minutos.

## O pedido que derruba todo mundo

Alguns eventos sempre falham: um JSON quebrado, um cliente que não existe. Sem limite, eles rodam para sempre. A regra:

**A cada retomada**

```fluxo
Ler o contador de entregas | XPENDING mostra
Até 3 vezes | Tenta de novo
Passou de 3 | Copia para pedidos:problema
Confirma o original | XACK, e a fila anda
Alguém olha a gaveta | Com um alerta
```

Essa gaveta se chama *dead letter queue*, a fila das cartas sem destino.

## Ajudantes fantasmas

Cada nome novo cria um ajudante no grupo, e ele **nunca some sozinho**. Programas que sorteiam um nome a cada partida deixam centenas:

```text conversa
> XINFO CONSUMERS pedidos cozinha
1) 1) "name"
   2) "caio"
   3) "pending"
   4) (integer) 0
   5) "idle"
   6) (integer) 11
   7) "inactive"
   8) (integer) -1
2) 1) "name"
   2) "lia"
   3) "pending"
   4) (integer) 0
   5) "idle"
   6) (integer) 6
   7) "inactive"
   8) (integer) -1
> XGROUP DELCONSUMER pedidos cozinha caio
(integer) 0
```

> [!atencao] Não apague ajudante com pendentes
>
> `XGROUP DELCONSUMER` **joga fora** os pendentes dele; o número da resposta é quantos se perderam. Antes, passe tudo para outro com `XAUTOCLAIM`. E escolha um tempo de espera **maior que o trabalho mais longo**, ou a Lia fará uma pizza que o Caio ainda está assando.
