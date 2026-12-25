Uma página para deixar aberta ao lado do terminal. Procure pelo que você **quer fazer** e copie o comando. Troque os nomes em maiúsculas pelos seus.

## Ajuda e atalhos

| Quero | Comando |
| --- | --- |
| Ler o manual | `man ls` |
| Ver um resumo das opções | `ls --help` |
| Saber de onde vem um comando | `type -a node` |
| Ver se o último deu certo | `echo $?` |
| Repetir o último com sudo | `sudo !!` |
| Procurar no histórico | `Ctrl + R` |
| Interromper | `Ctrl + C` |
| Suspender, e continuar depois | `Ctrl + Z`, `fg` ou `bg` |
| Ir ao início ou ao fim da linha | `Ctrl + A`, `Ctrl + E` |

## Navegar

| Quero | Comando |
| --- | --- |
| Saber onde estou | `pwd` |
| Listar tudo com detalhes | `ls -lah` |
| Listar os mais recentes primeiro | `ls -lt` |
| Ir para a pasta pessoal | `cd` |
| Voltar para a pasta anterior | `cd -` |
| Subir um nível | `cd ..` |

## Arquivos e pastas

| Quero | Comando |
| --- | --- |
| Criar um arquivo vazio | `touch ARQUIVO` |
| Criar pastas em cadeia | `mkdir -p a/b/c` |
| Copiar uma pasta | `cp -r ORIGEM DESTINO` |
| Mover ou renomear | `mv ANTIGO NOVO` |
| Apagar um arquivo | `rm ARQUIVO` |
| Apagar uma pasta | `rm -r PASTA` |
| Criar um link simbólico | `ln -s DESTINO LINK` |
| Descobrir o tipo de um arquivo | `file ARQUIVO` |
| Comparar dois arquivos | `diff -u A B` |

## Ler e editar

| Quero | Comando |
| --- | --- |
| Ver um arquivo curto | `cat ARQUIVO` |
| Navegar em um arquivo grande | `less ARQUIVO` |
| Ver as primeiras linhas | `head -n 20 ARQUIVO` |
| Ver as últimas linhas | `tail -n 20 ARQUIVO` |
| Acompanhar ao vivo | `tail -F app.log` |
| Contar linhas | `wc -l ARQUIVO` |
| Editar um arquivo do sistema | `sudoedit /etc/ARQUIVO` |
| Sair do vim sem salvar | `Esc` e `:q!` |
| Sair do vim salvando | `Esc` e `:wq` |

## Procurar e filtrar

| Quero | Comando |
| --- | --- |
| Achar um texto na pasta toda | `grep -rn "TEXTO" .` |
| Ignorar maiúsculas | `grep -i "erro" app.log` |
| Linhas que **não** têm o texto | `grep -v "health" app.log` |
| Achar um arquivo pelo nome | `find . -name "*.log"` |
| Achar arquivos grandes | `find / -xdev -type f -size +500M` |
| Achar o que mudou hoje | `find . -type f -mtime -1` |
| Trocar um texto, com cópia | `sed -i.bak 's/A/B/g' ARQUIVO` |
| Mostrar a segunda coluna | `awk '{print $2}' ARQUIVO` |
| Ler um campo de um JSON | `jq '.campo' dados.json` |

Para ver o que mais se repete, por exemplo os IPs de um log:

```bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head
```

## Redirecionar

| Quero | Comando |
| --- | --- |
| Gravar a saída, apagando o que havia | `CMD > saida.txt` |
| Acrescentar no final | `CMD >> saida.txt` |
| Gravar só os erros | `CMD 2> erros.txt` |
| Gravar saída e erros | `CMD > tudo.txt 2>&1` |
| Descartar tudo | `CMD > /dev/null 2>&1` |
| Rodar o segundo só se o primeiro der certo | `CMD1 && CMD2` |

```bash
CMD | tee saida.txt                      # mostra na tela e grava
echo "linha" | sudo tee -a /etc/ARQUIVO  # acrescenta em arquivo do root
```

## Permissões e donos

| Quero | Comando |
| --- | --- |
| Tornar um script executável | `chmod +x script.sh` |
| Arquivo comum | `chmod 644 ARQUIVO` |
| Arquivo secreto | `chmod 600 ARQUIVO` |
| Pasta ou programa público | `chmod 755 PASTA` |
| Trocar dono e grupo | `sudo chown ana:devs ARQUIVO` |
| O mesmo, na pasta inteira | `sudo chown -R app:app PASTA` |
| Achar onde o acesso para | `namei -l /caminho/ARQUIVO` |
| Testar como outro usuário | `sudo -u app cat ARQUIVO` |
| Dar leitura a uma pessoa | `setfacl -m u:bia:r ARQUIVO` |

> [!sim] A conta das permissões
>
> `r` = 4, `w` = 2, `x` = 1, na ordem dono, grupo e outros. `640` é `rw-r-----`.

## Usuários

| Quero | Comando |
| --- | --- |
| Ver quem sou e meus grupos | `id` |
| Criar uma pessoa | `sudo adduser ana` |
| Pôr alguém em um grupo | `sudo usermod -aG devs ana` |
| Ver o que posso com sudo | `sudo -l` |
| Editar as regras do sudo | `sudo visudo` |
| Entrar como outro usuário | `su - ana` |

## Pacotes

| Quero | Ubuntu e Debian | Fedora e RHEL |
| --- | --- | --- |
| Atualizar tudo | `sudo apt update && sudo apt upgrade` | `sudo dnf upgrade` |
| Instalar | `sudo apt install PACOTE` | `sudo dnf install PACOTE` |
| Remover | `sudo apt remove PACOTE` | `sudo dnf remove PACOTE` |
| Procurar | `apt search TERMO` | `dnf search TERMO` |
| Ver versão e origem | `apt policy PACOTE` | `dnf info PACOTE` |
| Saber de quem é um arquivo | `dpkg -S /caminho` | `rpm -qf /caminho` |

## Processos

| Quero | Comando |
| --- | --- |
| Ver tudo, com quem usa mais memória no topo | `ps aux --sort=-rss` |
| Procurar pelo nome | `pgrep -a node` |
| Acompanhar ao vivo | `htop` ou `top` |
| Encerrar com calma | `kill PID` |
| Encerrar à força, em último caso | `kill -9 PID` |
| Rodar em segundo plano | `CMD &` |
| Manter uma sessão viva | `tmux new -s NOME` |
| Voltar para a sessão | `tmux attach -t NOME` |

## Serviços e logs

| Quero | Comando |
| --- | --- |
| Ver o estado | `systemctl status SERVICO` |
| Iniciar | `sudo systemctl start SERVICO` |
| Parar | `sudo systemctl stop SERVICO` |
| Reiniciar | `sudo systemctl restart SERVICO` |
| Reler a configuração | `sudo systemctl reload SERVICO` |
| Iniciar agora e no boot | `sudo systemctl enable --now SERVICO` |
| Aplicar mudança em uma unit | `sudo systemctl daemon-reload` |
| Ver o que falhou | `systemctl --failed` |
| Ver os logs ao vivo | `journalctl -u SERVICO -f` |
| Ver a última hora | `journalctl -u SERVICO --since "1 hour ago"` |
| Ver os erros deste boot | `journalctl -p err -b` |
| Ver mensagens do kernel | `journalctl -k` |

## Agendar

| Quero | Comando |
| --- | --- |
| Editar meus agendamentos | `crontab -e` |
| Listar | `crontab -l` |
| Ver os timers | `systemctl list-timers` |
| Conferir uma expressão de timer | `systemd-analyze calendar 'Mon..Fri 08:30'` |

```text Ordem dos campos do cron
minuto  hora  dia-do-mês  mês  dia-da-semana  comando
0       2     *           *    *              /opt/scripts/backup.sh
```

## Disco

| Quero | Comando |
| --- | --- |
| Ver o espaço livre | `df -h` |
| Ver os inodes | `df -i` |
| Ver o tamanho de uma pasta | `du -sh PASTA` |
| Ver discos e montagens | `lsblk -f` |
| Montar | `sudo mount /dev/sdb1 /data` |
| Desmontar | `sudo umount /data` |
| Conferir o fstab | `sudo findmnt --verify` |
| Achar apagados ainda abertos | `sudo lsof +L1` |

Para achar o que ocupa mais espaço, desça pasta por pasta:

```bash
sudo du -xhd1 /var | sort -h
```

## Rede

| Quero | Comando |
| --- | --- |
| Ver meus IPs | `ip -br a` |
| Ver o gateway | `ip route` |
| Ver as portas abertas e os donos | `sudo ss -tulpn` |
| Testar o alcance | `ping -c 4 HOST` |
| Testar uma porta | `nc -zv HOST 443` |
| Ver o caminho | `mtr HOST` |
| Consultar o DNS | `dig +short DOMINIO` |
| Resolver como os programas | `getent hosts DOMINIO` |
| Testar uma API | `curl -v http://localhost:3000/health` |
| Ver os pacotes | `sudo tcpdump -ni any port 443` |

## SSH e transferência

| Quero | Comando |
| --- | --- |
| Criar uma chave | `ssh-keygen -t ed25519` |
| Instalar no servidor | `ssh-copy-id USUARIO@HOST` |
| Entrar | `ssh USUARIO@HOST` |
| Descobrir por que não entra | `ssh -v USUARIO@HOST` |
| Enviar um arquivo | `scp ARQUIVO HOST:/tmp/` |
| Sincronizar uma pasta | `rsync -avz PASTA/ HOST:/destino/` |
| Acessar um banco privado | `ssh -N -L 5433:BANCO:5432 HOST` |

## Firewall

| Quero | Comando |
| --- | --- |
| Liberar o SSH antes de tudo | `sudo ufw allow OpenSSH` |
| Negar a entrada por padrão | `sudo ufw default deny incoming` |
| Liberar uma porta | `sudo ufw allow 443/tcp` |
| Ligar | `sudo ufw enable` |
| Ver as regras | `sudo ufw status numbered` |
| Apagar uma regra | `sudo ufw delete NUMERO` |

## Compactar

| Quero | Comando |
| --- | --- |
| Criar um .tar.gz | `tar -czf saida.tar.gz PASTA` |
| Ver o que há dentro | `tar -tzf arquivo.tar.gz` |
| Extrair em uma pasta | `tar -xzf arquivo.tar.gz -C DESTINO` |
| Extrair um .zip | `unzip arquivo.zip -d DESTINO` |

Para lembrar: `c` cria, `t` lista, `x` extrai, `z` é gzip e `f` é o arquivo.

## Sobre a máquina

| Quero | Comando |
| --- | --- |
| Ver a distribuição | `cat /etc/os-release` |
| Ver o kernel | `uname -r` |
| Ver há quanto tempo está ligada, e a carga | `uptime` |
| Ver quantos núcleos há | `nproc` |
| Ver a memória | `free -h` |
| Ver data, fuso e sincronia | `timedatectl` |
| Trocar o nome da máquina | `sudo hostnamectl set-hostname NOME` |

## Socorro: servidor lento

```bash
uptime; nproc              # a carga passa do número de núcleos?
free -h                    # available baixo?
df -h; df -i               # disco ou inodes cheios?
vmstat 1 5                 # si/so: swap; wa: espera de disco
ps aux --sort=-%cpu | head # quem usa mais CPU?
iostat -xz 1 3             # await alto? (pacote sysstat)
journalctl -k | grep -i oom   # alguém foi morto por falta de memória?
```

## Socorro: serviço fora do ar

```bash
systemctl status SERVICO                    # 1. está rodando?
journalctl -u SERVICO -n 50 --no-pager      # 2. o que ele disse?
sudo ss -tlnp | grep PORTA                  # 3. a porta está aberta?
curl -v http://127.0.0.1:PORTA/health       # 4. responde aqui?
sudo ufw status                             # 5. e de fora, o que barra?
```

## Pense duas vezes

Estes comandos não pedem confirmação, ou têm um efeito maior do que parece.

- **`rm -rf`:** não há lixeira. Rode `ls` com o mesmo caminho antes.
- **`mkfs`:** apaga a partição inteira. Confira com `lsblk -f`.
- **`dd of=`:** escreve por cima do disco indicado, sem perguntar.
- **`chmod -R 777`:** abre tudo para todos e é difícil de desfazer.
- **`chown -R`:** no caminho errado, quebra o sistema.
- **`crontab -r`:** apaga todos os seus agendamentos.
- **`rsync --delete`:** apaga no destino. Simule com `-n`.
- **`> ARQUIVO`:** esvazia o arquivo na hora.
- **`ufw enable`:** sem liberar o SSH, tranca você para fora.
