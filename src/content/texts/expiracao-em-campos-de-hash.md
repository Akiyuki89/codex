> [!definicao]
>
> Antes, o prazo valia para a **chave inteira**. Desde a versão 7.4, cada **campo** de um hash pode vencer sozinho. A ficha continua; só aquela linha desaparece.

> [!analogia] O adesivo de validade na ficha
>
> Na ficha da Dona Rosa há nome, bairro e um **cupom**. O nome vale sempre, mas o cupom é **só até amanhã**. Antes, ou a ficha toda tinha validade, ou nada tinha. Agora há um **adesivo de validade por linha**: o do cupom descola sozinho.

```animacao
adesivo-na-linha-redis
```

## Pôr prazo em um campo

```text conversa
> HSET cliente:7 nome "Rosa" cupom "PIZZA10"
(integer) 2
> HEXPIRE cliente:7 86400 FIELDS 1 cupom
1) (integer) 1
> HTTL cliente:7 FIELDS 3 nome cupom telefone
1) (integer) -1
2) (integer) 86400
3) (integer) -2
```

`FIELDS 1 cupom` quer dizer: "a lista tem **1** campo, e é este". O número vem sempre antes dos nomes.

As respostas vêm uma por campo:

| Comando | Resposta | Quer dizer |
| --- | --- | --- |
| `HEXPIRE` | `1` | Prazo colocado |
| `HEXPIRE` | `2` | O prazo já passou, e o campo foi apagado |
| `HEXPIRE` | `0` | A condição (`NX`, `GT`…) não deixou |
| `HTTL` | `-1` | O campo existe, sem prazo |
| Os dois | `-2` | O campo não existe |

## Ver a linha sumir

```text conversa
> HSET cliente:7 nome "Rosa" cupom "PIZZA10"
(integer) 2
> HPEXPIRE cliente:7 800 FIELDS 1 cupom
1) (integer) 1
> HGETALL cliente:7
1) "cupom"
2) "PIZZA10"
3) "nome"
4) "Rosa"
> HGETALL cliente:7
1) "nome"
2) "Rosa"
```

`HPEXPIRE` é em milissegundos. Um segundo depois, só o nome restou.

## Gravar já com prazo

Desde a versão 8, `HSETEX` faz os dois de uma vez, e `HGETEX` lê renovando o prazo:

```text conversa
> HSETEX sessoes:rosa EX 1800 FIELDS 2 celular "abc" tv "xyz"
(integer) 1
> HTTL sessoes:rosa FIELDS 2 celular tv
1) (integer) 1800
2) (integer) 1800
> HGETEX sessoes:rosa EX 3600 FIELDS 1 celular
1) "abc"
> HTTL sessoes:rosa FIELDS 2 celular tv
1) (integer) 3600
2) (integer) 1800
> HGETDEL sessoes:rosa FIELDS 1 tv
1) "xyz"
> HKEYS sessoes:rosa
1) "celular"
```

Cada aparelho da Rosa vence no seu tempo. `HGETDEL` leu e apagou o da TV.

`HSETEX` aceita ainda `FNX` (só se **nenhum** dos campos existir) e `FXX` (só se **todos** existirem).

## O que mexe no prazo do campo

```text conversa
> HSETEX h EX 100 FIELDS 1 cupom "A"
(integer) 1
> HSET h cupom "B"
(integer) 0
> HTTL h FIELDS 1 cupom
1) (integer) -1
> HSETEX h EX 100 FIELDS 1 usos 1
(integer) 1
> HINCRBY h usos 1
(integer) 2
> HTTL h FIELDS 1 usos
1) (integer) 100
```

Um `HSET` **apaga o prazo**, como o `SET` faz com a chave. O `HINCRBY` mantém. Para trocar o valor sem perder o prazo, use `HSETEX … KEEPTTL`.

## A chave também pode vencer

O prazo do campo e o da chave convivem. Vence o que chegar primeiro. E, quando o **último campo** vence, a ficha some:

```text conversa
> HSETEX tudo PX 300 FIELDS 1 unico x
(integer) 1
> EXISTS tudo
(integer) 0
```

## Para que serve

- Uma ficha de **sessões** por usuário, cada aparelho com o seu prazo.
- **Cupons** e bônus com datas diferentes.
- Um cache de **muitos itens pequenos** sob uma chave só, economizando memória.

Antes disso, a saída era criar uma chave para cada item, com o prazo de sempre.

> [!atencao] Confira a versão e a biblioteca
>
> No Redis 7.2 ou anterior, `HEXPIRE` é comando desconhecido. O Valkey ganhou prazo por campo na versão 9. E bibliotecas antigas não têm a função, mesmo com servidor novo.
