> [!definicao]
>
> O **redis.conf** é um arquivo de texto com as **regras de funcionamento** do servidor: em que porta atender, quanta memória usar, quando gravar no disco. Cada linha tem um nome e um valor. Linhas que começam com `#` são comentários.

> [!analogia] O cartaz de regras do balcão
>
> Atrás do balcão há um **cartaz**: "atender das 18h às 23h", "no máximo 50 bilhetes no quadro", "foto do quadro a cada hora". Quem chega para abrir a loja lê o cartaz. No meio da noite, o Beto pode **gritar uma regra nova**, e ela vale na hora. Mas, se ninguém passar para o cartaz, amanhã ela foi esquecida.

```animacao
cartaz-de-regras-redis
```

## Um arquivo pequeno

```text redis.conf
# quem pode falar com ele
bind 127.0.0.1
port 6380

# memória
maxmemory 100mb
maxmemory-policy allkeys-lru

# cópia em disco: foto a cada hora, se algo mudou
save 3600 1
```

O servidor lê o arquivo que você indicar na partida:

```bash
redis-server ./pizzaria.conf --daemonize yes
redis-cli -p 6380 CONFIG GET maxmemory
redis-cli -p 6380 CONFIG GET save
```

```text saída
maxmemory
104857600
save
3600 1
```

`100mb` virou 104857600 bytes. O `--daemonize yes` faz o servidor rodar ao fundo; qualquer regra do arquivo pode ser passada assim, com dois traços.

## Onde fica o arquivo

| Instalação | Caminho comum |
| --- | --- |
| Ubuntu e Debian | `/etc/redis/redis.conf` |
| Homebrew em Mac com chip Apple | `/opt/homebrew/etc/redis.conf` |
| Homebrew em Mac com Intel | `/usr/local/etc/redis.conf` |
| Imagem do Docker | Não há; você leva o seu ou passa opções |

Na dúvida, pergunte ao servidor. A resposta vazia quer dizer "liguei sem arquivo":

```bash
redis-cli INFO server | grep config_file
```

```text saída
config_file:
```

## Mudar com o servidor ligado

```text conversa
> CONFIG SET maxmemory 200mb
OK
> CONFIG GET maxmemory
1) "maxmemory"
2) "209715200"
> CONFIG REWRITE
OK
```

O `CONFIG REWRITE` passa a limpo no mesmo arquivo:

```bash
grep maxmemory pizzaria.conf
```

```text saída
maxmemory 200mb
maxmemory-policy allkeys-lru
```

Algumas regras só valem na partida, como o número de threads:

```text conversa
> CONFIG SET io-threads 4
(error) ERR CONFIG SET failed (possibly related to argument 'io-threads') - can't set immutable config
```

*Immutable config* quer dizer "esta não muda com ele ligado". Altere no arquivo e reinicie.

## As regras que você vai mexer primeiro

| Regra | Decide | Padrão |
| --- | --- | --- |
| `bind` | De quais endereços aceitar conexão | Só a própria máquina |
| `port` | A porta | 6379 |
| `requirepass` | A senha do usuário padrão | Sem senha |
| `maxmemory` | O teto de memória | Sem teto |
| `maxmemory-policy` | O que apagar ao encher | `noeviction`: nada, e recusa escritas |
| `save` | Quando tirar a foto | 1 h, 5 min ou 1 min, conforme o movimento |
| `appendonly` | Ligar o diário | `no` |
| `dir` | A pasta dos arquivos | A pasta atual |

O arquivo de exemplo que acompanha o Redis tem mais de 2.700 linhas, quase todas de explicação. Vale como livro de consulta.

> [!nao] Vários arquivos
>
> A linha `include /etc/redis/local.conf` puxa outro arquivo. Coloque-a **no fim**: quando a mesma regra aparece duas vezes, vale a última.

> [!atencao] CONFIG REWRITE precisa de um arquivo
>
> Se o servidor subiu sem `redis.conf`, o comando responde `The server is running without a config file`. E, em contêiner, a mudança se perde se o arquivo não estiver em um volume.
