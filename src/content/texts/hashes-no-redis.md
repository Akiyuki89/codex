> [!definicao]
>
> **Hash** é um valor com **vários campos**, cada um com seu conteúdo. É a escolha natural para representar **uma coisa com características**: um cliente, um produto, uma configuração.

> [!analogia] A ficha do cliente
>
> Com bilhetes soltos, a Dona Rosa teria um para o nome, outro para o bairro e outro para os pontos. O Beto prefere **uma ficha**: no alto, `cliente:7`; embaixo, linhas com "nome", "bairro", "pontos". Se ela muda de bairro, ele **corrige só aquela linha**.

```animacao
ficha-da-rosa-redis
```

## Criar e ler

```text conversa
> HSET cliente:7 nome "Rosa" bairro "Centro" pontos 30
(integer) 3
> HGET cliente:7 nome
"Rosa"
> HMGET cliente:7 nome pontos telefone
1) "Rosa"
2) "30"
3) (nil)
> HGETALL cliente:7
1) "nome"
2) "Rosa"
3) "bairro"
4) "Centro"
5) "pontos"
6) "30"
```

- `HSET` responde quantos campos **novos** criou.
- `HMGET` traz vários de uma vez, e o que não existe vem como `(nil)`.
- `HGETALL` traz a ficha inteira: um campo, o valor dele, o próximo campo…

## Mudar um campo só

```text conversa
> HSET cliente:7 bairro "Lapa"
(integer) 0
> HINCRBY cliente:7 pontos 12
(integer) 42
> HEXISTS cliente:7 telefone
(integer) 0
> HSETNX cliente:7 nome "Outra Rosa"
(integer) 0
> HGET cliente:7 nome
"Rosa"
```

`HSET` respondeu 0: o campo já existia e foi trocado. `HINCRBY` somou no servidor. `HSETNX` só grava se o campo **não existir**, e por isso a Rosa continua Rosa.

## Apagar e contar

```text conversa
> HDEL cliente:7 bairro
(integer) 1
> HLEN cliente:7
(integer) 2
> HKEYS cliente:7
1) "nome"
2) "pontos"
> HVALS cliente:7
1) "Rosa"
2) "42"
> HDEL cliente:7 nome pontos
(integer) 2
> EXISTS cliente:7
(integer) 0
```

Quando o último campo sai, **a chave some** sozinha. Isso vale para todos os tipos com vários itens.

## Hash ou JSON em uma string?

| | Hash | String com JSON |
| --- | --- | --- |
| Mudar um campo | Uma ordem | Ler tudo, mudar, gravar tudo |
| Dois programas mudando campos diferentes | Sem conflito | Um apaga o trabalho do outro |
| Listas dentro | Não | Sim |
| Ler tudo | `HGETALL` | `GET` |
| Prazo por campo | Sim, desde a 7.4 | Não |

## Fichas pequenas ocupam pouco

O Redis guarda um hash pequeno de forma compacta. Compare cem clientes em um hash de três campos com três chaves soltas por cliente:

```text conversa
> EVAL "for i=1,100 do redis.call('HSET','c:'..i,'nome','Rosa','bairro','Lapa','pontos',i) end return 1" 0
(integer) 1
> EVAL "for i=1,100 do redis.call('MSET','s:'..i..':nome','Rosa','s:'..i..':bairro','Lapa','s:'..i..':pontos',i) end return 1" 0
(integer) 1
> EVAL "local a,b=0,0 for i=1,100 do a=a+redis.call('MEMORY','USAGE','c:'..i) for _,x in ipairs({'nome','bairro','pontos'}) do b=b+redis.call('MEMORY','USAGE','s:'..i..':'..x) end end return {'hash: '..a,'soltas: '..b}" 0
1) "hash: 6592"
2) "soltas: 10992"
```

Os números são bytes. Juntar o que anda junto economiza memória.

## Mais comandos

| Comando | Faz |
| --- | --- |
| `HSTRLEN` | Tamanho do valor de um campo |
| `HRANDFIELD` | Sorteia campos |
| `HINCRBYFLOAT` | Soma com casas decimais |
| `HGETDEL` | Lê campos e os apaga (8.0) |
| `HSCAN` | Percorre uma ficha enorme em pedaços |

> [!atencao] Hash não tem gavetas dentro
>
> O valor de um campo é sempre texto ou número. Guardar um JSON dentro do campo é possível, mas você volta ao problema de ler e regravar. Para dados com listas dentro de listas, use o tipo [JSON](/conceitos/json-no-redis).
