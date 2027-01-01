> [!definicao]
>
> **String** é o tipo mais básico do Redis: **um nome, um conteúdo**. O conteúdo pode ser uma palavra, um número, um JSON inteiro ou até uma imagem pequena. Para o Redis, é uma fila de bytes, e ele não olha o que há dentro.

> [!analogia] O bilhete com etiqueta
>
> No quadro do Beto, a string é um **bilhete preso com um ímã**. Na etiqueta, o nome: `mesa:4`. No papel, o que você quiser. Dá para trocar o papel, ler só a primeira linha ou escrever mais no fim. E, se no papel há só um **número**, a Ana sabe somar sem levar o bilhete embora.

```animacao
bilhete-com-etiqueta-redis
```

## Escrever, ler, medir

```text conversa
> SET mesa:4 "calabresa"
OK
> GET mesa:4
"calabresa"
> STRLEN mesa:4
(integer) 9
> APPEND mesa:4 ", sem cebola"
(integer) 21
> GET mesa:4
"calabresa, sem cebola"
```

`STRLEN` diz o tamanho em **bytes**. Letras com acento ocupam dois, então "pão" tem tamanho 4. `APPEND` escreve no fim e devolve o novo tamanho.

## Um pedaço do texto

As posições começam em **zero**. Números negativos contam do fim: -1 é a última letra.

```text conversa
> GETRANGE pedido 0 9
"2027-01-01"
> GETRANGE pedido 11 -1
"calabresa"
> SETRANGE pedido 11 "mussarela"
(integer) 20
> GET pedido
"2027-01-01 mussarela"
```

## Guardar um objeto pronto

É comum guardar um JSON como texto:

```text conversa
> SET cardapio:hoje '{"calabresa":42,"mussarela":38}'
OK
> GET cardapio:hoje
"{\"calabresa\":42,\"mussarela\":38}"
```

Funciona bem quando você **sempre lê tudo junto**. Para mudar só um preço, seria preciso trazer o texto, alterar e gravar de volta. Nesse caso, use um [hash](/conceitos/hashes-no-redis) ou o tipo [JSON](/conceitos/json-no-redis).

## Números

```text conversa
> SET estoque:calabresa 10
OK
> INCRBY estoque:calabresa 5
(integer) 15
> DECR estoque:calabresa
(integer) 14
> INCRBYFLOAT caixa 42.50
"42.5"
```

A conta acontece **no servidor**, em uma ordem só. Duas pessoas somando ao mesmo tempo não se atrapalham.

Desde o Redis 8.8, o `INCREX` soma **com limite e prazo**, tudo junto. Aqui, no máximo 3, por 60 segundos:

```text conversa
> INCREX tentativas:ana UBOUND 3 EX 60 ENX
1) (integer) 1
2) (integer) 1
> INCREX tentativas:ana UBOUND 3 EX 60 ENX
1) (integer) 2
2) (integer) 1
> INCREX tentativas:ana UBOUND 3 EX 60 ENX
1) (integer) 3
2) (integer) 1
> INCREX tentativas:ana UBOUND 3 EX 60 ENX
1) (integer) 3
2) (integer) 0
```

A resposta traz o total e quanto foi somado. Na quarta vez, somou **zero**: bateu no teto. `ENX` põe o prazo só quando ainda não há um.

## Ler e mexer ao mesmo tempo

| Comando | Faz em um passo |
| --- | --- |
| `GETDEL` | Lê e apaga |
| `GETEX` | Lê e muda o prazo |
| `SET … GET` | Grava e devolve o valor **antigo** |

```text conversa
> SET cupom:ana "PIZZA10"
OK
> GETDEL cupom:ana
"PIZZA10"
> GETDEL cupom:ana
(nil)
> SET mesa:4 "portuguesa" GET
"calabresa, sem cebola"
> SET mesa:4 "margherita" GET
"portuguesa"
```

O cupom foi usado **uma** vez. Na segunda, já não existia.

## Comparar dois textos

`LCS` acha as letras que aparecem **nos dois textos, na mesma ordem**, mesmo com buracos no meio. Serve para medir o quanto eles se parecem:

```text conversa
> MSET a "calabresa com cebola" b "calabresa sem cebola"
OK
> LCS a b
"calabresa m cebola"
> LCS a b LEN
(integer) 18
```

## Comparar antes de trocar

Desde a 8.4, dá para gravar só **se o valor ainda for o que você viu**:

```text conversa
> SET preco "42"
OK
> SET preco "45" IFEQ "42"
OK
> SET preco "50" IFEQ "42"
(nil)
> GET preco
"45"
```

A última foi recusada com `(nil)`: o preço já não era 42. Para apagar com a mesma condição, há o `DELEX`.

> [!atencao] O limite é 512 MB, e você não quer chegar perto
>
> Um valor de 50 MB faz a fila inteira esperar enquanto ele viaja. Tente ficar abaixo de 100 KB. Passou disso, divida em várias chaves ou guarde em outro lugar.
