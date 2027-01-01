> [!definicao]
>
> **Invalidar** um cache é remover uma cópia que **não vale mais**. O dado mudou no banco, e a cópia no Redis ficou para trás. Saber **quando** apagar e **o quê** é a parte mais difícil de usar cache.

> [!analogia] O preço velho no quadro
>
> O Beto subiu a calabresa para 45 **no livro**. No quadro continua 42. Por uma hora, cada cliente discute com a Ana. O erro não foi subir o preço: foi **esquecer de passar o apagador** no quadro. Repare: bastava **apagar**. Com o lugar vazio, a Ana iria ao livro e copiaria o certo.

```animacao
preco-velho-no-quadro-redis
```

## Quatro jeitos

| Jeito | Como | Quando |
| --- | --- | --- |
| **Prazo** | `EX 300` | Sempre, como rede de segurança |
| **Apagar ao mudar** | `DEL` ou `UNLINK` depois de gravar no banco | Dados com chave conhecida |
| **Versão no nome** | `cardapio:v8` no lugar de `cardapio:v7` | Invalidar muita coisa de uma vez |
| **Etiquetas** | Um set com os nomes ligados a um assunto | Uma mudança que afeta várias páginas |

## Apagar ou gravar o novo?

Apagar. Veja o que acontece se duas pessoas mudam o preço quase juntas e cada uma grava **nos dois**:

| Momento | Ana | Caio |
| --- | --- | --- |
| 1 | Livro: 45 | |
| 2 | | Livro: 50 |
| 3 | | Quadro: 50 |
| 4 | Quadro: **45** | |

O livro diz 50 e o quadro, 45, e ninguém vai corrigir. Com `DEL` nos passos 3 e 4, o quadro ficaria **vazio**, e o próximo leitor copiaria 50.

## Versão no nome

Um número diz qual geração vale. Somar um **aposenta tudo** sem apagar nada:

```text conversa
> SET cardapio:versao 7
OK
> SET cardapio:7:centro "precos antigos" EX 3600
OK
> INCR cardapio:versao
(integer) 8
> GET cardapio:versao
"8"
> GET cardapio:8:centro
(nil)
```

O programa lê a versão, monta o nome e não acha nada na 8: vai ao banco. As chaves da 7 vencem sozinhas.

## Etiquetas

A página da calabresa, a do cardápio e a da promoção usam o mesmo preço. Cada vez que você guarda uma página, **anota o nome dela** no set da etiqueta:

```text conversa
> SET pagina:cardapio "<html>" EX 600
OK
> SET pagina:promo "<html>" EX 600
OK
> SADD tag:calabresa pagina:cardapio pagina:promo
(integer) 2
> SMEMBERS tag:calabresa
1) "pagina:cardapio"
2) "pagina:promo"
> UNLINK pagina:cardapio pagina:promo tag:calabresa
(integer) 3
```

Mudou a calabresa? Leia o set e apague tudo que está nele.

## A corrida escondida

Mesmo apagando, existe um caso raro:

1. Rosa não acha o preço no quadro e lê **42** no livro.
2. O Beto muda o livro para 45 e apaga o quadro (que já estava vazio).
3. Rosa, atrasada, escreve **42** no quadro.

O velho voltou. É raro, e o **prazo** limita o estrago a alguns minutos. Se nem isso serve, guarde a versão junto do valor e só grave se for mais nova, com um [script](/conceitos/scripts-no-redis-em-lua).

> [!nao] Os eventos do banco ajudam
>
> Em sistemas maiores, um programa acompanha o diário de mudanças do banco e apaga as chaves certas. Assim, até uma mudança feita à mão no banco limpa o quadro.

> [!atencao] Nunca use FLUSHALL para invalidar
>
> Apagar tudo resolve o preço velho e cria um problema maior: todos os clientes vão ao banco ao mesmo tempo. Apague só o que mudou.
