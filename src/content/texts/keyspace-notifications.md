> [!definicao]
>
> **Keyspace notifications** são avisos automáticos: "a chave tal **venceu**", "a chave tal foi **apagada**". O Redis os publica em **canais**, e quem quiser assina. Vêm **desligados**, porque custam um pouco de trabalho.

> [!analogia] O sininho do balcão
>
> O Beto instala um **sininho** no quadro. Toda vez que um bilhete cai ou muda, ele toca e uma voz diz o quê. Quem está **no balcão** escuta. Quem foi ao banheiro **perdeu**: o sino não repete. E, para não enlouquecer ninguém, o Beto escolhe **para quais mudanças** ele toca.

```animacao
sininho-do-balcao-redis
```

## Ligar e ouvir

```text conversa
> CONFIG SET notify-keyspace-events Ex
OK
Ana> SUBSCRIBE __keyevent@0__:expired
1) "subscribe"
2) "__keyevent@0__:expired"
3) (integer) 1
Beto> SET promo "10%" PX 300
OK
(Ana recebe)
1) "message"
2) "__keyevent@0__:expired"
3) "promo"
```

- `Ex` liga só os avisos de **vencimento**.
- O canal se lê assim: "eventos do banco 0, do tipo *expired*".
- A mensagem traz o **nome** da chave. O valor, não: ele já se foi.

## As letras da configuração

| Letra | Liga |
| --- | --- |
| `E` | Canais por **evento**: `__keyevent@0__:del` |
| `K` | Canais por **chave**: `__keyspace@0__:promo` |
| `x` | Vencimentos |
| `g` | Comandos gerais: `DEL`, `EXPIRE`, `RENAME` |
| `$` `l` `s` `h` `z` `t` | Strings, listas, sets, hashes, sorted sets e streams |
| `e` | Chaves descartadas por falta de memória |
| `A` | Quase todos de uma vez |

É preciso pelo menos um **`E` ou `K`**, mais o que observar. Só `x`, sozinho, não avisa nada.

## Por evento ou por chave

Duas formas de ouvir a mesma coisa:

```text conversa
> CONFIG SET notify-keyspace-events KEA
OK
Ana> PSUBSCRIBE __keyevent@0__:*
1) "psubscribe"
2) "__keyevent@0__:*"
3) (integer) 1
Caio> SUBSCRIBE __keyspace@0__:mesa:4
1) "subscribe"
2) "__keyspace@0__:mesa:4"
3) (integer) 1
Beto> SET mesa:4 "atum"
OK
(Ana recebe)
1) "pmessage"
2) "__keyevent@0__:*"
3) "__keyevent@0__:set"
4) "mesa:4"
(Caio recebe)
1) "message"
2) "__keyspace@0__:mesa:4"
3) "set"
Beto> DEL mesa:4
(integer) 1
(Ana recebe)
1) "pmessage"
2) "__keyevent@0__:*"
3) "__keyevent@0__:del"
4) "mesa:4"
(Caio recebe)
1) "message"
2) "__keyspace@0__:mesa:4"
3) "del"
```

- A Ana perguntou "**o que** aconteceu?" e recebe o nome da chave.
- O Caio vigia **uma chave** e recebe o nome do evento.

## O aviso de vencimento não é pontual

O evento `expired` sai quando o Redis **apaga** a chave, e não quando o prazo acaba. Se ninguém a procura, isso depende da [ronda de limpeza](/conceitos/como-o-redis-apaga-chaves-vencidas). Em geral, são milissegundos. Com muitas chaves vencendo, pode demorar mais.

## Para que serve, e para que não serve

| Uso | Serve? |
| --- | --- |
| Limpar um cache local quando a chave muda | Sim, se perder um aviso não for grave |
| Mostrar em uma tela o que está acontecendo | Sim |
| Cobrar o cliente quando o prazo vence | **Não**: um aviso perdido é uma cobrança perdida |
| Agendar tarefas importantes | **Não**: use um sorted set com horários |

> [!nao] No cluster
>
> Cada nó avisa só sobre as próprias chaves. Para ouvir tudo, é preciso assinar em **todos** os nós.

> [!atencao] Não há segunda chance
>
> Os avisos usam Pub/Sub, que não guarda nada. Se o seu programa reiniciar bem na hora, o aviso evaporou. Para o que não pode falhar, grave a tarefa em um [sorted set](/conceitos/sorted-sets-no-redis) ou [stream](/conceitos/streams-no-redis) e use o aviso só como um empurrão.
