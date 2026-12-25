> [!definicao]
>
> **SSH** é um canal criptografado para trabalhar em outra máquina: abrir um shell, rodar comandos, copiar arquivos e criar túneis. A porta padrão é a TCP 22.

```bash
ssh ana@203.0.113.10             # abre um shell
ssh ana@203.0.113.10 'df -h'     # roda um comando e volta
```

## Entrar com chave, e não com senha

O par de chaves tem duas partes. A **pública** vai para o servidor. A **privada** fica só com você.

```bash
ssh-keygen -t ed25519 -C "ana@notebook"   # crie com uma frase-senha
ssh-copy-id ana@203.0.113.10              # instala a pública no servidor
```

```animacao
chave-ssh
```

No servidor, as chaves aceitas ficam em `~/.ssh/authorized_keys`, uma por linha.

> [!nao] Mandar a chave privada para alguém
>
> A privada é o arquivo **sem** `.pub`, e nunca sai da sua máquina. Cada pessoa cria a própria chave. Assim, dá para tirar o acesso de uma sem afetar as outras.

## Permissões que o SSH exige

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_ed25519 ~/.ssh/authorized_keys
```

Com a chave privada aberta para outros, o cliente se recusa a usá-la: *UNPROTECTED PRIVATE KEY FILE*. Com o `authorized_keys` gravável por outros, o servidor ignora o arquivo e você só vê *Permission denied (publickey)*.

## Apelidos no arquivo config

```text ~/.ssh/config
Host prod-api
    HostName 10.0.1.10
    User deploy
    IdentityFile ~/.ssh/id_ed25519
    ProxyJump bastion
```

Agora basta `ssh prod-api`. O `ProxyJump` passa antes pelo **bastion**, a única máquina exposta. O apelido também vale para `scp`, `rsync` e Git.

O `ssh-agent` guarda a chave destravada durante a sessão, para você não repetir a frase-senha: `ssh-add ~/.ssh/id_ed25519`.

## O aviso de host

Na primeira conexão, o SSH mostra a impressão digital do servidor e a salva em `~/.ssh/known_hosts`. Se ela mudar depois, ele bloqueia a conexão com um aviso enorme.

> [!atencao] Não apague o aviso sem pensar
>
> Pode ser só um servidor recriado com o mesmo IP. Pode ser alguém no meio do caminho. Confirme a impressão por outro canal e só então rode `ssh-keygen -R 203.0.113.10`.

## Não conectou?

```bash
ssh -v prod-api        # mostra cada passo e qual chave foi tentada
```
