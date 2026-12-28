> [!definicao]
>
> Docker, VS Code e systemd funcionam no WSL, mas cada um **depende de uma peça de fora** do seu Ubuntu: o Docker, de outra distribuição; o VS Code, de um programa no Windows; o systemd, de uma linha de configuração. O erro aparece no seu terminal, e a peça que falta está em outro lugar.

> [!analogia] O controle remoto
>
> A TV não obedece. Você troca de canal, aperta mais forte, sacode. O controle pode estar perfeito: a **TV está fora da tomada**, ou ele está pareado com **a TV do quarto**. O comando `docker` é só o controle. Quem faz o trabalho é um motor que mora em outro cômodo.

```animacao
controle-da-outra-tv-wsl
```

## Docker

**`The command 'docker' could not be found in this WSL 2 distro.`** O Docker Desktop está instalado, e ninguém o apresentou à sua distribuição. Abra *Settings > Resources > WSL Integration*, ligue a chave do Ubuntu e aplique. Só aparece a distribuição que for WSL 2: confira com `wsl -l -v`.

**`failed to connect to the docker API … check if the path is correct and if the daemon is running`**, ou, nas versões antigas, `Cannot connect to the Docker daemon`. O comando existe, e o motor não respondeu:

1. O Docker Desktop está **aberto** no Windows? Espere o ícone parar de se mexer.
2. A integração continua ligada? Uma atualização pode desligá-la.
3. Para onde o comando aponta? `docker context ls` marca o atual com um asterisco, e `echo $DOCKER_HOST` deve vir vazio.

**`permission denied while trying to connect`**: o seu usuário não está no grupo. `sudo usermod -aG docker $USER`, e depois `wsl --terminate Ubuntu`, porque o grupo só vale em uma sessão nova.

> [!nao] Ter dois Dockers
>
> `sudo apt install docker.io` com o Docker Desktop ligado cria dois motores. As imagens “somem”, porque estão no outro, e as portas brigam. A documentação manda desinstalar o de dentro antes. Escolha um.

**A pasta aparece vazia dentro do contêiner.** Monte a partir do Linux: `-v ~/projetos/loja:/app`. Vindo de `/mnt/c`, fica lento e perde a recarga automática.

## systemd

```text
System has not been booted with systemd as init system (PID 1). Can't operate.
```

O `systemctl` precisa que o systemd seja o primeiro processo da distribuição. Veja quem é o seu:

```bash
ps -p 1 -o comm=
```

Se não responder `systemd`, ligue-o e depois rode `wsl --shutdown`:

```ini /etc/wsl.conf
[boot]
systemd=true
```

Está ligado, e um serviço não sobe? Aí é Linux comum: `systemctl --failed` mostra quem falhou, e `journalctl -u nome-do-servico -n 30`, o motivo. O estado `degraded` só quer dizer que **algum** serviço falhou. Em uma máquina virtual sem todo o hardware, é frequente e quase sempre inofensivo.

## VS Code

| O que acontece | Causa | Solução |
| --- | --- | --- |
| `code: command not found` | O caminho do Windows sumiu do `PATH`, ou o VS Code foi instalado sem ele | Reinstale marcando “Adicionar ao PATH”, e abra um terminal novo |
| `Code.exe: Exec format error` | A ponte com o Windows caiu | [Traga a regra de volta](/conceitos/exec-format-error-no-wsl) |
| O `code .` abre outra distribuição | A padrão não é a sua | `wsl --set-default Ubuntu` |
| Fica em “Instalando o VS Code Server” | Sem internet no WSL, ou download pela metade | Teste a [rede](/conceitos/internet-dns-e-vpn-no-wsl). Depois, no VS Code: *WSL: Show Log* |
| Extensão instalada e sem efeito | Ela está no lado do Windows | Na lista de extensões: *Install in WSL* |

Instale o VS Code **no Windows**, com a extensão WSL. Não instale outro dentro do Linux.

## O relógio atrasado

O computador dormiu, e o Linux acordou no passado. Os sintomas nem falam em hora: certificado “ainda não é válido”, login que expira na entrada, `apt` dizendo `Release file … is not valid yet`.

```bash
date
timedatectl | grep -iE 'sync|NTP'
```

Compare com o relógio do Windows. Diferente? `wsl --shutdown` acerta. Com systemd, `sudo systemctl restart systemd-timesyncd` pede a hora de novo sem fechar nada, se esse for o serviço da sua distribuição.

## Programas com janela

O WSL 2 atual abre programas gráficos do Linux direto no Windows, pelo **WSLg**. Se aparecer `cannot open display`:

```bash
echo $DISPLAY
ls /mnt/wslg
```

O primeiro deve mostrar `:0`. Vazio, procure no `~/.bashrc` uma linha antiga com `export DISPLAY=...`, herança dos tutoriais de quando era preciso instalar um servidor de janelas. Apague-a, e `wsl --update`.

> [!sim] Pergunte onde a peça mora
>
> Antes de reinstalar a ferramenta, responda: ela roda no Linux, no Windows ou em outra distribuição? A reinstalação quase sempre mexe no lado que estava bom.
