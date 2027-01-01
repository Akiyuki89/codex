> [!definicao]
>
> Alguns comandos existem para **quem administra**, e não para o programa do site. Um `FLUSHALL` digitado na janela errada apaga tudo em segundos. A defesa é garantir que, naquela janela, ele **não funcione**.

> [!analogia] O botão vermelho com tampa
>
> Na cozinha há um botão que **desliga tudo**: fogo, luz e exaustor. Ele é necessário. Mas ninguém o deixa ao lado do interruptor de luz. Fica no alto, **com tampa**, e só o Beto tem a chave.

```animacao
botao-com-tampa-redis
```

## Os comandos da lista

| Comando | O risco |
| --- | --- |
| `FLUSHALL`, `FLUSHDB` | Apagam tudo |
| `KEYS` | Percorre tudo de uma vez e trava os outros |
| `CONFIG SET` | Muda limites, senha e gravação |
| `SHUTDOWN` | Desliga o servidor |
| `DEBUG` | Feito para testes; pode derrubar o servidor |
| `MONITOR` | Mostra os dados de todos passando, e pesa |
| `SAVE` | Trava durante a gravação |
| `REPLICAOF` | Troca todos os dados pelos de outro servidor |
| `MIGRATE`, `RESTORE` | Levam dados embora ou trazem dados de fora |
| `MODULE LOAD` | Carrega código no servidor |

## O jeito atual: ACL

```text conversa
> ACL SETUSER site on >senha-do-site ~* &* +@all -@dangerous -@admin +info
OK
Site> AUTH site senha-do-site
OK
Site> SET mesa:4 calabresa
OK
Site> FLUSHALL
(error) NOPERM User site has no permissions to run the 'flushall' command
Site> KEYS *
(error) NOPERM User site has no permissions to run the 'keys' command
Site> CONFIG GET maxmemory
(error) NOPERM User site has no permissions to run the 'config|get' command
Site> INFO keyspace
"# Keyspace\r\ndb0:keys=1,expires=0,avg_ttl=0,subexpiry=0\r\n"
```

`-@dangerous` tira o grupo inteiro. Depois devolvemos o `INFO`, que é dessa categoria e só informa. Assim é mais seguro que listar um a um: um comando perigoso de uma versão futura já nasce proibido.

E quem administra? Um usuário à parte, com `+@all`, usado por pessoas e não por programas.

### Cuidado com os que também são úteis

`@dangerous` inclui `SORT`, `INFO`, `RESTORE` e `CLIENT LIST`, entre outros. Veja a lista com `ACL CAT dangerous` e devolva só o que fizer falta.

## O jeito antigo: rename-command

```ini antigo.conf
port 6380
rename-command FLUSHALL ""
rename-command KEYS chaves-4471
save ""
daemonize yes
```

```bash
redis-cli -p 6380 FLUSHALL
redis-cli -p 6380 chaves-4471 '*'
```

```text saída
ERR unknown command 'FLUSHALL'
mesa:4
```

Com texto vazio, o comando deixa de existir. Com outro nome, só quem o conhece usa. A documentação o marca como **obsoleto** e manda usar ACL. Os motivos:

- Vale para **todos**, inclusive para você.
- Exige religar.
- Com AOF ou réplica, nomes diferentes de cada lado quebram a leitura.
- Algumas ferramentas chamam `CONFIG` e param de funcionar.

Você ainda o encontrará em servidores antigos.

## O que já vem trancado

Desde o Redis 7, estas portas nascem fechadas, até para quem tem poder total:

```text conversa
> CONFIG SET dir /tmp
(error) ERR CONFIG SET failed (possibly related to argument 'dir') - can't set protected config
> DEBUG SLEEP 0
(error) ERR DEBUG command not allowed. If the enable-debug-command option is set to "local", you can run it from a local connection, otherwise you need to set this option in the configuration file, and then restart the server.
> CONFIG GET enable-*
1) "enable-module-command"
2) "no"
3) "enable-debug-command"
4) "no"
5) "enable-protected-configs"
6) "no"
```

`dir` e `dbfilename` são trancados porque, com eles, alguém com acesso poderia fazer o Redis **gravar um arquivo em qualquer pasta**. Foi assim que muitos servidores abertos foram invadidos. Só se destrancam no `redis.conf`, e não há motivo para isso em um servidor comum.

## Proteção contra você mesmo

A maioria dos `FLUSHALL` desastrosos foi dada por gente da casa, na janela errada.

- Use um usuário **só de leitura** para olhar produção.
- Dê nome e cor diferentes ao terminal de produção.
- Dados que não podem sumir ficam em outra instância, com cópia.

> [!nao] Apagaram tudo. E agora?
>
> Pare o servidor **na hora** com `SHUTDOWN NOSAVE`. Se havia AOF, a última linha do caderno é o `FLUSHALL`, e ela pode ser retirada, desde que não tenha havido uma reescrita. Se havia fotos, a última ainda está no disco, a menos que outra já tenha passado por cima.

> [!atencao] Serviços na nuvem já tiram alguns
>
> Em Redis gerenciados, `CONFIG`, `SAVE`, `REPLICAOF` e outros costumam ser bloqueados, porque quem administra é o provedor. Um programa que depende deles falha só no dia de ir para o ar. Teste cedo no ambiente de verdade.
