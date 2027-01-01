> [!definicao]
>
> **Stream** é uma sequência de **eventos**, guardados na ordem em que aconteceram. Cada evento tem um **ID** e alguns **campos**. Diferente da lista, **ler não tira** nada de lá.

> [!analogia] A bobina da impressora
>
> No balcão há uma impressora com uma **bobina de papel**. Cada coisa que acontece sai impressa embaixo da anterior, **com a hora**. O Caio lê para cozinhar, a Duda para entregar, e o Beto relê tudo no fim do dia. **Ninguém arranca o papel** ao ler: cada um marca até onde já leu.

```animacao
bobina-de-papel-redis
```

## Escrever eventos

O `*` pede ao Redis para criar o ID:

```text conversa
> XADD eventos * tipo "pedido" mesa 4
"1798824388486-0"
> XADD eventos * tipo "pronto" mesa 4
"1798824388492-0"
> XLEN eventos
(integer) 2
```

O ID tem duas partes: o **horário em milissegundos** e um **contador**, para eventos no mesmo milésimo. Ele sempre cresce.

Nos próximos exemplos, usamos IDs curtos escritos à mão, só para facilitar a leitura. No dia a dia, use `*`.

## Ler um trecho

```text conversa
> XRANGE e - +
1) 1) "1-0"
   2) 1) "tipo"
      2) "pedido"
      3) "mesa"
      4) "4"
2) 1) "2-0"
   2) 1) "tipo"
      2) "pronto"
      3) "mesa"
      4) "4"
3) 1) "3-0"
   2) 1) "tipo"
      2) "saiu"
      3) "mesa"
      4) "4"
> XRANGE e 2-0 +
1) 1) "2-0"
   2) 1) "tipo"
      2) "pronto"
      3) "mesa"
      4) "4"
2) 1) "3-0"
   2) 1) "tipo"
      2) "saiu"
      3) "mesa"
      4) "4"
> XREVRANGE e + - COUNT 1
1) 1) "3-0"
   2) 1) "tipo"
      2) "saiu"
      3) "mesa"
      4) "4"
```

`-` é o primeiro e `+` é o último. Os IDs comuns são horários, então `XRANGE` responde "o que aconteceu entre 20h e 21h?".

## Ler só o que é novo

O leitor guarda o **último ID** que viu e pede o que veio depois:

```text conversa
> XREAD COUNT 10 STREAMS e 1-0
1) 1) "e"
   2) 1) 1) "2-0"
         2) 1) "tipo"
            2) "pronto"
            3) "mesa"
            4) "4"
      2) 1) "3-0"
         2) 1) "tipo"
            2) "saiu"
            3) "mesa"
            4) "4"
> XREAD COUNT 10 STREAMS e 3-0
(nil)
```

Para **esperar** pelo próximo, use `BLOCK` com os milissegundos e `$`, que significa "a partir de agora":

```text conversa
Duda> XREAD BLOCK 5000 STREAMS e $
(esperando…)
Ana> XADD e 4-0 tipo entregue mesa 4
"4-0"
(Duda recebe)
1) 1) "e"
   2) 1) 1) "4-0"
         2) 1) "tipo"
            2) "entregue"
            3) "mesa"
            4) "4"
```

Use `$` só na primeira vez. Depois, peça a partir do último ID recebido, ou algo que chegar entre uma leitura e outra passa batido.

## Não deixar crescer para sempre

```text conversa
> EVAL "for i=1,1000 do redis.call('XADD','e','MAXLEN','~',100,'*','n',i) end return redis.call('XLEN','e')" 0
(integer) 100
> XTRIM e MAXLEN 10
(integer) 90
> XLEN e
(integer) 10
```

`MAXLEN ~ 100` quer dizer "**por volta de** 100". O til deixa o Redis apagar em blocos, o que é mais barato. Sem ele, o corte é exato. Também dá para cortar por idade, com `MINID`.

## Stream, lista ou Pub/Sub?

| | Lista | Stream | Pub/Sub |
| --- | --- | --- | --- |
| Ler apaga? | Sim | Não | Não guarda nada |
| Vários leitores recebem tudo | Não | Sim | Sim, se estiverem ouvindo |
| Dividir trabalho entre ajudantes | Sim | Sim, com grupos | Não |
| Reler o passado | Não | Sim | Não |
| Confirmar que terminou | Não | Sim | Não |

## Espiar por dentro

```text conversa
> XINFO STREAM e
 1) "length"
 2) (integer) 2
 3) "radix-tree-keys"
 4) (integer) 1
 5) "radix-tree-nodes"
 6) (integer) 1
 7) "last-generated-id"
 8) "2-0"
 9) "max-deleted-entry-id"
10) "0-0"
11) "entries-added"
12) (integer) 2
13) "recorded-first-entry-id"
14) "1-0"
15) "idmp-duration"
16) (integer) 100
17) "idmp-maxsize"
18) (integer) 100
19) "pids-tracked"
20) (integer) 0
21) "iids-tracked"
22) (integer) 0
23) "iids-added"
24) (integer) 0
25) "iids-duplicates"
26) (integer) 0
27) "groups"
28) (integer) 0
29) "first-entry"
30) 1) "1-0"
    2) 1) "tipo"
       2) "pedido"
31) "last-entry"
32) 1) "2-0"
    2) 1) "tipo"
       2) "pronto"
```

`last-generated-id` é o último ID criado e `entries-added` conta tudo que já passou, mesmo o que foi cortado.

> [!nao] Repetiu por engano?
>
> Desde a 8.6, o `XADD` aceita `IDMP` com um código de quem envia e outro do evento. Se a rede falhar e o programa mandar de novo, o Redis reconhece e não duplica.

> [!atencao] O ID só anda para frente
>
> Escrever um ID menor ou igual ao último dá erro. Por isso, deixe o Redis criar com `*`, a menos que você tenha um bom motivo.
