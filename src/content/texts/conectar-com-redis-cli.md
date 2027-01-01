> [!definicao]
>
> **redis-cli** é o programa oficial para conversar com o Redis pelo terminal. *CLI* vem de *command line interface*, uma tela em que você digita em vez de clicar. Ele vem junto na instalação.

> [!analogia] O banquinho na frente do balcão
>
> O `redis-cli` é um **banquinho** em frente à Ana. Você senta, faz um pedido de cada vez e ouve a resposta. Dá para sentar e conversar (modo interativo) ou passar correndo, dizer **uma frase só** e sair (modo direto).

```animacao
banquinho-no-balcao-redis
```

## Modo interativo

Digite `redis-cli` e aperte Enter. Aparece o endereço do servidor, esperando você:

```text terminal
127.0.0.1:6379> SET mesa:4 "calabresa"
OK
127.0.0.1:6379> exit
```

Nesta trilha, encurtamos isso para `>`. O que vem depois do sinal é o que **você** digita:

```text conversa
> SET mesa:4 "calabresa"
OK
> GET mesa:4
"calabresa"
> INCR visitas
(integer) 1
> LRANGE fila 0 -1
(empty array)
> GET mesa:9
(nil)
> INCR mesa:4
(error) ERR value is not an integer or out of range
```

## Ler as respostas

| Você vê | Quer dizer |
| --- | --- |
| `OK` | Feito |
| `"calabresa"` | Um texto |
| `(integer) 1` | Um número |
| `1)`, `2)`… | Uma lista |
| `(empty array)` | Lista vazia |
| `(nil)` | Não existe |
| `(error) …` | Não deu, com o motivo |

## Modo direto

Escreva o comando logo depois do nome. Ele responde e sai. É o jeito usado em scripts:

```bash
redis-cli SET mesa:7 mussarela
redis-cli GET mesa:7
redis-cli EXISTS mesa:7
```

```text saída
OK
mussarela
1
```

Repare que as aspas e o `(integer)` sumiram. Quando a saída não vai para uma tela, o `redis-cli` entrega o valor puro. As opções `--raw` e `--no-raw` escolhem na mão.

> [!nao] Acentos estranhos
>
> No modo interativo, "pão" aparece como `"p\xc3\xa3o"`. O valor está certo; é só o jeito de mostrar. Abra com `redis-cli --raw` para ver os acentos.

## Falar com outro servidor

```bash
redis-cli -h redis.pizzaria.exemplo -p 6379
redis-cli -u rediss://ana@redis.pizzaria.exemplo:6380/0 --askpass
```

| Opção | Para quê |
| --- | --- |
| `-h` | Endereço do servidor |
| `-p` | Porta; a comum é 6379 |
| `-n` | Número do banco, de 0 a 15 |
| `-u` | Tudo junto, como um link; `rediss` com dois "s" usa criptografia |
| `--askpass` | Pede a senha sem mostrá-la |

Os endereços acima são inventados. O comando serve de modelo.

## Pedir ajuda sem sair

```bash
redis-cli help expire
```

```text saída
  EXPIRE key seconds [NX|XX|GT|LT]
  summary: Sets the expiration time of a key in seconds.
  since: 1.0.0
  group: generic
```

Leia assim: o nome, o que precisa vir depois, o que é opcional (entre colchetes), o que faz e desde qual versão. Com `@` e o nome de um grupo, como em `help @hash`, ele lista a família inteira. No modo interativo, a tecla **Tab** completa o nome do comando.

## Truques que você vai usar

Repetir de tempos em tempos, aqui três vezes, a cada meio segundo:

```bash
redis-cli -r 3 -i 0.5 INCR relogio
```

```text saída
1
2
3
```

Mandar um arquivo inteiro de comandos:

```text pedidos.txt
SET mesa:1 calabresa
SET mesa:2 portuguesa
MGET mesa:1 mesa:2
```

```bash
redis-cli < pedidos.txt
```

```text saída
OK
OK
calabresa
portuguesa
```

> [!atencao] Senha na linha de comando fica gravada
>
> `redis-cli -a minhasenha` deixa a senha no histórico do terminal e visível na lista de programas da máquina. Prefira `--askpass`, ou a variável de ambiente `REDISCLI_AUTH`.
