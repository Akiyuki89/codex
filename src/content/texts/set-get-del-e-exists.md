> [!definicao]
>
> `SET`, `GET`, `DEL` e `EXISTS` são as ordens mais usadas do Redis. Com elas você **escreve** um valor sob um nome, **lê**, **apaga** e **confere** se ele está lá.

> [!analogia] Giz, olho, apagador e dedo
>
> No quadro do Beto há quatro gestos. O **giz** escreve (`SET`). O **olho** lê (`GET`). O **apagador** limpa (`DEL`). E o **dedo** que aponta: "tem alguma coisa na mesa 4?" (`EXISTS`), sem precisar ler o pedido.

```animacao
quatro-gestos-redis
```

## Os quatro em ordem

```text conversa
> SET mesa:4 "atum"
OK
> GET mesa:4
"atum"
> EXISTS mesa:4
(integer) 1
> DEL mesa:4
(integer) 1
> GET mesa:4
(nil)
> EXISTS mesa:4
(integer) 0
```

| Comando | Responde |
| --- | --- |
| `SET` | `OK` |
| `GET` | O valor, ou `(nil)` se não existe |
| `EXISTS` | `1` para sim, `0` para não |
| `DEL` | Quantas chaves foram apagadas |

## SET troca sem perguntar

```text conversa
> SET mesa:4 "atum"
OK
> SET mesa:4 "calabresa"
OK
> GET mesa:4
"calabresa"
```

O "atum" se foi, sem aviso. Se você só quer gravar quando o lugar está vazio, existe [`SET … NX`](/conceitos/set-com-ex-nx-e-xx).

## Várias chaves de uma vez

```text conversa
> EXISTS mesa:1 mesa:2 mesa:99
(integer) 2
> DEL mesa:1 mesa:2 mesa:99
(integer) 2
> EXISTS mesa:3 mesa:3
(integer) 2
```

`EXISTS` **conta** as que existem. Repetir a mesma chave conta duas vezes, um detalhe que confunde.

## O detalhe do prazo

Um `SET` comum joga fora o **prazo de validade** que a chave tinha:

```text conversa
> SET promo "10%" EX 100
OK
> SET promo "15%"
OK
> TTL promo
(integer) -1
> SET promo "10%" EX 100
OK
> SET promo "15%" KEEPTTL
OK
> TTL promo
(integer) 100
```

`TTL` igual a `-1` quer dizer "sem prazo": a promoção ficaria no quadro para sempre. `KEEPTTL` mantém o prazo que havia.

## Nomes com espaço e acento

Se o valor tem espaço, use aspas. O nome da chave também aceita, mas vai dar trabalho depois:

```text conversa
> SET "mesa da janela" "calabresa"
OK
> SET mesa-janela calabresa grande
(error) ERR syntax error
> GET "mesa da janela"
"calabresa"
```

Sem aspas, "grande" virou uma terceira parte do comando, e o Redis não entendeu.

Maiúsculas importam nas **chaves**: `Mesa:4` e `mesa:4` são duas. Nos **comandos**, não: `get` e `GET` são iguais.

## Vale para qualquer tipo

`DEL` e `EXISTS` servem para listas, hashes e todo o resto. `GET`, só para strings:

```text conversa
> RPUSH fila "mesa 4"
(integer) 1
> EXISTS fila
(integer) 1
> GET fila
(error) WRONGTYPE Operation against a key holding the wrong kind of value
> DEL fila
(integer) 1
```

`WRONGTYPE` é o aviso de "este nome guarda outra coisa". Para descobrir o que é, pergunte `TYPE fila`.

> [!atencao] Não existe desfazer
>
> `DEL` não tem lixeira nem pergunta "tem certeza?". Em servidor de produção, leia o nome da chave duas vezes antes do Enter, e confira em qual servidor você está: o endereço aparece no começo da linha do `redis-cli`.
