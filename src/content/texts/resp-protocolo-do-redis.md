> [!definicao]
>
> **Protocolo** é um combinado de como conversar. O do Redis se chama **RESP** (*Redis Serialization Protocol*). Ele define como um programa escreve "GET mesa:4" em bytes e como o Redis devolve a resposta.

> [!analogia] O jeito de preencher o bilhete
>
> No balcão do Beto, os bilhetes têm um padrão. O **primeiro sinal** diz o que é: um risquinho para "deu errado", um sinal de mais para "feito". E, antes de cada frase, vem **quantas letras ela tem**, para ninguém se perder se a frase tiver vírgula, aspas ou quebra de linha. Qualquer pessoa que conheça o padrão consegue pedir.

```animacao
bilhete-com-padrao-redis
```

## Falando com ele na mão

Não é preciso biblioteca para conversar. O `nc` é um programa que abre uma conexão e manda texto puro. Cada linha termina com `\r\n`, o "Enter" do protocolo:

```bash
printf 'PING\r\nSET mesa:4 calabresa\r\nGET mesa:4\r\nGET mesa:9\r\nINCR mesa:4\r\n' | nc -w 1 127.0.0.1 6379
```

```text saída
+PONG
+OK
$9
calabresa
$-1
-ERR value is not an integer or out of range
```

Leia uma a uma: `PING` respondeu `PONG`, o `SET` deu `OK`, o `GET` trouxe 9 letras, a mesa 9 não existe (`$-1`) e somar em "calabresa" deu erro.

## O primeiro caractere

| Sinal | Tipo | Exemplo |
| --- | --- | --- |
| `+` | Texto curto | `+OK` |
| `-` | Erro | `-ERR value is not an integer…` |
| `:` | Número inteiro | `:3` |
| `$` | Texto com o tamanho antes | `$9` e depois `calabresa` |
| `*` | Lista de respostas | `*2` e depois duas respostas |
| `$-1` ou `*-1` | Nada | O `(nil)` do redis-cli |

## Como o pedido realmente vai

O texto solto do exemplo é um atalho. Os programas mandam uma **lista de textos**, cada um com o tamanho:

```text pedido
*2
$3
GET
$6
mesa:4
```

"São 2 partes: uma de 3 letras, GET, e outra de 6 letras, mesa:4." Como o tamanho vem antes, o valor pode ter aspas, acentos e até uma foto. O Redis nunca procura onde o texto acaba.

## RESP2 e RESP3

No RESP2, um hash volta como uma lista comum: campo, valor, campo, valor. No RESP3, ele volta como **mapa**, e o programa sabe o que é o quê:

```text conversa
> HGETALL cliente:7
1) "nome"
2) "Rosa"
3) "bairro"
4) "Centro"
> HGETALL cliente:7
1# "nome" => "Rosa"
2# "bairro" => "Centro"
```

A segunda resposta usa `#` e `=>` porque é um mapa de verdade.

| | RESP2 | RESP3 |
| --- | --- | --- |
| Padrão ao conectar | Sim | Não; peça com `HELLO 3` |
| Mapas, conjuntos, decimais | Viram listas e textos | Tipos próprios |
| Avisos do servidor no meio da conversa | Só em conexão separada | Na mesma conexão |
| Desde | Redis 2.0 | Redis 6.0 |

Os clientes modernos escolhem sozinhos. Você só esbarra nisso ao usar [cache no cliente](/conceitos/clientes-e-pool-no-redis) ou ao trocar de biblioteca e ver respostas em outro formato.

> [!atencao] Não é HTTP
>
> Abrir `http://localhost:6379` no navegador não funciona, e o Redis ainda registra um alerta de possível ataque no log e fecha a conexão. Use o `redis-cli`, uma biblioteca ou o Redis Insight.
