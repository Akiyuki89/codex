> [!definicao]
>
> O `SET` aceita **opções** depois do valor. Com elas, uma ordem só faz o que antes pediria três: **gravar, com prazo, e só se** uma condição for verdadeira. Como é uma ordem só, ninguém entra no meio.

> [!analogia] Reservar a mesa da janela
>
> O Ivo pede a mesa da janela. A Ana não pode olhar, pensar e **depois** escrever: nesse tempo, o Caio reservaria a mesma mesa. Ela tem uma regra: "**escreva só se estiver em branco**, e apague em 15 minutos". Uma frase, um gesto. Quem chega depois ouve "já foi".

```animacao
mesa-da-janela-redis
```

## Gravar com prazo

```text conversa
> SET codigo:rosa 4821 EX 300
OK
> TTL codigo:rosa
(integer) 300
> SET piscada 1 PX 1500
OK
> PTTL piscada
(integer) 1494
```

| Opção | O prazo é |
| --- | --- |
| `EX 300` | Em 300 segundos |
| `PX 1500` | Em 1.500 milissegundos |
| `EXAT …` | Em um momento exato, em segundos |
| `PXAT …` | Em um momento exato, em milissegundos |
| `KEEPTTL` | O que já havia |

Por que não `SET` e depois `EXPIRE`? Porque o programa pode **cair entre os dois**, e a chave ficaria para sempre.

## Só se não existir: NX

*NX* vem de *not exists*.

```text conversa
Ivo> SET mesa:janela "Ivo" NX EX 900
OK
Rosa> SET mesa:janela "Rosa" NX EX 900
(nil)
Rosa> GET mesa:janela
"Ivo"
```

`OK` quer dizer "gravei". `(nil)` quer dizer "não gravei, já existia". Seu programa decide pelo que voltou. É a base da trava entre servidores e de não processar o mesmo pagamento duas vezes.

## Só se existir: XX

Renovar algo sem recriar o que já venceu:

```text conversa
> SET sessao:abc "Rosa" XX EX 1800
(nil)
> SET sessao:abc "Rosa" EX 1800
OK
> SET sessao:abc "Rosa Maria" XX EX 1800
OK
```

Na primeira, a sessão não existia, e nada aconteceu. Sem o `XX`, uma sessão encerrada voltaria à vida.

## Devolver o antigo: GET

```text conversa
> SET placar "2 a 1"
OK
> SET placar "2 a 2" GET
"2 a 1"
> SET placar "9 a 9" NX GET
"2 a 2"
> GET placar
"2 a 2"
```

Cuidado ao juntar `NX` com `GET`: a resposta passa a ser **o valor antigo**. Nesse caso, `(nil)` é que significa "gravei".

## Só se for o que eu vi: IFEQ

Da versão 8.4 em diante, o `SET` **compara antes de trocar**:

```text conversa
> SET preco 42
OK
> SET preco 45 IFEQ 42
OK
> SET preco 50 IFEQ 42
(nil)
> GET preco
"45"
```

| Opção | Grava só se |
| --- | --- |
| `IFEQ valor` | O atual for **igual** a este |
| `IFNE valor` | O atual for **diferente** deste |
| `IFDEQ`, `IFDNE` | O mesmo, comparando um resumo (`DIGEST`) em vez do valor inteiro |

Serve para não apagar a mudança de outra pessoa. O `DELEX` faz o mesmo para apagar:

```text conversa
> SET trava "senha-do-ivo"
OK
> DELEX trava IFEQ "senha-da-rosa"
(integer) 0
> DELEX trava IFEQ "senha-do-ivo"
(integer) 1
```

## Nomes antigos

| Antigo | Hoje |
| --- | --- |
| `SETNX chave valor` | `SET chave valor NX` |
| `SETEX chave 60 valor` | `SET chave valor EX 60` |
| `PSETEX chave 1500 valor` | `SET chave valor PX 1500` |
| `GETSET chave valor` | `SET chave valor GET` |

Os antigos ainda funcionam, mas a documentação os marca como ultrapassados. O `SETNX` tem um defeito a mais: não aceita prazo.

> [!atencao] Reserva sem prazo vira mesa fantasma
>
> `SET … NX` sem `EX` é uma armadilha. Se o programa cair antes de apagar, a mesa fica ocupada para sempre, e ninguém entende por quê. Toda reserva precisa de hora para acabar.
