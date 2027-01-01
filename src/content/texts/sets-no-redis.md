> [!definicao]
>
> **Set** (conjunto) é um saco de itens **sem repetição e sem ordem**. Ele responde muito rápido a uma pergunta: "**isto está aqui?**". E sabe comparar sacos entre si.

> [!analogia] Os potes de etiquetas
>
> O Beto tem um **pote** para cada promoção. Cliente que participa tem o nome colocado no pote. Colocar o mesmo nome duas vezes não adianta: **só há um de cada**. Com dois potes na mão, ele descobre quem está **nos dois**, e manda um brinde.

```animacao
potes-de-promocao-redis
```

## Colocar, perguntar, tirar

```text conversa
> SADD sexta "Rosa" "Ivo"
(integer) 2
> SADD sexta "Rosa"
(integer) 0
> SISMEMBER sexta "Ivo"
(integer) 1
> SISMEMBER sexta "Lia"
(integer) 0
> SCARD sexta
(integer) 2
> SREM sexta "Ivo"
(integer) 1
> SMEMBERS sexta
1) "Rosa"
```

- O segundo `SADD` respondeu 0: a Rosa **já estava**.
- `SISMEMBER` devolve 1 para sim e 0 para não.
- `SCARD` conta os itens, na hora, sem percorrer.

## Cruzar conjuntos

```text conversa
> SINTER sexta sabado
1) "Rosa"
2) "Bia"
> SUNION sexta sabado
1) "Lia"
2) "Rosa"
3) "Ivo"
4) "Bia"
> SDIFF sexta sabado
1) "Ivo"
> SINTERCARD 2 sexta sabado
(integer) 2
```

| Comando | Pergunta | Nome |
| --- | --- | --- |
| `SINTER` | Quem está **nos dois**? | Interseção |
| `SUNION` | Quem está em **algum**? | União |
| `SDIFF` | Quem está no primeiro e **não** no segundo? | Diferença |
| `SINTERCARD` | **Quantos** estão nos dois? | Só a contagem |

Para guardar o resultado em outra chave, use as versões com `STORE`:

```text conversa
> SINTERSTORE brinde sexta sabado
(integer) 2
> SMEMBERS brinde
1) "Rosa"
2) "Bia"
```

## Etiquetas dos dois lados

Para achar pizzas por característica, guarde um conjunto **por etiqueta**:

```text conversa
> SADD tag:sem-carne "mussarela" "margherita" "milho"
(integer) 3
> SADD tag:barata "mussarela" "milho" "calabresa"
(integer) 3
> SINTER tag:sem-carne tag:barata
1) "mussarela"
2) "milho"
```

"Sem carne **e** barata", respondido em uma ordem.

## Sortear

```text conversa
> SRANDMEMBER rifa 2
1) "Rosa"
2) "Bia"
> SCARD rifa
(integer) 4
> SPOP rifa
"Lia"
> SCARD rifa
(integer) 3
```

`SRANDMEMBER` sorteia e **deixa** lá. `SPOP` sorteia e **tira**, para ninguém ganhar duas vezes. O resultado muda a cada vez que você roda.

## Passar de um pote a outro

```text conversa
> SMOVE esperando atendidas "mesa 4"
(integer) 1
> SMEMBERS esperando
1) "mesa 7"
> SMEMBERS atendidas
1) "mesa 4"
```

## Set, lista ou sorted set?

| Preciso de | Use |
| --- | --- |
| Ordem de chegada, com repetição | Lista |
| Sem repetição, sem ordem | Set |
| Sem repetição, **com** ordem por pontos | Sorted set |
| Só a **contagem** de únicos, aproximada | HyperLogLog |

> [!atencao] Cuidado com os grandes
>
> `SMEMBERS`, `SINTER` e `SUNION` olham todos os itens. Com milhões, a fila do Redis para. Use `SSCAN` para percorrer e faça cruzamentos pesados em uma [réplica](/conceitos/redis-em-alta-disponibilidade) ou fora do horário de pico.
