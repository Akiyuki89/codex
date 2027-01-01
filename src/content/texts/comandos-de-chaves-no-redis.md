> [!definicao]
>
> Folha **completa** dos comandos que tratam da **chave**, seja qual for o tipo guardado nela: ver, apagar, dar prazo, procurar, copiar e ordenar. São os do grupo *generic* do Redis 8.10.

> [!analogia] O que se faz com qualquer papel
>
> Bilhete, ficha ou placar: todo papel do balcão pode ser **encontrado**, **renomeado**, **copiado**, receber um **cronômetro** ou ir para o **lixo**. Nenhuma dessas ações depende do que está escrito nele.

## Ver e apagar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `EXISTS` | Contar quantas das chaves citadas existem | `EXISTS mesa:4 mesa:9` |
| `TYPE` | Dizer o tipo guardado | `TYPE mesa:4` |
| `TOUCH` | Marcar como usada agora, sem ler | `TOUCH mesa:4` |
| `DEL` | Apagar e liberar a memória na hora | `DEL mesa:6` |
| `UNLINK` | Apagar e liberar a memória aos poucos | `UNLINK mesa:5` |
| `RANDOMKEY` | Sortear o nome de uma chave | `RANDOMKEY` |

`UNLINK` é a escolha para listas e hashes grandes: o nome some na hora, e a limpeza não trava ninguém.

## Prazo

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `EXPIRE` | Vencer daqui a tantos segundos | `EXPIRE mesa:4 600` |
| `PEXPIRE` | O mesmo, em milissegundos | `PEXPIRE mesa:4 600000` |
| `EXPIREAT` | Vencer em uma data, em segundos desde 1970 | `EXPIREAT mesa:4 1893456000` |
| `PEXPIREAT` | O mesmo, em milissegundos | `PEXPIREAT mesa:4 1893456000000` |
| `TTL` | Quantos segundos faltam | `TTL mesa:4` |
| `PTTL` | Quantos milissegundos faltam | `PTTL mesa:4` |
| `EXPIRETIME` | Em que data vence, em segundos | `EXPIRETIME mesa:4` |
| `PEXPIRETIME` | O mesmo, em milissegundos | `PEXPIRETIME mesa:4` |
| `PERSIST` | Tirar o prazo | `PERSIST mesa:4` |

Os quatro que dão prazo aceitam uma condição no fim:

| Condição | Só muda se |
| --- | --- |
| `NX` | A chave **não** tiver prazo |
| `XX` | A chave **já** tiver prazo |
| `GT` | O novo prazo for **maior** |
| `LT` | O novo prazo for **menor**; quem não tem prazo conta como infinito |

```text conversa
> SET mesa:4 calabresa EX 100
OK
> EXPIRE mesa:4 50 GT
(integer) 0
> EXPIRE mesa:4 200 GT
(integer) 1
> TTL mesa:4
(integer) 200
> TTL mesa:99
(integer) -2
```

O primeiro `EXPIRE` devolveu 0: cinquenta não é mais que cem. O prazo de uma chave some quando ela é regravada com `SET`, a não ser com `KEEPTTL`.

## Procurar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SCAN` | Percorrer as chaves aos poucos, sem travar | `SCAN 0 MATCH mesa:* COUNT 100 TYPE string` |
| `KEYS` | Listar todas de uma vez; só em testes | `KEYS mesa:*` |

`SCAN` devolve um **cursor** e um punhado de nomes. Repita com o cursor recebido até ele voltar a ser `0`. Uma chave pode aparecer duas vezes, e um punhado pode vir vazio antes do fim.

| No padrão | Combina com |
| --- | --- |
| `*` | Qualquer coisa, até nada |
| `?` | Uma letra qualquer |
| `[45]` | 4 ou 5 |
| `[^4]` | Qualquer uma menos 4 |
| `[a-c]` | De a até c |
| `\*` | O asterisco de verdade |

## Renomear, copiar, mudar de lugar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `RENAME` | Trocar o nome; **apaga** o destino, se existir | `RENAME mesa:7 mesa:8` |
| `RENAMENX` | Trocar só se o novo nome estiver livre | `RENAMENX mesa:8 mesa:9` |
| `COPY` | Copiar; `REPLACE` permite gravar por cima | `COPY mesa:9 mesa:10 REPLACE` |
| `MOVE` | Levar para outro banco numerado | `MOVE mesa:10 1` |
| `DUMP` | Ver a chave no formato de transporte | `DUMP mesa:9` |
| `RESTORE` | Criar uma chave a partir do `DUMP` | `RESTORE mesa:11 0 "…"` |
| `MIGRATE` | Levar chaves direto para outro servidor | `MIGRATE 10.0.0.2 6379 "" 0 5000 KEYS mesa:4 mesa:9` |

No lugar de `…` vai o pacote que o `DUMP` devolveu. O `0` do `RESTORE` é o prazo em milissegundos: zero é sem prazo. O pacote do `DUMP` só é aceito por um Redis da mesma versão ou mais novo.

## Olhar por dentro

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `OBJECT ENCODING` | Ver o formato interno usado para economizar | `OBJECT ENCODING mesa:4` |
| `OBJECT IDLETIME` | Há quantos segundos ninguém usa | `OBJECT IDLETIME mesa:4` |
| `OBJECT FREQ` | Com que frequência é usada; exige política LFU | `OBJECT FREQ mesa:4` |
| `OBJECT REFCOUNT` | Quantas referências internas existem | `OBJECT REFCOUNT mesa:4` |

## Ordenar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SORT` | Devolver em ordem uma lista ou um conjunto; pode guardar com `STORE` | `SORT precos DESC LIMIT 0 2` |
| `SORT_RO` | O mesmo, sem poder guardar; serve em réplica | `SORT_RO precos` |

Por padrão, ele ordena **números**. Para textos, acrescente `ALPHA`. A lista original fica como estava.

## Esperar a confirmação

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `WAIT` | Esperar que réplicas recebam as suas escritas | `WAIT 1 100` |
| `WAITAOF` | Esperar que cheguem ao disco, aqui e nas réplicas | `WAITAOF 0 0 100` |

Os números são: quantas cópias esperar e o limite em milissegundos. No `WAITAOF`, o primeiro é o disco deste servidor, e o segundo, o das réplicas. A resposta diz **quantas** confirmaram, e cabe a você decidir o que fazer se vierem de menos.

## Procurar em todas, na prática

```bash
redis-cli --scan --pattern 'mesa:*'
redis-cli --scan --pattern 'rascunho:*' | xargs -r redis-cli UNLINK
```

```text saída
mesa:4
mesa:5
2
```

O `redis-cli --scan` cuida do cursor por você. A segunda linha apaga só o que combina com o padrão; rode a primeira parte sozinha antes, para conferir a lista.

> [!atencao] Confundir segundos com milissegundos
>
> `EXPIRE` e `EX` são em segundos; `PEXPIRE` e `PX`, em milissegundos. Trocar um pelo outro faz um cache de cinco minutos durar 0,3 segundo, ou três dias e meio.
