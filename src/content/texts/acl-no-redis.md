> [!definicao]
>
> **ACL** é a sigla de *access control list*, "lista de controle de acesso". Em vez de uma senha com poder total, você cria **usuários**, e cada um só faz o que foi autorizado. Existe desde o Redis 6.

> [!analogia] Crachás no balcão
>
> O Beto aposentou a palavra de passe. Agora há **crachás**. O do **Caio**, pizzaiolo: "pode **tirar comanda do espeto** e nada mais". O do **Léo**, garçom: "pode **pendurar comanda**, só no espeto da cozinha". O do **Beto**: "pode tudo". Perdeu-se o crachá do Léo? O estrago tem **tamanho de garçom**, e não de dono.

```animacao
crachas-do-balcao-redis
```

## Criando um usuário

```text conversa
> ACL SETUSER leo on >senha-do-leo ~fila:* +lpush +llen
OK
Léo> AUTH leo senha-do-leo
OK
Léo> LPUSH fila:cozinha "2 calabresas"
(integer) 1
Léo> GET cliente:7
(error) NOPERM User leo has no permissions to run the 'get' command
Léo> LPUSH carrinho:7 "oi"
(error) NOPERM No permissions to access a key
```

Lendo a regra, pedaço por pedaço:

| Pedaço | Quer dizer |
| --- | --- |
| `leo` | O nome |
| `on` | Ligado. Sem isso, ele nasce **desligado** |
| `>senha-do-leo` | Uma senha. O Redis guarda só o resumo dela, e não o texto |
| `~fila:*` | Chaves permitidas: as que começam com `fila:` |
| `+lpush +llen` | Comandos permitidos |

O Léo foi barrado duas vezes: uma pelo **comando**, outra pela **chave**. O erro começa com `NOPERM`.

## Todas as peças da regra

| Peça | Efeito |
| --- | --- |
| `+comando` / `-comando` | Permite ou proíbe um comando |
| `+config\|get` | Só um subcomando |
| `+@read` / `-@dangerous` | Permite ou proíbe uma categoria |
| `~padrão` | Chaves que pode ler e escrever |
| `%R~padrão` / `%W~padrão` | Chaves **só para ler** ou **só para escrever** (7.0) |
| `&padrão` | Canais de Pub/Sub |
| `>senha` / `<senha` | Acrescenta ou retira uma senha |
| `nopass` | Entra com qualquer senha. Perigoso |
| `off` | Desliga sem apagar |
| `resetkeys`, `resetpass`, `resetchannels` | Limpa aquela parte |
| `reset` | Volta ao zero |

As peças são lidas **da esquerda para a direita**: `+@all -flushall` é "tudo, menos FLUSHALL"; `-flushall +@all` é "tudo".

`ACL SETUSER` **soma** ao que já existe. Para reescrever, comece com `reset`.

## Categorias

São 22 no núcleo, e os módulos trazem as suas (as oito últimas):

```bash
redis-cli ACL CAT | tr '\n' ' '
redis-cli ACL CAT transaction
```

```text saída
keyspace read write set sortedset list hash string array bitmap hyperloglog geo stream 
pubsub admin fast slow blocking dangerous connection transaction scripting bloom cuckoo 
cms topk tdigest search timeseries json 
unwatch
multi
watch
exec
discard
```

| Categoria | Junta |
| --- | --- |
| `@read` / `@write` | Os que leem e os que mudam dados |
| `@string`, `@hash`, `@list`… | Os de cada tipo |
| `@fast` / `@slow` | Os rápidos e os que podem demorar |
| `@dangerous` | `FLUSHALL`, `KEYS`, `CONFIG`, `SHUTDOWN`… |
| `@admin` | Os de administração |

## Testar antes de entregar

```text conversa
> ACL DRYRUN leo LPUSH fila:cozinha x
OK
> ACL DRYRUN leo DEL fila:cozinha
"User leo has no permissions to run the 'del' command"
> ACL USERS
1) "default"
2) "leo"
> ACL LIST
1) "user default on nopass sanitize-payload ~* &* +@all"
2) "user leo on sanitize-payload #0256bf41c1dd5c1dbe27ca68f8803cf577cca5bd81becfa91f2907ec3c322b33 ~fila:* resetchannels -@all +lpush +llen"
```

`DRYRUN` **simula**: diz se o usuário poderia, sem executar nada. Em `ACL LIST` aparecem os dois usuários: o `default`, com poder total (`+@all`), e o Léo, que começa com `-@all`, "nada", e soma o pouco que pode. A parte depois de `#` é o resumo da senha.

## Quem tentou?

```text conversa
Léo> AUTH leo senha-do-leo
OK
Léo> FLUSHALL
(error) NOPERM User leo has no permissions to run the 'flushall' command
```

```bash
redis-cli ACL LOG 1 | sed -n '4p;8p;10p'
```

```text saída
command
flushall
leo
```

O motivo, o comando e quem foi. Muitas linhas assim costumam ser um programa com a permissão errada. Às vezes, é uma senha que vazou.

## Guardar os usuários

`ACL SETUSER` vale só até o servidor desligar. Há dois lugares para guardar:

| Jeito | Como |
| --- | --- |
| Arquivo só de usuários | `aclfile /etc/redis/users.acl`, e depois `ACL SAVE` e `ACL LOAD` |
| No próprio `redis.conf` | Linhas `user leo on …`, ou `CONFIG REWRITE` |

Escolha um: os dois juntos dão erro ao ligar.

> [!atencao] O default continua aberto
>
> Criar usuários não fecha o `default`. Enquanto ele estiver sem senha e com `+@all`, quem não se identificar tem poder total. Depois de dar um usuário a cada programa, feche com `ACL SETUSER default off`. Antes, confira que você consegue entrar com outro usuário de administração.
