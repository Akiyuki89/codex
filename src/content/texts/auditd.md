> [!definicao]
>
> O **auditd** é o serviço que grava os eventos de **auditoria do núcleo** do Linux. Como quem anota é o núcleo, o programa observado não escolhe o que contar.

> [!analogia] O livro de visitas do museu
>
> O **museu** não põe um vigia em cada quadro. Põe um **livro** na porta das três salas que importam: a das joias, a dos mapas e a do cofre. Quem entra, **assina**: nome, hora, o que veio fazer. A página já vem com uma **etiqueta**, “joias”, para achar depois. E o livro fica **parafusado** na mesa: nem o diretor arranca sem que todos percebam.

```animacao
livro-de-visitas-cy
```

## As regras

Ligamos uma máquina virtual Linux e escrevemos quatro regras:

```text portal.rules
-D
-b 8192

-a always,exit -F arch=b64 -F path=/etc/passwd -F perm=wa -F key=contas
-a always,exit -F arch=b64 -F path=/etc/shadow -F perm=wa -F key=contas
-a always,exit -F arch=b64 -F path=/etc/sudoers -F perm=wa -F key=poderes
-a always,exit -F arch=b64 -S execve -F uid=deploy -F key=execucao
```

| Parte | Significa |
| --- | --- |
| `path=/etc/passwd` | A sala: a lista de contas |
| `perm=wa` | Avise ao **escrever** ou mudar **atributos** |
| `key=contas` | A etiqueta para procurar depois |
| `-S execve -F uid=deploy` | Todo programa que a conta `deploy` rodar |

Regras antigas usam a forma `-w /etc/passwd -p wa -k contas`. Ela funciona, e a versão que testamos, a 4.2.1, avisa que é **mais lenta**.

## Uma conta nasce

Criamos uma conta na máquina e procuramos pela etiqueta, com `ausearch -k contas -i`. Um dos registros, encurtado:

```text saída
type=PROCTITLE : proctitle=useradd -m suporte2
type=PATH      : name=/etc/passwd mode=file,644 ouid=root nametype=NORMAL
type=CWD       : cwd=/root
type=SYSCALL   : syscall=open success=yes auid=unset uid=root tty=ttyS0
                 comm=useradd exe=/usr/sbin/useradd key=contas
```

Quatro linhas, um evento: **o que** foi digitado, **que arquivo**, **de que pasta** e **quem**.

O campo `auid` é o mais valioso em um servidor: é a conta com que a pessoa **entrou**, e continua a mesma depois de um `sudo`. No nosso teste está `unset`, porque entramos pelo console sem o módulo de login que o preenche. Se no seu servidor aparecer assim, confira o `pam_loginuid`.

## O que a conta deploy rodou

```text saída
type=EXECVE : argc=3 a0=ash a1=-c a2=id; cat /etc/passwd > /dev/null; wc -l /etc/passwd
type=EXECVE : argc=1 a0=id
type=EXECVE : argc=2 a0=cat a1=/etc/passwd
type=EXECVE : argc=3 a0=wc a1=-l a2=/etc/passwd
```

E o resumo, com `aureport -k --summary`:

```text saída
total  key
6  contas
5  execucao
1  poderes
```

Uma conta de publicação que roda `id` e lê a lista de contas merece uma pergunta.

> [!atencao] Sem o -i, a linha vem em código
> No arquivo bruto, o mesmo comando aparece como `a2=69643B20636174...`. O auditd escreve em hexadecimal quando há espaços ou símbolos. O `-i` traduz, e a sua ferramenta central também precisa traduzir.

## Parafusar o livro

A opção `-e 2` trava as regras até a próxima inicialização. Depois dela, tentamos apagar tudo, como administrador:

```text saída
# auditctl -D
Error deleting rule (Operation not permitted)
```

No arquivo de regras, ela é sempre a **última** linha.

## Boas escolhas para começar

- [ ] `/etc/passwd`, `/etc/shadow`, `/etc/sudoers` e a pasta `sudoers.d`
- [ ] Configuração do SSH e chaves autorizadas
- [ ] Tarefas agendadas e serviços do systemd
- [ ] Execução por contas de **serviço**, que quase não deveriam rodar nada
- [ ] Mudança de hora do sistema
- [ ] Os eventos vão para a [central](/conceitos/coletar-e-centralizar-logs)

O projeto [Neo23x0/auditd](https://github.com/Neo23x0/auditd) traz um conjunto comentado para estudar.

> [!nao] Registrar toda execução de todo mundo
>
> Em um servidor movimentado, são milhões de linhas por hora, e a máquina sente. Escolha as contas e as pastas que importam, meça com `auditctl -s`, e veja se o campo `lost` continua em zero.

> [!atencao] Senha digitada no comando vai para o log
>
> Se alguém passa uma senha como argumento, ela fica gravada. Ensine a usar arquivo protegido ou variável, e restrinja a leitura do log.
