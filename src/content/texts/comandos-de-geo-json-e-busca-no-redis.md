> [!definicao]
>
> Folha **completa** de cinco famílias: **geo** (lugares), **JSON** (documentos), **busca** (`FT.`), **séries temporais** (`TS.`) e **conjuntos de vetores** (`V`). Todas vêm no Redis 8; em versões anteriores, as quatro últimas eram [módulos](/conceitos/modulos-do-redis) à parte ou não existiam.

> [!analogia] O mapa, o fichário e o gráfico
>
> Na parede do escritório, Beto tem um **mapa** com alfinetes, um **fichário** com folhas dobradas dentro de folhas, um **índice** que diz em que folha está a palavra "atum", o **gráfico** da temperatura do forno e uma **caixa de amostras**: quem gosta desta pizza costuma gostar daquelas.

## Geo: lugares

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `GEOADD` | Guardar lugares: longitude, latitude, nome | `GEOADD mapa -46.633 -23.550 loja -46.640 -23.560 rosa` |
| `GEOPOS` | Ver a posição | `GEOPOS mapa rosa` |
| `GEODIST` | Distância entre dois | `GEODIST mapa loja rosa km` |
| `GEOSEARCH` | Quem está por perto, em círculo ou retângulo | `GEOSEARCH mapa FROMMEMBER loja BYRADIUS 3 km ASC WITHDIST` |
| `GEOSEARCHSTORE` | O mesmo, guardando o resultado | `GEOSEARCHSTORE perto mapa FROMLONLAT -46.63 -23.55 BYBOX 5 5 km` |
| `GEOHASH` | Código curto do lugar, usado em outros mapas | `GEOHASH mapa loja` |

A chave é um sorted set por baixo: apaga-se com `ZREM`, conta-se com `ZCARD`. Os quatro antigos, trocados pelo `GEOSEARCH` na 6.2:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `GEORADIUS` | Círculo em volta de uma posição | `GEORADIUS mapa -46.63 -23.55 3 km` |
| `GEORADIUS_RO` | O mesmo, só leitura | `GEORADIUS_RO mapa -46.63 -23.55 3 km` |
| `GEORADIUSBYMEMBER` | Círculo em volta de um item | `GEORADIUSBYMEMBER mapa loja 3 km` |
| `GEORADIUSBYMEMBER_RO` | O mesmo, só leitura | `GEORADIUSBYMEMBER_RO mapa loja 3 km` |

## JSON: gravar e ler

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `JSON.SET` | Gravar o documento ou uma parte | `JSON.SET p:1 $ '{"nome":"atum","preco":40,"tags":["peixe"],"ativa":true}'` |
| `JSON.GET` | Ler uma ou mais partes | `JSON.GET p:1 $.nome $.preco` |
| `JSON.MGET` | A mesma parte de vários documentos | `JSON.MGET p:1 p:2 $.nome` |
| `JSON.MSET` | Gravar em vários de uma vez | `JSON.MSET p:2 $ '{"nome":"queijo"}' p:1 $.preco 42` |
| `JSON.MERGE` | Juntar mudanças; `null` apaga o campo | `JSON.MERGE p:1 $ '{"preco":45,"obs":"sem cebola"}'` |
| `JSON.DEL` | Apagar uma parte ou tudo | `JSON.DEL p:1 $.obs` |
| `JSON.FORGET` | Outro nome do `JSON.DEL` | `JSON.FORGET p:2` |
| `JSON.CLEAR` | Esvaziar listas e objetos, zerar números | `JSON.CLEAR p:1 $.vendas` |
| `JSON.TYPE` | Ver o tipo de uma parte | `JSON.TYPE p:1 $.tags` |

## JSON: números, textos, sim ou não

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `JSON.NUMINCRBY` | Somar | `JSON.NUMINCRBY p:1 $.preco 5` |
| `JSON.NUMMULTBY` | Multiplicar | `JSON.NUMMULTBY p:1 $.preco 2` |
| `JSON.NUMPOWBY` | Elevar a uma potência | `JSON.NUMPOWBY p:1 $.preco 1` |
| `JSON.STRAPPEND` | Acrescentar a um texto; repare nas duas aspas | `JSON.STRAPPEND p:1 $.nome '" fresco"'` |
| `JSON.STRLEN` | Tamanho de um texto | `JSON.STRLEN p:1 $.nome` |
| `JSON.TOGGLE` | Trocar sim por não | `JSON.TOGGLE p:1 $.ativa` |

## JSON: listas e objetos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `JSON.ARRAPPEND` | Pôr no fim da lista | `JSON.ARRAPPEND p:1 $.tags '"leve"' '"nova"'` |
| `JSON.ARRINSERT` | Pôr em uma posição | `JSON.ARRINSERT p:1 $.tags 0 '"salgada"'` |
| `JSON.ARRINDEX` | Achar a posição de um valor; `-1` é não achou | `JSON.ARRINDEX p:1 $.tags '"leve"'` |
| `JSON.ARRLEN` | Contar | `JSON.ARRLEN p:1 $.tags` |
| `JSON.ARRPOP` | Tirar o último, ou o de uma posição | `JSON.ARRPOP p:1 $.tags -1` |
| `JSON.ARRTRIM` | Guardar só um trecho | `JSON.ARRTRIM p:1 $.tags 0 1` |
| `JSON.OBJKEYS` | Nomes dos campos | `JSON.OBJKEYS p:1 $` |
| `JSON.OBJLEN` | Quantos campos | `JSON.OBJLEN p:1 $` |
| `JSON.DEBUG` | Ver quantos bytes ocupa | `JSON.DEBUG MEMORY p:1 $` |
| `JSON.RESP` | Ver no formato interno de resposta; descontinuado | `JSON.RESP p:1 $.tags` |

| No caminho | Quer dizer |
| --- | --- |
| `$` | O documento inteiro |
| `$.cliente.nome` | Campo dentro de campo |
| `$.itens[0]` e `$.itens[-1]` | O primeiro e o último da lista |
| `$.itens[*].preco` | O preço de todos |
| `$..preco` | Todo `preco`, em qualquer profundidade |
| `$.itens[?(@.preco > 40)]` | Só os que passam no teste |

## Busca: índices

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `FT.CREATE` | Criar um índice sobre hashes ou JSON | `FT.CREATE idx ON HASH PREFIX 1 pizza: SCHEMA nome TEXT tipo TAG preco NUMERIC SORTABLE` |
| `FT.ALTER` | Acrescentar um campo | `FT.ALTER idx SCHEMA ADD obs TEXT` |
| `FT.INFO` | Ver a situação: quantos documentos, falhas | `FT.INFO idx` |
| `FT._LIST` | Listar os índices | `FT._LIST` |
| `FT.ALIASADD` | Dar um apelido ao índice | `FT.ALIASADD cardapio idx` |
| `FT.ALIASUPDATE` | Passar o apelido a outro índice | `FT.ALIASUPDATE cardapio idx` |
| `FT.ALIASLIST` | Ver os apelidos (8.10) | `FT.ALIASLIST idx` |
| `FT.ALIASDEL` | Tirar um apelido | `FT.ALIASDEL cardapio` |

## Busca: perguntar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `FT.SEARCH` | Buscar documentos | `FT.SEARCH idx "@tipo:{salgada} @preco:[30 45]" SORTBY preco LIMIT 0 10` |
| `FT.AGGREGATE` | Agrupar e calcular | `FT.AGGREGATE idx * GROUPBY 1 @tipo REDUCE AVG 1 @preco AS media` |
| `FT.HYBRID` | Juntar busca por palavra e por vetor (8.4) | `FT.HYBRID idv SEARCH atum VSIM @v $q PARAMS 2 q "…"` |
| `FT.EXPLAIN` | Ver como a pergunta foi entendida | `FT.EXPLAIN idx "atum @preco:[0 50]"` |
| `FT.EXPLAINCLI` | O mesmo, mais legível no terminal | `FT.EXPLAINCLI idx atum` |
| `FT.PROFILE` | Rodar medindo cada etapa | `FT.PROFILE idx SEARCH LIMITED QUERY atum` |
| `FT.TAGVALS` | Valores diferentes de um campo TAG | `FT.TAGVALS idx tipo` |
| `FT.SPELLCHECK` | Sugerir correção de palavra | `FT.SPELLCHECK idx atun` |
| `FT.CURSOR READ` | Ler o próximo pedaço de um resultado grande | `FT.CURSOR READ idx 42` |
| `FT.CURSOR DEL` | Encerrar esse resultado | `FT.CURSOR DEL idx 42` |

O número do cursor vem na resposta de um `FT.AGGREGATE` com `WITHCURSOR`. No `FT.HYBRID`, o `"…"` são os bytes do vetor.

| Na pergunta | Combina com |
| --- | --- |
| `atum` | A palavra, em qualquer campo de texto |
| `atum fresco` | As duas |
| `"atum fresco"` | As duas juntas, nessa ordem |
| `-cebola` | Sem essa palavra |
| `choc*` | Começa assim |
| `%atun%` | Com até uma letra errada |
| `@nome:atum` | Só nesse campo |
| `@tipo:{doce}` | Campo TAG, valor exato |
| `@preco:[30 (50]` | De 30 até menos de 50 |

Para "uma ou outra", ponha uma barra em pé entre elas: `atum|queijo`.

## Busca: palavras e sugestões

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `FT.SYNUPDATE` | Dizer que palavras são sinônimas | `FT.SYNUPDATE idx g1 refri refrigerante` |
| `FT.SYNDUMP` | Ver os sinônimos | `FT.SYNDUMP idx` |
| `FT.DICTADD` | Pôr palavras em um dicionário para a correção | `FT.DICTADD sabores atum calabresa` |
| `FT.DICTDUMP` | Ver o dicionário | `FT.DICTDUMP sabores` |
| `FT.DICTDEL` | Tirar palavras | `FT.DICTDEL sabores atum` |
| `FT.SUGADD` | Pôr uma frase no autocompletar, com peso | `FT.SUGADD auto "atum fresco" 5` |
| `FT.SUGGET` | Completar o que a pessoa digitou | `FT.SUGGET auto at FUZZY MAX 3` |
| `FT.SUGLEN` | Contar as frases | `FT.SUGLEN auto` |
| `FT.SUGDEL` | Tirar uma frase | `FT.SUGDEL auto "atum fresco"` |
| `FT.CONFIG GET` | Ver uma opção da busca | `FT.CONFIG GET TIMEOUT` |
| `FT.CONFIG SET` | Mudar; desde a 8, prefira `CONFIG SET search-…` | `FT.CONFIG SET TIMEOUT 500` |
| `FT.CONFIG HELP` | Ler o que a opção faz | `FT.CONFIG HELP TIMEOUT` |
| `FT.DROPINDEX` | Apagar o índice; com `DD`, apaga **também os documentos** | `FT.DROPINDEX idx` |

## Séries temporais

O tempo é em milissegundos; `*` é agora; `-` e `+` são o começo e o fim.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `TS.CREATE` | Criar, com tempo de guarda e etiquetas | `TS.CREATE forno:1 RETENTION 86400000 LABELS loja centro` |
| `TS.ALTER` | Mudar essas opções | `TS.ALTER forno:1 RETENTION 3600000 LABELS loja centro` |
| `TS.ADD` | Pôr uma medida | `TS.ADD forno:1 1000 280` |
| `TS.MADD` | Pôr várias, em várias séries | `TS.MADD forno:1 2000 290 forno:1 3000 300` |
| `TS.INCRBY` | Nova medida igual à última mais um tanto | `TS.INCRBY forno:1 5 TIMESTAMP 4000` |
| `TS.DECRBY` | Igual à última menos um tanto | `TS.DECRBY forno:1 5 TIMESTAMP 5000` |
| `TS.GET` | A última medida | `TS.GET forno:1` |
| `TS.RANGE` | Medidas de um período, com resumo opcional | `TS.RANGE forno:1 - + AGGREGATION avg 2000` |
| `TS.REVRANGE` | O mesmo, da mais nova para a mais velha | `TS.REVRANGE forno:1 - + COUNT 2` |
| `TS.READ` | Medidas a partir de um tempo; pode esperar chegar (8.10) | `TS.READ forno:1 3000 MAX_COUNT 10` |
| `TS.DEL` | Apagar um período | `TS.DEL forno:1 1000 1500` |
| `TS.INFO` | Ver tamanho, etiquetas e regras | `TS.INFO forno:1` |
| `TS.CREATERULE` | Resumir sozinho em outra série, que já precisa existir | `TS.CREATERULE forno:1 forno:1:hora AGGREGATION avg 3600000` |
| `TS.DELETERULE` | Parar de resumir | `TS.DELETERULE forno:1 forno:1:hora` |

Para muitas séries de uma vez, escolhidas pelas **etiquetas**:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `TS.MGET` | A última medida de cada uma | `TS.MGET FILTER loja=centro` |
| `TS.MRANGE` | O período de cada uma | `TS.MRANGE - + FILTER loja=centro` |
| `TS.MREVRANGE` | O mesmo, ao contrário | `TS.MREVRANGE - + FILTER loja=centro` |
| `TS.NRANGE` | Várias séries lado a lado, uma coluna para cada (8.10) | `TS.NRANGE 2 forno:1 forno:2 - +` |
| `TS.NREVRANGE` | O mesmo, ao contrário (8.10) | `TS.NREVRANGE 2 forno:1 forno:2 - +` |
| `TS.QUERYINDEX` | Que séries têm a etiqueta | `TS.QUERYINDEX loja=centro` |
| `TS.QUERYLABELS` | Que etiquetas ou valores existem (8.10) | `TS.QUERYLABELS VALUES loja` |

## Conjuntos de vetores

Um vetor é uma lista de números que resume um item. Itens parecidos têm vetores próximos.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `VADD` | Pôr um item; o `3` é quantos números vêm | `VADD gosto VALUES 3 0.9 0.1 0 atum SETATTR '{"preco":40}'` |
| `VSIM` | Achar os parecidos, com filtro opcional | `VSIM gosto ELE atum COUNT 2 WITHSCORES FILTER ".preco < 60"` |
| `VREM` | Tirar | `VREM gosto velho` |
| `VCARD` | Contar | `VCARD gosto` |
| `VDIM` | Quantos números tem cada vetor | `VDIM gosto` |
| `VEMB` | Ver o vetor de um item; volta aproximado | `VEMB gosto atum` |
| `VISMEMBER` | Perguntar se está (8.2) | `VISMEMBER gosto atum` |
| `VRANGE` | Percorrer em ordem alfabética (8.4) | `VRANGE gosto - + 10` |
| `VRANDMEMBER` | Sortear | `VRANDMEMBER gosto 1` |
| `VSETATTR` | Trocar os dados extras; texto vazio apaga | `VSETATTR gosto atum '{"preco":42}'` |
| `VGETATTR` | Ler os dados extras | `VGETATTR gosto atum` |
| `VLINKS` | Ver os vizinhos no desenho interno | `VLINKS gosto atum` |
| `VINFO` | Ver tipo, tamanho e níveis | `VINFO gosto` |

## Antigos e de uso interno

Não aparecem na documentação de hoje, ou são conversa do próprio Redis. Reconheça, e não use:

| Comando | O que é |
| --- | --- |
| `FT.ADD`, `FT.SAFEADD`, `FT.DEL`, `FT.GET`, `FT.MGET`, `FT.SYNADD` | Da primeira versão da busca; hoje grave com `HSET` ou `JSON.SET` |
| `FT.DROP` | O `FT.DROPINDEX` antigo. **Apaga os documentos** junto |
| `FT._CREATEIFNX`, `FT._ALTERIFNX`, `FT._ALIASADDIFNX`, `FT._ALIASDELIFX`, `FT._DROPIFX`, `FT._DROPINDEXIFX` | Os de mesmo nome, sem erro se já existir ou se faltar |
| `_FT.CONFIG`, `_FT.DEBUG`, `_FT.CURSOR`, `FT.CURSOR GC` | Ajustes e diagnóstico internos |
| `SEARCH.CLUSTERSET`, `SEARCH.CLUSTERREFRESH`, `SEARCH.CLUSTERINFO`, `TIMESERIES.CLUSTERSET`, `TIMESERIES.REFRESHCLUSTER` | Montagem do cluster, feita pelo servidor |

## Do documento à busca

```text conversa
> JSON.SET p:1 $ '{"nome":"atum","preco":40,"tipo":"salgada"}'
OK
> JSON.SET p:2 $ '{"nome":"chocolate","preco":50,"tipo":"doce"}'
OK
> FT.CREATE cardapio ON JSON PREFIX 1 p: SCHEMA $.nome AS nome TEXT $.preco AS preco NUMERIC $.tipo AS tipo TAG
OK
> FT.SEARCH cardapio "@preco:[0 45]" RETURN 2 nome preco
1) (integer) 1
2) "p:1"
3) 1) "nome"
   2) "atum"
   3) "preco"
   4) "40"
> JSON.NUMINCRBY p:1 $.preco 10
"[50]"
> FT.SEARCH cardapio "@preco:[0 45]" RETURN 2 nome preco
1) (integer) 0
```

O índice se atualizou sozinho: com o preço em 50, o atum saiu da faixa.

> [!atencao] FT.DROP não é o FT.DROPINDEX
>
> O antigo `FT.DROP` apaga o índice **e todos os documentos**. O `FT.DROPINDEX` apaga só o índice, a não ser que você escreva `DD`. Tutoriais velhos trazem o primeiro.
