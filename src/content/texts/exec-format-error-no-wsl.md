> [!definicao]
>
> O WSL deixa você chamar programas do Windows de dentro do Linux: `code .`, `explorer.exe .`, `clip.exe`. Isso se chama **interoperabilidade**, ou *interop*. **`Exec format error`** quer dizer que o Linux recebeu um arquivo que não sabe executar. Quando o arquivo é um `.exe`, é sinal de que a ponte com o Windows **caiu**.

> [!analogia] A telefonista e a lista de ramais
>
> A empresa recebe ligações em português e em japonês. A telefonista não fala japonês, mas tem um papel colado na mesa: “**se começar com moshi moshi, passe para o ramal 7**”. Funciona há anos. Um dia, a faxina joga o papel fora. A próxima ligação em japonês chega, e ela só pode dizer “não entendo” e desligar. O ramal 7 está ótimo. O que falta é **o papel**.

```animacao
telefonista-sem-papel-wsl
```

## A mensagem, em cada shell

O mesmo erro muda um pouco de cara. Estes vieram de um teste real, com o `cmd.exe` no lugar do VS Code:

```text
bash: line 1: /mnt/c/Windows/System32/cmd.exe: cannot execute binary file: Exec format error
dash: 1: /mnt/c/Windows/System32/cmd.exe: Exec format error
zsh:1: exec format error: /mnt/c/Windows/System32/cmd.exe
```

No VS Code, ela aponta para o arquivo `bin/code`, linha 62 ou perto disso. Esse arquivo é um script que, no fim, chama o `Code.exe`. O defeito **não é do VS Code**, e reinstalá-lo não ajuda.

## O papel na mesa

Todo programa do Windows começa com as letras `MZ`. O kernel do Linux tem uma lista de regras, a **binfmt_misc**, que liga um começo de arquivo a quem sabe abri-lo. O WSL põe a dele ali quando inicia. Veja se está no lugar:

```bash
cat /proc/sys/fs/binfmt_misc/WSLInterop
```

A resposta saudável:

```text
enabled
interpreter /init
flags: PF
offset 0
magic 4d5a
```

`4d5a` é `MZ` escrito em números. A regra diz: “começou com MZ, entregue ao `/init`”, o programa do WSL que fala com o Windows. Se a resposta for **`No such file or directory`**, jogaram o papel fora.

## Trazer de volta

**1. Com systemd, que é o padrão no Ubuntu.** Não fecha nada do que você tem aberto:

```bash
sudo systemctl restart systemd-binfmt
```

Funciona porque o WSL deixa um ajuste nesse serviço: toda vez que ele termina de iniciar, recria a regra. Quer ver? `systemctl cat systemd-binfmt`, no fim da saída.

**2. À mão**, se o serviço não existir. É a mesma linha que o WSL usa:

```bash
sudo sh -c 'echo ":WSLInterop:M::MZ::/init:FP" > /proc/sys/fs/binfmt_misc/register'
```

**3. Desligando tudo**, no PowerShell: `wsl --shutdown`. Ao abrir de novo, o WSL refaz a lista. Também derruba o Docker e o que estiver rodando, e por isso fica por último.

Depois, confira: `cmd.exe /c ver` deve responder com a versão do Windows.

## Quem jogou o papel fora

| Suspeito | Por quê |
| --- | --- |
| Contêiner com **systemd** e `--privileged` | Ele roda o seu próprio `systemd-binfmt`, que limpa a lista **do kernel de todos** |
| `binfmt-support`, QEMU ou outro pacote que registra formatos | Reescreve a lista ao instalar ou atualizar |
| Outra distribuição do WSL sendo desligada | Nas versões antigas, ela limpava a lista ao sair. Corrigido no WSL 2.9.3 |
| `protectBinfmt=false` no `/etc/wsl.conf` | Desliga o ajuste que recria a regra |

O primeiro derruba gente experiente. Contêiner parece uma casa separada, mas **o kernel é o mesmo**, e `--privileged` entrega a chave dele. Precisa de um contêiner assim para um laboratório? Desligue esse serviço lá dentro, ao construir a imagem:

```dockerfile
RUN systemctl mask systemd-binfmt.service proc-sys-fs-binfmt_misc.automount
```

## Se a mensagem for “command not found”

```text
bash: line 1: notepad.exe: command not found
```

Aqui a ponte existe. O Linux só não **achou** o programa. As pastas do Windows costumam vir no fim do `PATH`, a lista de lugares onde o shell procura. Conte quantas há:

```bash
echo $PATH | tr ':' '\n' | grep -c /mnt/c
```

Deu zero? Uma destas aconteceu:

- O seu `~/.bashrc`, `~/.zshrc` ou `/etc/profile` tem uma linha `PATH=...` que **substitui** em vez de acrescentar. O certo é `PATH="/minha/pasta:$PATH"`.
- O `/etc/wsl.conf` tem `appendWindowsPath=false`. Tire a linha e rode `wsl --shutdown`.
- Você entrou com `sudo` ou por SSH, que montam outro `PATH`.

## Quando o arquivo não é do Windows

`Exec format error` também aparece com programas do Linux. O comando `file` conta a história:

```bash
file ./programa
```

| O que ele diz | O que houve |
| --- | --- |
| `ARM aarch64`, e o seu computador é x86-64 | Baixou a versão de **outro processador** |
| `PE32+ executable` | É do Windows: volte ao começo desta página |
| `ASCII text`, sem `#!` na primeira linha | É um script sem dizer quem o executa. Ponha `#!/usr/bin/env bash` |

> [!atencao] Funciona no terminal do VS Code e falha no outro
>
> O terminal de dentro do VS Code usa um `code` próprio, que conversa direto com a janela aberta. Por isso ele continua funcionando com a ponte caída, e faz parecer que o defeito é do outro terminal.
