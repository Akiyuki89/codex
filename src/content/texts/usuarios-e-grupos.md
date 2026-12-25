Para o kernel, um usuário é um **número**, o UID. O nome existe só para nós. O mesmo vale para os grupos, com o GID.

```bash
whoami          # meu nome
id              # UID, GID e grupos
getent passwd   # todas as contas
```

```text Resultado do id
uid=1000(ana) gid=1000(ana) groups=1000(ana),27(sudo),1003(devs)
```

Há três tipos de conta:

- **root:** o UID 0. Pode quase tudo.
- **Pessoas:** a partir do UID 1000 na maioria das distribuições.
- **Serviços:** contas sem login para programas como o nginx e o PostgreSQL.

As contas ficam em `/etc/passwd`, que qualquer um pode ler. Os hashes das senhas ficam em `/etc/shadow`, que só o root lê.

## Criar usuários e grupos

```bash
sudo adduser ana                     # Debian e Ubuntu: pergunta os dados
sudo groupadd devs                   # cria o grupo
sudo usermod -aG devs ana            # põe a ana no grupo
groups ana                           # confere
```

> [!nao] Esquecer o -a no usermod
>
> `usermod -G devs ana`, sem o `-a`, **substitui** todos os grupos extras. Se a Ana estava no grupo `sudo`, ela acaba de perder o acesso de administradora.

O novo grupo só vale na próxima sessão. Saia e entre de novo.

## sudo

O `sudo` roda **um** comando como root e registra quem pediu.

```bash
sudo systemctl restart nginx
sudo -l                 # o que eu posso fazer com sudo?
sudo -u postgres psql   # roda como outro usuário
```

As regras ficam em `/etc/sudoers`. Edite sempre com `sudo visudo`, que confere a sintaxe antes de salvar. Um erro nesse arquivo pode deixar todo mundo sem sudo.

O `su - ana` troca de usuário e carrega o ambiente dele. Pede a senha **da conta de destino**, enquanto o `sudo` pede a sua.

## Usuário de serviço

Cada aplicação deve rodar com uma conta própria, sem senha e sem shell. Se ela for invadida, o estrago fica limitado ao que essa conta alcança.

```bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin app
```

> [!sim] Menor privilégio
>
> Dê só os arquivos, os comandos e os grupos necessários, e só pelo tempo necessário.

> [!atencao] Contas compartilhadas e o grupo docker
>
> Uma conta usada por várias pessoas apaga o rastro de quem fez o quê. E quem está no grupo `docker` tem, na prática, poder de root na máquina.

Em contêineres, o que vale nos volumes é o **número**. O usuário `app` de dentro pode ter um UID que, fora dele, pertence a outra pessoa.
