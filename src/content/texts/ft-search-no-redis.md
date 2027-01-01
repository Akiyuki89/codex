> [!definicao]
>
> **Índice** é uma lista auxiliar que diz **onde está** cada coisa, como o do fim de um livro. Com ele, o Redis deixa de responder só "me dê `pizza:7`" e passa a responder "**quais pizzas têm bacon e custam até 45?**".

> [!analogia] O fichário com abas
>
> As fichas das pizzas estão em uma caixa. Para achar as que levam bacon, a Ana teria de ler **todas**. Então ela monta um **fichário com abas**: uma por ingrediente, uma por faixa de preço. Ao chegar uma ficha nova, ela já anota o número nas abas certas. Procurar virou **abrir a aba**.

```animacao
fichario-com-abas-redis
```

## Criar o índice

```text conversa
> FT.CREATE idx:pizzas ON HASH PREFIX 1 pizza: SCHEMA nome TEXT descricao TEXT tipo TAG preco NUMERIC SORTABLE
OK
> HSET pizza:1 nome "Calabresa" descricao "calabresa fatiada com cebola" tipo "salgada" preco 42
(integer) 4
> HSET pizza:2 nome "Mussarela" descricao "queijo e tomate" tipo "salgada" preco 38
(integer) 4
> HSET pizza:3 nome "Da casa" descricao "bacon, queijo e cebola" tipo "salgada" preco 55
(integer) 4
> HSET pizza:4 nome "Banana" descricao "banana com canela" tipo "doce" preco 35
(integer) 4
> FT.SEARCH idx:pizzas "cebola" RETURN 2 nome preco
1) (integer) 2
2) "pizza:1"
3) 1) "nome"
   2) "Calabresa"
   3) "preco"
   4) "42"
4) "pizza:3"
5) 1) "nome"
   2) "Da casa"
   3) "preco"
   4) "55"
```

Lendo o `FT.CREATE` em voz alta: "crie o índice `idx:pizzas`, olhando **hashes** cuja chave começa com `pizza:`, e estes campos".

O primeiro número da resposta é **quantas** foram achadas. Ninguém avisou o índice sobre as pizzas novas: ele observa sozinho.

## Os tipos de campo

| Tipo | Serve para | Exemplo de pergunta |
| --- | --- | --- |
| `TEXT` | Palavras, com variações | `cebola` |
| `TAG` | Valor exato | `@tipo:{doce}` |
| `NUMERIC` | Números e faixas | `@preco:[0 40]` |
| `GEO` | Pontos no mapa | `@lugar:[-46.6 -23.5 5 km]` |
| `VECTOR` | Busca por sentido | `KNN` |

## Perguntar

```text conversa
> FT.SEARCH idx:pizzas "@preco:[0 40]" SORTBY preco RETURN 1 nome
1) (integer) 2
2) "pizza:4"
3) 1) "nome"
   2) "Banana"
4) "pizza:2"
5) 1) "nome"
   2) "Mussarela"
> FT.SEARCH idx:pizzas "queijo @preco:[0 40]" NOCONTENT
1) (integer) 1
2) "pizza:2"
> FT.SEARCH idx:pizzas "cebola -bacon" NOCONTENT
1) (integer) 1
2) "pizza:1"
> FT.SEARCH idx:pizzas "@tipo:{doce}" NOCONTENT
1) (integer) 1
2) "pizza:4"
> FT.SEARCH idx:pizzas "bana*" NOCONTENT
1) (integer) 1
2) "pizza:4"
```

| Escrita | Quer dizer |
| --- | --- |
| `queijo cebola` | As duas palavras |
| `queijo \| bacon` | Uma ou outra |
| `-bacon` | Sem bacon |
| `bana*` | Começa com "bana" |
| `%muzarela%` | Aceita uma letra errada |
| `@nome:casa` | Só no campo nome |
| `*` | Tudo |

`NOCONTENT` traz só os nomes das chaves, e `LIMIT 0 10` pagina.

## Somar e agrupar

`FT.AGGREGATE` faz contas sobre o que achou, como o `GROUP BY` do SQL:

```text conversa
> FT.AGGREGATE idx:pizzas "*" GROUPBY 1 @tipo REDUCE COUNT 0 AS quantas REDUCE AVG 1 @preco AS media
1) (integer) 2
2) 1) "tipo"
   2) "salgada"
   3) "quantas"
   4) "2"
   5) "media"
   6) "40"
3) 1) "tipo"
   2) "doce"
   3) "quantas"
   4) "1"
   5) "media"
   6) "35"
```

## Índice sobre JSON

Muda o `ON` e cada campo recebe um caminho e um apelido:

```text conversa
> FT.CREATE idx:ped ON JSON PREFIX 1 pedido: SCHEMA $.cliente AS cliente TEXT $.itens[*].sabor AS sabor TAG
OK
> JSON.SET pedido:1 $ '{"cliente":"Rosa","itens":[{"sabor":"atum"},{"sabor":"milho"}]}'
OK
> FT.SEARCH idx:ped "@sabor:{milho}" NOCONTENT
1) (integer) 1
2) "pedido:1"
```

## Cuidar do índice

```text conversa
> FT._LIST
1) idx:pizzas
> FT.ALTER idx:pizzas SCHEMA ADD estoque NUMERIC
OK
> FT.DROPINDEX idx:pizzas
OK
> EXISTS pizza:1
(integer) 1
```

`FT.DROPINDEX` apaga **só o índice**. Os dados ficam, a menos que você acrescente `DD`.

Para saber por que uma busca está lenta, `FT.PROFILE` mostra o tempo de cada etapa.

> [!nao] Português
>
> O índice entende variações de palavras conforme o idioma: crie com `LANGUAGE portuguese` e "fatiar" também acha "fatiada". O padrão é inglês, e nele essa busca não traz nada.

> [!atencao] Cuidado com o que o usuário digita
>
> Os sinais `@`, `{`, `-`, `|` e `*` têm significado na busca. Se você cola o texto do usuário direto na consulta, ele muda o sentido dela. Use `PARAMS` com `DIALECT 2` para passar valores à parte, ou escape esses sinais antes.
