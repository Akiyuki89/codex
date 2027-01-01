> [!definicao]
>
> **Codificação** é o jeito como o Redis arruma um valor **por dentro** da memória. Para você, é sempre um hash ou um conjunto. Para ele, um hash de três campos e um de um milhão merecem **móveis diferentes**.

> [!analogia] A gaveta e o armário
>
> Com dez talheres, o Beto os joga em uma **gaveta**: ocupa nada, e achar o garfo é olhar todos. Com mil talheres, a gaveta vira bagunça. Aí ele compra um **armário com divisórias**: ocupa a parede, mas cada coisa está no seu lugar. Quem pede o garfo **nem percebe a diferença**.

```animacao
gaveta-ou-armario-redis
```

## Ver a troca acontecer

```text conversa
> HSET ficha nome "Rosa" bairro "Lapa"
(integer) 2
> OBJECT ENCODING ficha
"listpack"
> MEMORY USAGE ficha
(integer) 57
> HSET ficha obs "um texto com mais de sessenta e quatro letras, que nao cabe na tira compacta"
(integer) 1
> OBJECT ENCODING ficha
"hashtable"
> MEMORY USAGE ficha
(integer) 275
```

Um único valor longo obrigou a mudança. O limite de fábrica para um hash é **512 campos** e **64 bytes** por valor.

## Os nomes

| Nome | Como é | Na cozinha |
| --- | --- | --- |
| `int` | Um número inteiro puro | Uma ficha com número |
| `embstr` | Texto curto, colado ao nome, até 44 bytes | Bilhete grampeado |
| `raw` | Texto maior, em espaço próprio | Folha à parte |
| `listpack` | Itens em fila, apertados, um atrás do outro | Gaveta |
| `intset` | Só números inteiros, em ordem | Gaveta de moedas |
| `hashtable` | Tabela que acha qualquer item direto | Armário com divisórias |
| `quicklist` | Várias listpacks ligadas | Gavetas empilhadas |
| `skiplist` | Lista ordenada com atalhos | Armário com placas: "de A a F" |

## Cada tipo, pequeno e grande

```text conversa
> SET n 42
OK
> SET curto "calabresa"
OK
> SET longo "um texto com mais de quarenta e quatro letras para mudar"
OK
> OBJECT ENCODING n
"int"
> OBJECT ENCODING curto
"embstr"
> OBJECT ENCODING longo
"raw"
> SADD numeros 1 2 3
(integer) 3
> SADD nomes "Ana" "Caio"
(integer) 2
> OBJECT ENCODING numeros
"intset"
> OBJECT ENCODING nomes
"listpack"
> OBJECT ENCODING placarzinho
"listpack"
> OBJECT ENCODING placar
"skiplist"
> OBJECT ENCODING fila
"quicklist"
```

| Tipo | Pequeno | Grande | Limite de fábrica |
| --- | --- | --- | --- |
| Hash | listpack | hashtable | 512 campos, 64 bytes |
| Set de números | intset | hashtable | 512 itens |
| Set de textos | listpack | hashtable | 128 itens, 64 bytes |
| Sorted set | listpack | skiplist | 128 itens, 64 bytes |
| Lista | listpack | quicklist | Cerca de 8 KB |

## Por que a fila apertada é boa

Parece estranho: procurar item por item não é lento? Com poucos itens, **não**. O processador lê a memória em blocos, e uma tira pequena inteira vem de uma vez. Já um armário espalha as coisas e gasta espaço com as divisórias.

## A skiplist, em um desenho

Imagine as paradas de um trem. Há o **expresso**, que para em poucas, e o **local**, que para em todas. Para chegar à estação 37, você pega o expresso até a 30 e troca para o local.

```text skiplist
expresso: 1 ──────────── 20 ──────────── 40
meio:     1 ──── 10 ──── 20 ──── 30 ──── 40
local:    1 … 9  10 … 19 20 … 29 30 … 37 … 40
```

É assim que um sorted set com um milhão de itens acha uma posição em cerca de vinte passos.

## Mexer nos limites

```text conversa
> CONFIG GET hash-max-listpack-*
1) "hash-max-listpack-entries"
2) "512"
3) "hash-max-listpack-value"
4) "64"
> CONFIG SET hash-max-listpack-value 128
OK
> HSET ficha obs "um texto com mais de sessenta e quatro letras, que nao cabe na tira compacta"
(integer) 1
> OBJECT ENCODING ficha
"listpack"
```

Aumentar economiza memória e gasta mais processador. Meça antes e depois, com os seus dados.

> [!nao] Uma novidade da 8.10
>
> Muitos hashes com **os mesmos campos** podem guardar os nomes dos campos **uma vez só**: são os *hashes compactos*. Vêm desligados; veja `hash-min-template-entries` no `redis.conf` da sua versão.

> [!atencao] Não dependa disto no seu programa
>
> Os nomes mudam entre versões: o que hoje é `listpack` já se chamou `ziplist`. Use `OBJECT ENCODING` para **entender a memória**, e nunca para tomar decisões no código.
