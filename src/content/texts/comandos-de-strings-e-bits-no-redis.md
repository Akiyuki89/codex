> [!definicao]
>
> Folha **completa** de três famílias: as **strings**, os **bits** dentro delas e as estruturas de **contagem aproximada**, que gastam pouca memória e aceitam uma pequena margem de erro.

> [!analogia] Bilhete, chaves de luz e olhômetro
>
> A string é o **bilhete**: um recado. Os bits são um **painel de interruptores**: cada um, ligado ou desligado, e milhares cabem em uma plaquinha. As estruturas aproximadas são o **olhômetro** do Beto: "vieram umas mil pessoas". Ele não anotou nomes, errou por pouco e **não gastou papel**.

## Strings: gravar e ler

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SET` | Gravar; aceita prazo e condição | `SET mesa:4 calabresa EX 600` |
| `GET` | Ler | `GET mesa:4` |
| `MSET` | Gravar várias de uma vez | `MSET mesa:5 atum mesa:6 queijo` |
| `MGET` | Ler várias | `MGET mesa:4 mesa:5 mesa:9` |
| `MSETNX` | Gravar várias só se **nenhuma** existir | `MSETNX mesa:7 a mesa:8 b` |
| `MSETEX` | Gravar várias com o mesmo prazo (8.4) | `MSETEX 2 mesa:7 a mesa:8 b EX 60` |
| `GETEX` | Ler e mexer no prazo | `GETEX mesa:4 EX 60` |
| `GETDEL` | Ler e apagar | `GETDEL mesa:8` |
| `DELEX` | Apagar só se o valor for o esperado (8.4) | `DELEX mesa:7 IFEQ a` |
| `DIGEST` | Ver a impressão digital do valor (8.4) | `DIGEST mesa:4` |

As opções do `SET`:

| Opção | O que faz |
| --- | --- |
| `EX 60` ou `PX 60000` | Prazo em segundos ou em milissegundos |
| `EXAT` ou `PXAT` | Vencer em uma data |
| `KEEPTTL` | Manter o prazo que a chave já tinha |
| `NX` ou `XX` | Só se **não** existir, ou só se **já** existir |
| `IFEQ x` ou `IFNE x` | Só se o valor atual for, ou não for, `x` (8.4) |
| `IFDEQ d` ou `IFDNE d` | O mesmo, comparando pela impressão digital (8.4) |
| `GET` | Devolver o valor antigo |

## Strings: números

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `INCR` | Somar 1 | `INCR visitas` |
| `DECR` | Tirar 1 | `DECR visitas` |
| `INCRBY` | Somar um inteiro | `INCRBY visitas 10` |
| `DECRBY` | Tirar um inteiro | `DECRBY visitas 3` |
| `INCRBYFLOAT` | Somar com casas decimais | `INCRBYFLOAT caixa 42.50` |
| `INCREX` | Somar com limite e prazo juntos (8.8) | `INCREX tentativas:rosa UBOUND 5 EX 60 ENX` |

Dinheiro: guarde em **centavos** e use `INCRBY`. Casas decimais acumulam erro.

## Strings: pedaços

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `APPEND` | Acrescentar no fim | `APPEND mesa:4 " sem cebola"` |
| `STRLEN` | Ver o tamanho em bytes | `STRLEN mesa:4` |
| `GETRANGE` | Ler um pedaço | `GETRANGE mesa:4 0 8` |
| `SETRANGE` | Gravar por cima de um pedaço | `SETRANGE mesa:4 0 C` |
| `LCS` | Achar o que dois textos têm em comum, na ordem | `LCS mesa:4 mesa:5` |

## Strings: os antigos

Continuam funcionando. Para código novo, use o da última coluna:

| Comando | Para que serve | Exemplo | Hoje |
| --- | --- | --- | --- |
| `SETEX` | Gravar com prazo em segundos | `SETEX mesa:4 60 atum` | `SET … EX` |
| `PSETEX` | O mesmo, em milissegundos | `PSETEX mesa:4 60000 atum` | `SET … PX` |
| `SETNX` | Gravar se não existir | `SETNX mesa:12 atum` | `SET … NX` |
| `GETSET` | Trocar e devolver o antigo | `GETSET mesa:4 queijo` | `SET … GET` |
| `SUBSTR` | Ler um pedaço | `SUBSTR mesa:4 0 2` | `GETRANGE` |

## Bits

Cada posição vale 0 ou 1. Serve para presença: o cliente 7 veio hoje? Posição 7.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SETBIT` | Ligar ou desligar uma posição | `SETBIT veio:seg 7 1` |
| `GETBIT` | Ver uma posição | `GETBIT veio:seg 7` |
| `BITCOUNT` | Contar as ligadas | `BITCOUNT veio:seg` |
| `BITPOS` | Achar a primeira 0 ou 1 | `BITPOS veio:seg 1` |
| `BITOP` | Combinar: `AND`, `OR`, `XOR`, `NOT`, `DIFF`, `DIFF1`, `ANDOR`, `ONE` | `BITOP AND veio:sempre veio:seg veio:ter` |
| `BITFIELD` | Guardar muitos números pequenos na mesma chave | `BITFIELD notas SET u4 #0 9 GET u4 #0` |
| `BITFIELD_RO` | Só ler esses números; serve em réplica | `BITFIELD_RO notas GET u4 #0` |

`u4` é um número de 4 bits, de 0 a 15, e `#0` é a primeira vaga desse tamanho.

## HyperLogLog: quantos diferentes?

Conta itens únicos com erro médio de 0,81% e no máximo 12 KB por chave.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `PFADD` | Mostrar um item ao contador | `PFADD visitantes rosa ivo rosa` |
| `PFCOUNT` | Estimar quantos diferentes | `PFCOUNT visitantes` |
| `PFMERGE` | Juntar contadores | `PFMERGE semana visitantes` |

## Filtro de Bloom: já vi isto?

"Não" é certeza. "Sim" pode ser engano, na taxa que você escolheu. Não dá para apagar itens.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `BF.RESERVE` | Criar com taxa de erro e capacidade | `BF.RESERVE cupons 0.01 1000` |
| `BF.ADD` | Pôr um item | `BF.ADD cupons PIZZA10` |
| `BF.MADD` | Pôr vários | `BF.MADD cupons NATAL BETO5` |
| `BF.INSERT` | Pôr, criando o filtro com opções se faltar | `BF.INSERT usados CAPACITY 500 ERROR 0.01 ITEMS a b` |
| `BF.EXISTS` | Perguntar por um | `BF.EXISTS cupons PIZZA10` |
| `BF.MEXISTS` | Perguntar por vários | `BF.MEXISTS cupons NATAL NADA` |
| `BF.CARD` | Quantos itens entraram | `BF.CARD cupons` |
| `BF.INFO` | Ver tamanho, capacidade e camadas | `BF.INFO cupons CAPACITY` |
| `BF.SCANDUMP` | Copiar aos pedaços; comece do 0 | `BF.SCANDUMP cupons 0` |
| `BF.LOADCHUNK` | Recriar com esses pedaços | `BF.LOADCHUNK cupons2 1 "…"` |

## Filtro Cuckoo: igual, mas apaga

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CF.RESERVE` | Criar com capacidade | `CF.RESERVE online 1000` |
| `CF.ADD` | Pôr; o mesmo item pode entrar mais de uma vez | `CF.ADD online rosa` |
| `CF.ADDNX` | Pôr só se ainda não parecer estar | `CF.ADDNX online rosa` |
| `CF.INSERT` | Pôr vários | `CF.INSERT online ITEMS ivo bia` |
| `CF.INSERTNX` | Pôr vários, só os novos | `CF.INSERTNX online ITEMS ivo nina` |
| `CF.EXISTS` | Perguntar por um | `CF.EXISTS online rosa` |
| `CF.MEXISTS` | Perguntar por vários | `CF.MEXISTS online rosa leo` |
| `CF.COUNT` | Quantas vezes o item pode estar lá | `CF.COUNT online rosa` |
| `CF.DEL` | Apagar uma vez | `CF.DEL online rosa` |
| `CF.INFO` | Ver tamanho e ocupação | `CF.INFO online` |
| `CF.COMPACT` | Juntar camadas para economizar; sem página oficial | `CF.COMPACT online` |
| `CF.SCANDUMP` | Copiar aos pedaços | `CF.SCANDUMP online 0` |
| `CF.LOADCHUNK` | Recriar com esses pedaços | `CF.LOADCHUNK online2 1 "…"` |

Só apague do Cuckoo o que você **tem certeza** de ter posto: apagar outro item pode levar o errado.

## Count-Min: quantas vezes?

A contagem pode vir **maior** que a real, nunca menor.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CMS.INITBYPROB` | Criar pela margem de erro | `CMS.INITBYPROB pedidos 0.001 0.01` |
| `CMS.INITBYDIM` | Criar pelo tamanho da tabela | `CMS.INITBYDIM soma 2000 7` |
| `CMS.INCRBY` | Somar em um item | `CMS.INCRBY pedidos atum 3 queijo 1` |
| `CMS.QUERY` | Perguntar a contagem | `CMS.QUERY pedidos atum` |
| `CMS.INFO` | Ver as medidas e o total | `CMS.INFO pedidos` |
| `CMS.MERGE` | Juntar contadores do mesmo tamanho | `CMS.MERGE soma 1 pedidos` |

## Top-K: quais são os mais pedidos?

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `TOPK.RESERVE` | Criar, dizendo quantos lugares | `TOPK.RESERVE sabores 3` |
| `TOPK.ADD` | Contar 1 para cada item; devolve quem saiu da lista | `TOPK.ADD sabores atum queijo atum` |
| `TOPK.INCRBY` | Contar mais de uma vez | `TOPK.INCRBY sabores calabresa 5` |
| `TOPK.LIST` | Ver a lista, com ou sem contagem | `TOPK.LIST sabores WITHCOUNT` |
| `TOPK.QUERY` | Perguntar se está entre os primeiros | `TOPK.QUERY sabores atum` |
| `TOPK.COUNT` | Contagem de um item; descontinuado | `TOPK.COUNT sabores atum` |
| `TOPK.INFO` | Ver as medidas | `TOPK.INFO sabores` |

## T-digest: qual é o tempo de 95% das entregas?

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `TDIGEST.CREATE` | Criar | `TDIGEST.CREATE entregas` |
| `TDIGEST.ADD` | Pôr medidas | `TDIGEST.ADD entregas 20 25 30 32 90` |
| `TDIGEST.QUANTILE` | Até que valor ficam 50%, 95% | `TDIGEST.QUANTILE entregas 0.5 0.95` |
| `TDIGEST.CDF` | Que fração fica abaixo de um valor | `TDIGEST.CDF entregas 30` |
| `TDIGEST.MIN` | A menor medida | `TDIGEST.MIN entregas` |
| `TDIGEST.MAX` | A maior medida | `TDIGEST.MAX entregas` |
| `TDIGEST.TRIMMED_MEAN` | Média sem as pontas | `TDIGEST.TRIMMED_MEAN entregas 0.1 0.9` |
| `TDIGEST.RANK` | Quantas medidas são menores que o valor | `TDIGEST.RANK entregas 30` |
| `TDIGEST.REVRANK` | Quantas são maiores | `TDIGEST.REVRANK entregas 30` |
| `TDIGEST.BYRANK` | O valor em uma posição, a partir do menor | `TDIGEST.BYRANK entregas 0` |
| `TDIGEST.BYREVRANK` | O valor em uma posição, a partir do maior | `TDIGEST.BYREVRANK entregas 0` |
| `TDIGEST.MERGE` | Juntar vários em um | `TDIGEST.MERGE semana:t 1 entregas` |
| `TDIGEST.INFO` | Ver as medidas internas | `TDIGEST.INFO entregas` |
| `TDIGEST.RESET` | Esvaziar | `TDIGEST.RESET entregas` |

## De uso interno

Existem para quem testa o próprio Redis. Ficam aqui só para a lista fechar:

| Comando | O que é |
| --- | --- |
| `PFDEBUG`, `PFSELFTEST` | Teste interno do HyperLogLog |
| `BF.DEBUG`, `CF.DEBUG` | Retrato interno dos filtros |

## Três respostas juntas

```text conversa
> BF.MEXISTS cupons NATAL PASCOA
1) (integer) 1
2) (integer) 0
> TOPK.LIST sabores WITHCOUNT
1) "atum"
2) (integer) 3
3) "queijo"
4) (integer) 2
> PFCOUNT visitantes
(integer) 3
```

> [!atencao] Usar aproximação onde se paga
>
> Contar visitas com erro de 0,8% é ótimo. Conferir se um cupom foi **usado** só com o filtro de Bloom pode recusar um cliente honesto. Use o filtro para descartar depressa, e o banco para a palavra final.
