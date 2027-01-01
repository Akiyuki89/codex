> [!definicao]
>
> **Bitmap** é uma fileira de **bits**, quadradinhos que valem 0 ou 1. Serve para marcar sim ou não para muita gente. **HyperLogLog** é um contador esperto que **estima** quantos itens **diferentes** já viu, sem guardar nenhum deles.

> [!analogia] A cartela e o olhômetro
>
> O Beto tem uma **cartela** com um quadradinho numerado para cada cliente. Veio hoje? Pinta o dele. No fim, conta os pintados e sabe exatamente **quem** veio. Na porta da festa da cidade, com milhares de pessoas, não há cartela que baste. Ali fica o seu Zé, com um **olhômetro** treinado: "umas dez mil pessoas diferentes". Ele erra por pouco, e **não anota nome nenhum**.

```animacao
cartela-e-olhometro-redis
```

## Bitmap: a cartela

Cada cliente tem um **número**, e ele é a posição na cartela:

```text conversa
> SETBIT presenca:01-01 7 1
(integer) 0
> SETBIT presenca:01-01 42 1
(integer) 0
> SETBIT presenca:01-01 99 1
(integer) 0
> GETBIT presenca:01-01 42
(integer) 1
> GETBIT presenca:01-01 43
(integer) 0
> BITCOUNT presenca:01-01
(integer) 3
```

`SETBIT` devolve o que **havia antes**, por isso os zeros. `BITCOUNT` conta os pintados.

### Cruzar dias

Quem veio **nos dois** dias? `BITOP AND` compara as cartelas quadradinho por quadradinho:

```text conversa
> BITOP AND nos-dois dia1 dia2
(integer) 13
> BITCOUNT nos-dois
(integer) 1
> BITOP OR em-algum dia1 dia2
(integer) 13
> BITCOUNT em-algum
(integer) 3
> BITPOS nos-dois 1
(integer) 42
```

`AND` é "e", `OR` é "ou". `BITPOS` diz a posição do primeiro pintado: o cliente 42. Desde a 8.2, há também `DIFF`, `ANDOR` e `ONE`.

### Quanto ocupa

```text conversa
> SETBIT grande 99999999 1
(integer) 0
> STRLEN grande
(integer) 12500000
```

12,5 MB para **cem milhões** de pessoas. Mas repare: só uma estava marcada, e o espaço foi todo reservado. Se os números são poucos e espalhados, um set gasta menos.

## HyperLogLog: o olhômetro

```text conversa
> PFADD visitantes "Rosa" "Ivo" "Rosa" "Bia"
(integer) 1
> PFCOUNT visitantes
(integer) 3
> PFADD visitantes "Ivo"
(integer) 0
> PFCOUNT visitantes
(integer) 3
```

Repetidos não contam. `PFADD` devolve 1 quando acha que viu alguém novo. `PF` é homenagem a Philippe Flajolet, autor da ideia.

Agora com cem mil nomes diferentes, comparando com um set:

```text conversa
> EVAL "for i=1,100000 do redis.call('PFADD','hll','cliente:'..i) redis.call('SADD','set','cliente:'..i) end return 1" 0
(integer) 1
> SCARD set
(integer) 100000
> PFCOUNT hll
(integer) 101494
> MEMORY USAGE set
(integer) 4661837
> MEMORY USAGE hll
(integer) 14358
```

O set é exato e ocupa mais de 4 MB. O HyperLogLog errou por 1.494 nomes, 1,5%, e cabe em 14 KB. Os 0,81% da documentação são o erro **típico**, e não um teto. Com **um bilhão** de nomes, ele continuaria do mesmo tamanho.

### Somar dias sem contar duas vezes

```text conversa
> PFADD seg "Rosa" "Ivo"
(integer) 1
> PFADD ter "Rosa" "Lia"
(integer) 1
> PFCOUNT seg ter
(integer) 3
> PFMERGE semana seg ter
OK
> PFCOUNT semana
(integer) 3
```

A Rosa veio nos dois dias e contou **uma** vez.

## Qual usar

| | Set | Bitmap | HyperLogLog |
| --- | --- | --- | --- |
| Resultado | Exato | Exato | Aproximado, erro típico de 0,81% |
| Sabe quem é | Sim | Sim, pelo número | Não |
| Memória | Cresce com os nomes | Cresce com o **maior número** | No máximo 12 KB, fora o cabeçalho |
| Precisa de número por pessoa | Não | Sim | Não |
| Bom para | Até centenas de milhares | Muita gente com IDs em sequência | Visitantes únicos de um site |

> [!nao] Por dentro, os dois são strings
>
> `TYPE presenca:01-01` responde `string`. São bytes comuns, com ordens especiais para lê-los.

> [!atencao] ID gigante estoura a cartela
>
> `SETBIT x 4000000000 1` reserva 500 MB de uma vez, e o Redis para enquanto isso. Se os seus clientes têm códigos como `8f3a-…`, dê a cada um um número pequeno, em sequência.
