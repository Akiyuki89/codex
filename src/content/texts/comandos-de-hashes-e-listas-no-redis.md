> [!definicao]
>
> Folha **completa** de três tipos que guardam vários valores em uma chave: o **hash**, por nome; a **lista**, por ordem de chegada; e o **array**, por número de posição, novidade do Redis 8.8.

> [!analogia] Ficha, espeto e gaveteiro
>
> O hash é a **ficha** da cliente: nome, telefone, pontos. A lista é o **espeto** de comandas: entra por uma ponta, sai pela outra. O array é um **gaveteiro numerado**: você abre a gaveta 37 **direto**, mesmo que a 36 esteja vazia.

## Hash: o dia a dia

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `HSET` | Gravar um ou mais campos | `HSET cliente:7 nome Rosa pontos 12 bairro Centro` |
| `HGET` | Ler um campo | `HGET cliente:7 nome` |
| `HMGET` | Ler alguns campos | `HMGET cliente:7 nome pontos` |
| `HGETALL` | Ler a ficha inteira | `HGETALL cliente:7` |
| `HEXISTS` | Ver se o campo existe | `HEXISTS cliente:7 telefone` |
| `HSETNX` | Gravar só se o campo não existir | `HSETNX cliente:7 desde 2026` |
| `HINCRBY` | Somar um inteiro | `HINCRBY cliente:7 pontos 5` |
| `HINCRBYFLOAT` | Somar com casas decimais | `HINCRBYFLOAT cliente:7 credito 2.5` |
| `HDEL` | Apagar campos | `HDEL cliente:7 desde` |
| `HLEN` | Contar os campos | `HLEN cliente:7` |
| `HSTRLEN` | Ver o tamanho de um valor | `HSTRLEN cliente:7 nome` |
| `HKEYS` | Só os nomes dos campos | `HKEYS cliente:7` |
| `HVALS` | Só os valores | `HVALS cliente:7` |
| `HRANDFIELD` | Sortear campos | `HRANDFIELD cliente:7 1 WITHVALUES` |
| `HSCAN` | Percorrer uma ficha grande aos poucos | `HSCAN cliente:7 0 MATCH b* COUNT 50` |
| `HGETDEL` | Ler campos e apagá-los (8.0) | `HGETDEL cliente:7 FIELDS 1 credito` |
| `HMSET` | O `HSET` antigo; prefira `HSET` | `HMSET cliente:7 nome Rosa` |

## Hash: prazo por campo

O pedaço `FIELDS 1 cupom` quer dizer "um campo, chamado cupom".

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `HSETEX` | Gravar campos já com prazo (8.0) | `HSETEX cliente:7 EX 600 FIELDS 1 cupom PIZZA10` |
| `HGETEX` | Ler e mexer no prazo (8.0) | `HGETEX cliente:7 EX 300 FIELDS 1 cupom` |
| `HEXPIRE` | Vencer daqui a tantos segundos | `HEXPIRE cliente:7 60 FIELDS 1 cupom` |
| `HPEXPIRE` | O mesmo, em milissegundos | `HPEXPIRE cliente:7 60000 FIELDS 1 cupom` |
| `HEXPIREAT` | Vencer em uma data, em segundos | `HEXPIREAT cliente:7 1893456000 FIELDS 1 cupom` |
| `HPEXPIREAT` | O mesmo, em milissegundos | `HPEXPIREAT cliente:7 1893456000000 FIELDS 1 cupom` |
| `HTTL` | Quantos segundos faltam | `HTTL cliente:7 FIELDS 1 cupom` |
| `HPTTL` | Quantos milissegundos | `HPTTL cliente:7 FIELDS 1 cupom` |
| `HEXPIRETIME` | Em que data vence, em segundos | `HEXPIRETIME cliente:7 FIELDS 1 cupom` |
| `HPEXPIRETIME` | O mesmo, em milissegundos | `HPEXPIRETIME cliente:7 FIELDS 1 cupom` |
| `HPERSIST` | Tirar o prazo do campo | `HPERSIST cliente:7 FIELDS 1 cupom` |

Gravar o campo de novo com `HSET` **tira** o prazo dele.

## Hash: carga em massa (8.10)

Para criar milhares de fichas com os mesmos campos, ensine os nomes uma vez e mande só os valores. Vale apenas para a conexão que ensinou:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `HIMPORT PREPARE` | Ensinar a lista de campos | `HIMPORT PREPARE ficha nome pontos` |
| `HIMPORT SET` | Criar uma ficha só com os valores, na mesma ordem | `HIMPORT SET cliente:8 ficha Ivo 3` |
| `HIMPORT DISCARD` | Esquecer uma lista de campos | `HIMPORT DISCARD ficha` |
| `HIMPORT DISCARDALL` | Esquecer todas | `HIMPORT DISCARDALL` |

O `HIMPORT SET` troca a ficha inteira, se ela já existir.

## Lista: pôr e tirar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `LPUSH` | Pôr no começo | `LPUSH fila b a` |
| `RPUSH` | Pôr no fim | `RPUSH fila c d e f g h` |
| `LPUSHX` | No começo, só se a lista já existir | `LPUSHX fila z` |
| `RPUSHX` | No fim, só se já existir | `RPUSHX fila i` |
| `LPOP` | Tirar do começo; aceita quantidade | `LPOP fila 2` |
| `RPOP` | Tirar do fim; aceita quantidade | `RPOP fila` |
| `LMPOP` | Tirar da primeira lista que tiver algo | `LMPOP 2 urgente fila LEFT COUNT 1` |

## Lista: ver e arrumar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `LRANGE` | Ver um trecho; `0 -1` é tudo | `LRANGE fila 0 -1` |
| `LLEN` | Contar | `LLEN fila` |
| `LINDEX` | Ver o item de uma posição | `LINDEX fila 0` |
| `LPOS` | Achar a posição de um valor | `LPOS fila d` |
| `LSET` | Trocar o item de uma posição | `LSET fila 0 C` |
| `LINSERT` | Pôr antes ou depois de um valor | `LINSERT fila BEFORE d novo` |
| `LREM` | Tirar itens iguais a um valor; 0 é todos | `LREM fila 0 novo` |
| `LTRIM` | Guardar só um trecho | `LTRIM fila 0 99` |

## Lista: passar para outra

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `LMOVE` | Tirar de uma e pôr em outra, em um passo | `LMOVE fila fazendo LEFT RIGHT` |
| `LMOVEM` | O mesmo, com vários de uma vez (8.10) | `LMOVEM fila fazendo LEFT RIGHT COUNT 2 OBO` |
| `RPOPLPUSH` | O `LMOVE` antigo, do fim para o começo | `RPOPLPUSH fazendo fila` |

`OBO` passa um por um; `BULK` passa o bloco, mantendo a ordem. Troque `COUNT 2` por `EXACTLY 2` para só mover se houver os dois.

## Lista: esperando chegar

Estes seguram a conexão até ter algo, ou até o limite em segundos. Zero é esperar para sempre:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `BLPOP` | Esperar e tirar do começo | `BLPOP fila 5` |
| `BRPOP` | Esperar e tirar do fim | `BRPOP fila 5` |
| `BLMOVE` | Esperar e passar para outra lista | `BLMOVE fila fazendo LEFT RIGHT 5` |
| `BLMOVEM` | Esperar e passar vários (8.10) | `BLMOVEM fila fazendo LEFT RIGHT 5 COUNT 2 BULK` |
| `BLMPOP` | Esperar em várias listas | `BLMPOP 5 2 urgente fila LEFT` |
| `BRPOPLPUSH` | O `BLMOVE` antigo | `BRPOPLPUSH fazendo fila 5` |

## Array: por posição (8.8)

Serve para medidas em ordem, linhas de um arquivo, lugares numerados. Ir direto à posição 500 mil custa o mesmo que ir à primeira.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ARSET` | Gravar a partir de uma posição, em sequência | `ARSET lugares 0 rosa ivo bia` |
| `ARMSET` | Gravar em posições soltas | `ARMSET lugares 10 nina 20 caio` |
| `ARGET` | Ler uma posição | `ARGET lugares 10` |
| `ARMGET` | Ler várias posições | `ARMGET lugares 0 1 15` |
| `ARGETRANGE` | Ler um trecho, com os buracos vazios | `ARGETRANGE lugares 0 3` |
| `ARSCAN` | Ler um trecho **pulando** os buracos | `ARSCAN lugares 0 20 LIMIT 10` |
| `ARGREP` | Procurar por texto em um trecho | `ARGREP lugares 0 20 GLOB ni* WITHVALUES` |
| `ARLEN` | A maior posição usada, mais 1 | `ARLEN lugares` |
| `ARCOUNT` | Quantas posições estão ocupadas | `ARCOUNT lugares` |
| `ARDEL` | Esvaziar posições | `ARDEL lugares 20` |
| `ARDELRANGE` | Esvaziar um trecho | `ARDELRANGE lugares 1 2` |
| `ARINSERT` | Pôr na próxima posição, sem dizer qual | `ARINSERT notas 8 10 9` |
| `ARNEXT` | Ver qual seria a próxima | `ARNEXT notas` |
| `ARLASTITEMS` | Ver os últimos que entraram | `ARLASTITEMS notas 2` |
| `ARSEEK` | Escolher a próxima | `ARSEEK notas 100` |
| `AROP` | Calcular em um trecho: `SUM`, `MIN`, `MAX`, `AND`, `OR`, `XOR`, `MATCH`, `USED` | `AROP notas 0 10 SUM` |
| `ARRING` | Guardar só os últimos N, girando | `ARRING temperatura 3 20 21 22 23` |
| `ARINFO` | Ver os números internos | `ARINFO notas` |

Este tipo **não existe** no Valkey nem em Redis anteriores à 8.8.

## O gaveteiro em ação

```text conversa
> ARSET lugares 0 rosa ivo
(integer) 2
> ARSET lugares 1000000 bia
(integer) 1
> ARLEN lugares
(integer) 1000001
> ARCOUNT lugares
(integer) 3
> ARSCAN lugares 0 1000000
1) 1) (integer) 0
   2) "rosa"
2) 1) (integer) 1
   2) "ivo"
3) 1) (integer) 1000000
   2) "bia"
> ARRING temperatura 3 20 21 22 23
(integer) 0
> ARLASTITEMS temperatura 3
1) "21"
2) "22"
3) "23"
```

Uma posição em um milhão, e só três gavetas ocupadas. O `ARRING` guardou as três últimas medidas; a mais antiga, 20, foi embora.

## Qual dos três?

```ramos
Como você vai procurar?
Pelo nome do campo -> hash
Pela ponta: o próximo ou o último -> lista
Pelo número da posição, com ou sem buracos -> array
Por um pedaço do conteúdo -> JSON com busca
```

> [!atencao] Procurar no meio de uma lista
>
> `LINDEX`, `LINSERT`, `LREM` e `LPOS` andam item por item. Em uma lista de dez itens, tanto faz. Em uma de um milhão, cada um trava o balcão. Se você procura pelo meio, o tipo é outro.
