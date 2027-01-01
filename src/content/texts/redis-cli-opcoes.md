> [!definicao]
>
> O `redis-cli` é mais do que uma janela de conversa. Ele varre chaves, mede atraso, copia o banco, carrega arquivos e cuida de cluster. Aqui estão **todas as opções** da versão 8.10, agrupadas pelo que você quer fazer. Os endereços `10.0.0.5` e `servidor` são inventados: servem de modelo.

> [!analogia] O canivete no bolso do avental
>
> Ana usa a **lâmina** o dia inteiro. Mas o canivete também tem **régua**, **lanterna** e **abridor**. Ela não decorou cada peça. Sabe que **existem**, e olha o cabo quando precisa.

```animacao
canivete-no-avental-redis
```

## Com quem falar

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `-h` e `-p` | Endereço e porta; de fábrica, `127.0.0.1` e `6379` | `redis-cli -h 10.0.0.5 -p 6380` |
| `-u` | Tudo em um endereço só | `redis-cli -u redis://duda@10.0.0.5:6379/0 --askpass` |
| `-n` | Banco numerado | `redis-cli -n 1 DBSIZE` |
| `-s` | Falar por um arquivo de socket, na mesma máquina | `redis-cli -s /run/redis.sock PING` |
| `-t` | Desistir de conectar depois de tantos segundos | `redis-cli -t 2 PING` |
| `-4` e `-6` | Preferir IPv4 ou IPv6 | `redis-cli -4 -h servidor PING` |
| `-c` | Seguir os redirecionamentos do cluster | `redis-cli -c -p 7001 GET mesa:4` |
| `-2` e `-3` | Escolher o protocolo | `redis-cli -3 HGETALL cliente:7` |
| `--name` | Dar nome à conexão, para achá-la no `CLIENT LIST` | `redis-cli --name plantao` |

## Senha

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `--askpass` | Pedir a senha sem mostrá-la | `redis-cli --user duda --askpass` |
| `REDISCLI_AUTH` | Variável de ambiente com a senha | `REDISCLI_AUTH="$SENHA" redis-cli PING` |
| `--user` | Usuário da ACL | `redis-cli --user duda --askpass` |
| `-a` ou `--pass` | Senha na linha; fica no histórico e na lista de processos | Evite |
| `--no-auth-warning` | Calar o aviso do `-a` | |

## Criptografia

| Opção | Para que serve |
| --- | --- |
| `--tls` | Ligar o TLS |
| `--cacert` e `--cacertdir` | Certificado, ou pasta deles, em que confiar |
| `--cert` e `--key` | O certificado e a chave deste cliente |
| `--sni` | Nome do servidor a pedir |
| `--insecure` | Aceitar certificado sem conferir; só em teste |
| `--tls-ciphers` e `--tls-ciphersuites` | Escolher as cifras, até a 1.2 e na 1.3 |

## Como mostrar a resposta

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `--raw` | Valor puro, com acentos | `redis-cli --raw GET mesa:4` |
| `--no-raw` | Com aspas e tipos, mesmo em arquivo | `redis-cli --no-raw GET mesa:4` |
| `--json` | Em JSON | `redis-cli --json HGETALL cliente:7` |
| `--quoted-json` | JSON só com letras sem acento | `redis-cli --quoted-json GET mesa:4` |
| `--csv` | Separado por vírgula | `redis-cli --csv LRANGE fila 0 -1` |
| `-d` | O que pôr entre os itens de uma lista | `redis-cli -d ';' LRANGE fila 0 -1` |
| `-D` | O que pôr entre uma resposta e outra | `redis-cli -D '' --raw DUMP mesa:4` |
| `--show-pushes` | Mostrar ou calar os avisos do RESP3 | `redis-cli -3 --show-pushes no` |
| `-e` | Sair com código de erro se o comando falhar | `redis-cli -e INCR nome` |

```bash
redis-cli --json HGETALL cliente:7
redis-cli --csv LRANGE fila 0 -1
redis-cli -d ';' LRANGE fila 0 -1
redis-cli INCR nome > /dev/null; echo "sem -e: $?"
redis-cli -e INCR nome 2> /dev/null; echo "com -e: $?"
```

```text saída
{"nome":"Rosa","pontos":"12"}
"a","b","c"
a;b;c
sem -e: 0
com -e: 1
```

Sem o `-e`, um script que grava e falha **parece** ter dado certo.

## De onde vem o que é enviado

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `-x` | O último argumento vem da entrada, como um arquivo | `redis-cli -x SET cardapio < cardapio.json` |
| `-X` | O argumento marcado com uma palavra vem da entrada | `redis-cli -X pacote RESTORE mesa:5 0 pacote < mesa.dump` |
| `--eval` | Rodar um script Lua de um arquivo; a vírgula separa chaves de argumentos | `redis-cli --eval vende.lua estoque , 2` |
| `--ldb` | O mesmo, no depurador | `redis-cli --ldb --eval vende.lua estoque , 2` |
| `--ldb-sync-mode` | Depurador que **para** o servidor | Só no seu computador |
| `--quoted-input` | Entender `"\x00"` e outros escapes | `redis-cli --quoted-input SET '"a\x00b"' 1` |
| `--pipe` | Carregar um arquivo enorme de comandos | `redis-cli --pipe < carga.txt` |
| `--pipe-timeout` | Quanto esperar pela última resposta; 30 segundos de fábrica | `redis-cli --pipe --pipe-timeout 60 < carga.txt` |

## Repetir

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `-r` | Repetir tantas vezes; `-1` é sem parar | `redis-cli -r 3 INCR visitas` |
| `-i` | Segundos entre as repetições | `redis-cli -r 10 -i 1 DBSIZE` |

## Investigar as chaves

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `--scan` | Listar chaves aos poucos | `redis-cli --scan --pattern 'mesa:*'` |
| `--bigkeys` | A maior de cada tipo, em **itens** | `redis-cli --bigkeys -i 0.1` |
| `--memkeys` | A maior de cada tipo, em **memória** | `redis-cli --memkeys` |
| `--keystats` | Os dois juntos, com a distribuição | `redis-cli --keystats --top 5` |
| `--hotkeys` | As mais usadas; exige política LFU | `redis-cli --hotkeys` |
| `--pattern` | Filtrar por nome, em todas acima | `redis-cli --bigkeys --pattern 'fila:*'` |
| `--quoted-pattern` | O mesmo, aceitando escapes | `redis-cli --scan --quoted-pattern '"a\x00*"'` |
| `--count` | Quantas olhar por vez; 10 de fábrica | `redis-cli --scan --count 1000` |
| `--memkeys-samples` e `--keystats-samples` | Quantos itens de cada chave medir | `redis-cli --memkeys-samples 100` |
| `--cursor` | Continuar uma varredura interrompida do `--keystats` | `redis-cli --keystats --cursor 1234` |
| `--top` | Quantas mostrar no `--keystats`; 10 de fábrica | `redis-cli --keystats --top 3` |

```bash
redis-cli --bigkeys | grep -E 'Biggest|summary|found'
```

```text saída
[00.00%] Biggest string found so far "mesa:4" with 9 bytes
[00.00%] Biggest list   found so far "fila" with 4 items
[00.00%] Biggest hash   found so far "cliente:7" with 2 fields
Biggest   list found "fila" has 4 items
Biggest   hash found "cliente:7" has 2 fields
Biggest string found "mesa:4" has 9 bytes
```

Com `-i 0.1`, ele descansa um décimo de segundo a cada cem varreduras: demora mais e pesa menos.

## Medir

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `--stat` | Uma linha por segundo: chaves, memória, clientes | `redis-cli --stat` |
| `--latency` | Atraso mínimo, máximo e médio | `redis-cli --latency` |
| `--latency-history` | O mesmo, em janelas de 15 segundos | `redis-cli --latency-history -i 5` |
| `--latency-percentiles` | Acrescentar percentis | `redis-cli --latency --latency-percentiles 50,99` |
| `--latency-dist` | O mesmo, em cores | `redis-cli --latency-dist` |
| `--intrinsic-latency` | Atraso da própria **máquina**; rode no servidor | `redis-cli --intrinsic-latency 10` |
| `--lru-test` | Simular um cache e medir os acertos; grava chaves | `redis-cli --lru-test 1000000` |
| `--vset-recall` | Conferir a precisão de um conjunto de vetores | `redis-cli --vset-recall gosto` |
| `--vset-recall-count`, `-ef` e `-ele` | Ajustes desse teste: quantos, esforço e mistura | `redis-cli --vset-recall gosto --vset-recall-count 10` |

## Copiar

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `--rdb` | Trazer a foto do banco para este computador | `redis-cli --rdb copia.rdb` |
| `--functions-rdb` | Só as funções | `redis-cli --functions-rdb funcoes.rdb` |
| `--replica` | Fingir ser réplica e ver as escritas passando | `redis-cli --replica` |

## Cluster e o resto

| Opção | Para que serve | Exemplo |
| --- | --- | --- |
| `--cluster` | Criar, conferir e mudar um cluster; veja a [folha de cluster](/conceitos/comandos-de-cluster-no-redis) | `redis-cli --cluster check 127.0.0.1:7001` |
| `--verbose` | Falar mais do que está fazendo | |
| `--help` e `--version` | Ajuda e versão | `redis-cli --version` |

## Dentro da conversa

| Digite | Acontece |
| --- | --- |
| `help SET` ou `help @list` | Explica um comando, ou lista um grupo |
| Tab | Completa o nome |
| Seta para cima e Ctrl+R | Volta ou procura no que já foi digitado |
| `3 INCR visitas` | Roda três vezes |
| `CONNECT 10.0.0.5 6379` | Muda de servidor |
| `:set hints` e `:set nohints` | Liga e desliga a dica cinza dos argumentos |
| `clear` e `exit` | Limpa a tela; sai |

Para valer sempre, ponha os `:set` no arquivo `.redisclirc`, na sua pasta pessoal. O histórico fica em `.rediscli_history`. Linhas com `AUTH` não entram nele.

> [!atencao] A senha no histórico
>
> `redis-cli -a senha123` guarda a senha no histórico do terminal e a mostra a quem listar os processos da máquina. Use `--askpass` ou a variável `REDISCLI_AUTH`, vinda de um arquivo que só você lê.
