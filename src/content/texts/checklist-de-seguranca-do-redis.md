> [!definicao]
>
> Os artigos deste módulo viram uma **lista para conferir**. A ordem importa: cada linha vale mais que a seguinte. Se só der tempo de fazer três, faça as três primeiras.

> [!analogia] A ronda antes de fechar
>
> Toda noite, o Beto faz a **mesma ronda**, com uma **lista na mão**: porta dos fundos trancada, gás fechado, caixa vazio. Ele sabe de cor, e mesmo assim lê. Foi na noite em que confiou na memória que a porta ficou aberta.

```animacao
ronda-do-beto-redis
```

## A lista

| Nº | Conferir | Como |
| --- | --- | --- |
| 1 | A porta não é alcançada pela internet | Testar de outra rede |
| 2 | `bind` só em endereços internos | `CONFIG GET bind` |
| 3 | O usuário `default` tem senha ou está desligado | `ACL LIST` |
| 4 | Cada programa tem o seu usuário | `ACL USERS` |
| 5 | Programas não têm `@dangerous` nem `@admin` | `ACL GETUSER nome` |
| 6 | O processo não roda como root | `ps -o user,args -C redis-server` |
| 7 | Versão com correções recentes | `INFO server` |
| 8 | TLS se a conversa sai da máquina | `CONFIG GET tls-port` |
| 9 | `maxmemory` definido | `CONFIG GET maxmemory` |
| 10 | Comandos de teste e de módulos trancados | `CONFIG GET enable-*` |
| 11 | Arquivos legíveis só pelo Redis | Permissão `600` no `redis.conf` e no `dump.rdb` |
| 12 | Cópias cifradas em outro lugar | Restaurar uma |
| 13 | Alguém olha `ACL LOG` | Alerta |

## Um programa que confere

```js ronda.js
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL }).connect()
const config = async (nome) => (await r.configGet(nome))[nome]
const usuarios = await r.sendCommand(['ACL', 'LIST'])
const padrao = usuarios.find((u) => u.startsWith('user default'))
const info = await r.info('server')

const itens = [
  ['default com senha ou desligado', !(padrao.includes(' on ') && padrao.includes('nopass'))],
  ['bind sem 0.0.0.0', !/0\.0\.0\.0|\*/.test(await config('bind'))],
  ['modo protegido ligado', (await config('protected-mode')) === 'yes'],
  ['há usuários além do default', usuarios.length > 1],
  ['maxmemory definido', Number(await config('maxmemory')) > 0],
  ['DEBUG trancado', (await config('enable-debug-command')) === 'no'],
  ['MODULE trancado', (await config('enable-module-command')) === 'no'],
]
console.log('Redis', info.match(/redis_version:(\S+)/)[1])
for (const [nome, ok] of itens) console.log(ok ? '  ok   ' : '  FALTA', nome)
console.log(itens.filter(([, ok]) => !ok).length, 'pendência(s)')
r.destroy()
```

O resultado:

```text saída
Redis 8.10.3
  FALTA default com senha ou desligado
  FALTA bind sem 0.0.0.0
  FALTA modo protegido ligado
  FALTA há usuários além do default
  FALTA maxmemory definido
  ok    DEBUG trancado
  ok    MODULE trancado
5 pendência(s)
```

O nosso laboratório **reprova**, e está certo: ele só é alcançado de dentro da máquina e não tem dado de ninguém. Vamos consertar o que dá para consertar ao vivo:

```text conversa
> CONFIG SET maxmemory 100mb
OK
> ACL SETUSER site on >senha-do-site ~loja:* +@read +@write -@dangerous
OK
> CONFIG SET protected-mode yes
OK
> CONFIG SET requirepass uma-senha-longa-e-sorteada
OK
```

```text saída
Redis 8.10.3
  ok    default com senha ou desligado
  FALTA bind sem 0.0.0.0
  ok    modo protegido ligado
  ok    há usuários além do default
  ok    maxmemory definido
  ok    DEBUG trancado
  ok    MODULE trancado
1 pendência(s)
```

Ficou o `bind`, que depende de onde o Redis mora.

## Um redis.conf de partida

```ini
bind 127.0.0.1 10.0.0.5
protected-mode yes
aclfile /etc/redis/users.acl
maxmemory 2gb
maxmemory-policy allkeys-lru
enable-protected-configs no
enable-debug-command no
enable-module-command no
```

As três últimas já são assim de fábrica. Escritas, ficam à vista de quem revisar.

## O que não está no servidor

- **No seu programa**: nunca monte um script Lua juntando texto que veio do visitante. Passe-o como argumento.
- **No código**: a senha do Redis não aparece no repositório nem no registro de erros.
- **Na página**: o navegador **nunca** fala direto com o Redis. Há sempre um servidor seu no meio.
- **Nos dados**: o que você não guarda não vaza. Ponha prazo em tudo que é pessoal.

## Acompanhar as correções

Falhas aparecem em qualquer programa. Siga os avisos na página de lançamentos do projeto no GitHub, e atualize a cada correção de segurança. Com uma réplica, dá para atualizar sem parar.

> [!atencao] Seguro uma vez não é seguro para sempre
>
> Alguém vai abrir uma porta "só para testar" e esquecer. Rode a ronda toda semana, de forma automática, e faça-a **falhar com barulho**.
