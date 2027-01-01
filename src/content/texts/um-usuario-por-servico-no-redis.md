> [!definicao]
>
> A regra do **menor privilégio** diz: dê a cada um **só o que precisa para trabalhar**. No Redis, isso vira um usuário para cada programa, com os prefixos de chave dele e os comandos dele.

> [!analogia] A chave que só abre a despensa
>
> O entregador de farinha precisa entrar na despensa. O Beto não dá a ele a **chave-mestra**. Dá uma que abre **só a despensa**. Se for perdida, troca-se **uma** fechadura, e o caixa continua fechado.

```animacao
chave-da-despensa-redis
```

## Quem precisa do quê

| Serviço | Faz | Chaves | Comandos |
| --- | --- | --- | --- |
| `site` | Lê o cardápio, guarda sessões e carrinhos, pendura pedidos | `cache:*`, `sessao:*`, `carrinho:*`, `fila:*` | Os de cada tipo que usa |
| `cozinha` | Tira pedidos da fila | `fila:*` | `BLMOVE`, `LREM` |
| `painel` | Mostra números | Tudo, só leitura | `@read`, `INFO` |
| `beto` | Administra | Tudo | Tudo |

## O arquivo

```ini usuarios.acl
user default off
user beto on >chave-do-beto ~* &* +@all
user site on >chave-do-site ~cache:* ~sessao:* ~carrinho:* %W~fila:* &avisos +ping +get +set +del +expire +hset +hgetall +hincrby +lpush +publish
user cozinha on >chave-da-cozinha ~fila:* &avisos +ping +blmove +lrem +subscribe
user painel on >chave-do-painel %R~* +ping +@read +info -keys -@scripting
```

Uma linha por usuário, com `user` na frente. Note `%W~fila:*` no site: ele **pendura** pedidos, sem poder ler a fila.

```bash
redis-server --port 6380 --aclfile "$PWD/usuarios.acl" --daemonize yes
```

## Conferindo com perguntas

O teste que importa tem duas metades: o que **deve** funcionar e o que **não pode** funcionar.

```js conferir.js
import { createClient } from 'redis'
const beto = await createClient({ url: 'redis://beto:chave-do-beto@127.0.0.1:6380' }).connect()

const perguntas = [
  ['site', ['HSET', 'sessao:9', 'nome', 'Rosa'], true],
  ['site', ['LPUSH', 'fila:cozinha', 'pizza'], true],
  ['site', ['FLUSHALL'], false],
  ['site', ['SET', 'fila:cozinha', 'x', 'GET'], false],
  ['cozinha', ['LREM', 'fila:fazendo', '1', 'pizza'], true],
  ['cozinha', ['HGETALL', 'sessao:9'], false],
  ['painel', ['GET', 'cache:cardapio'], true],
  ['painel', ['SET', 'cache:cardapio', 'x'], false],
  ['painel', ['KEYS', '*'], false],
]
for (const [quem, comando, deveria] of perguntas) {
  const pode = (await beto.sendCommand(['ACL', 'DRYRUN', quem, ...comando])) === 'OK'
  const marca = pode === deveria ? 'certo ' : 'ERRADO'
  console.log(marca, quem.padEnd(8), comando.join(' ').padEnd(28), pode ? 'pode' : 'não pode')
}
beto.destroy()
```

O resultado:

```text saída
certo  site     HSET sessao:9 nome Rosa      pode
certo  site     LPUSH fila:cozinha pizza     pode
certo  site     FLUSHALL                     não pode
certo  site     SET fila:cozinha x GET       não pode
certo  cozinha  LREM fila:fazendo 1 pizza    pode
certo  cozinha  HGETALL sessao:9             não pode
certo  painel   GET cache:cardapio           pode
certo  painel   SET cache:cardapio x         não pode
certo  painel   KEYS *                       não pode
```

Guarde esse programa junto dos seus testes. Ele avisa no dia em que alguém "só liberar um pouquinho".

## E o usuário sem nome?

```text conversa
> PING
(error) NOAUTH Authentication required.
> AUTH painel chave-do-painel
OK
> PING
PONG
```

O `default` está desligado: sem entrar, nada feito.

## Como descobrir o que o programa usa

1. Em um ambiente de **teste**, crie o usuário com `+@all` e as chaves certas.
2. Use o sistema por alguns minutos com `MONITOR` ligado em outra janela, e anote os comandos.
3. Reescreva a regra só com eles.
4. Olhe `ACL LOG` na primeira semana. O que foi esquecido aparece ali.

Nunca rode `MONITOR` por muito tempo em produção: ele mostra dados e pesa bastante.

## Mudar sem religar

Edite o arquivo e peça:

```text conversa
> ACL LOAD
OK
> ACL SETUSER painel -@read
OK
> ACL SAVE
OK
```

`ACL LOAD` lê o arquivo de novo; se houver **um erro**, ele recusa tudo e mantém o que estava. `ACL SAVE` faz o contrário: grava no arquivo o que você mudou ao vivo.

```bash
grep -c '#' usuarios.acl
```

```text saída
4
```

Depois do `ACL SAVE`, as senhas em texto viraram **resumos** (`#…`) nas quatro linhas que têm senha.

> [!atencao] Senhas no repositório
>
> O arquivo de exemplo tem senhas à mostra para você entender. Em um projeto, versione as **regras** com um espaço no lugar da senha, e preencha na instalação a partir de um cofre. Mesmo o resumo não deve ser público: uma senha curta é descoberta a partir dele.
