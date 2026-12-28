## o-que-e-o-linux
- Linux é o kernel: o núcleo que controla CPU, memória, dispositivos, arquivos e segurança.
- O GNU traz as ferramentas de base, como `bash` e `ls`. Os dois juntos formam o sistema GNU/Linux.
- Programas não falam com o hardware. Eles pedem ao kernel por chamadas de sistema.
- `uname -r` mostra o kernel e `/etc/os-release` mostra a distribuição.

## distribuicoes-linux
- Distro é o GNU/Linux empacotado: kernel, ferramentas, gerenciador de pacotes e programas.
- Famílias principais: Debian/Ubuntu com `apt`, Red Hat com `dnf`, Arch com `pacman` e Alpine com `apk`.
- Servidor roda sem interface gráfica e prefere versões LTS.
- O CentOS Linux acabou em 2024. AlmaLinux e Rocky Linux ocupam o lugar dele.

## terminal-shell-e-console
- Terminal é a janela, shell é quem interpreta os comandos e console é o acesso direto à máquina.
- Bash é o padrão seguro para scripts. Zsh é mais confortável no uso interativo.
- Oh My Zsh é uma configuração para o Zsh, e tema é só a aparência do prompt.
- A configuração fica em `~/.bashrc` ou `~/.zshrc`, e `source` recarrega o arquivo.

## wsl
- WSL roda Linux integrado ao Windows. O WSL 2 usa um kernel Linux real em uma VM leve.
- Guarde os projetos na sua pasta do Linux. Em `/mnt/c` o acesso é bem mais lento.
- `wsl -l -v` mostra as distribuições e a versão do WSL de cada uma.
- Serve para desenvolvimento. Produção precisa ser validada na plataforma real.

## estrutura-de-diretorios
- Tudo parte da raiz `/`. Outros discos são montados dentro dessa mesma árvore.
- `/etc` guarda configuração, `/var` guarda dados que mudam e `/home` guarda as pastas dos usuários.
- `/proc` e `/sys` não ficam no disco: o kernel monta o conteúdo na hora.
- Nunca apague algo em `/var/lib` sem saber de qual serviço é.

## arquivos-e-links
- O inode guarda os dados do arquivo. O nome fica na pasta e aponta para o inode.
- Link simbólico (`ln -s`) guarda um caminho e quebra se o destino sumir.
- Hard link (`ln`) é outro nome para o mesmo inode. O dado só some com o último nome.
- Nome que começa com ponto fica oculto no `ls`, mas isso não protege o arquivo.

## anatomia-de-um-comando
- Um comando tem nome, opções e argumentos. `man` e `--help` explicam cada um.
- O código de saída fica em `$?`: zero é sucesso, outro valor é falha.
- `127` é comando não encontrado, `126` é falta de permissão e `137` é morte por SIGKILL.
- `&&` continua só no sucesso, `||` roda só na falha e `;` roda sempre.

## navegacao-e-arquivos
- `pwd` diz onde você está, `ls -lah` mostra tudo e `cd -` volta para a pasta anterior.
- `mkdir -p` cria o caminho inteiro, `cp -r` copia pastas e `mv` move ou renomeia.
- `cp` e `mv` sobrescrevem sem avisar. Use `-i` para confirmar.
- `rm` não tem lixeira. Teste o curinga com `ls` antes de apagar.

## leitura-de-arquivos
- `cat` serve para arquivos curtos e `less` para os grandes, porque não carrega tudo.
- `head` e `tail` mostram o começo e o fim. `-n` define quantas linhas.
- `tail -F` acompanha ao vivo e continua funcionando depois da rotação do log.
- `wc -l` conta linhas e `diff -u` mostra o que mudou entre dois arquivos.

## pipes-e-redirecionamentos
- Todo programa tem entrada (0), saída (1) e erro (2).
- O pipe liga a saída de um comando à entrada do próximo, e todos rodam ao mesmo tempo.
- `>` sobrescreve, `>>` acrescenta, `2>` grava erros e `> arquivo 2>&1` grava os dois.
- Para gravar em arquivo do root, use `sudo tee`, porque o redirecionamento é feito pelo seu shell.

## grep-e-find
- `grep` procura texto dentro dos arquivos e `find` procura os arquivos por nome, tamanho ou data.
- Use `find -print0` com `xargs -0` para não quebrar nomes com espaço.
- `uniq` só junta linhas vizinhas, então ordene antes com `sort`.
- `sort | uniq -c | sort -rn | head` mostra o que mais se repete.

## sed-e-awk
- `sed 's/a/b/g'` troca texto. `-i.bak` grava no arquivo e guarda uma cópia.
- `awk` divide a linha em campos (`$1`, `$NF`) e segue o formato condição e ação.
- Para JSON, use `jq`, que entende a estrutura.
- Se a linha ficou difícil de ler, escreva um script.

## aspas-e-variaveis-no-shell
- Aspas duplas trocam variáveis pelo valor. Aspas simples mantêm o texto exato.
- Coloque aspas em toda variável, para o valor não ser cortado nos espaços.
- `export` passa a variável aos programas iniciados pelo shell.
- O `PATH` é a lista de pastas em que o shell procura comandos. Cron e systemd usam outro.

## jobs-e-tmux
- `&` inicia em segundo plano. `Ctrl + Z` suspende, `bg` continua e `fg` traz de volta.
- Fechar o terminal costuma encerrar o que está ligado a ele.
- O `tmux` mantém a sessão viva no servidor, mesmo se a conexão cair.
- Para manter uma aplicação no ar, use um serviço do systemd, e não o tmux.

## vim-e-nano
- `nano` já abre pronto para digitar: `Ctrl + O` salva e `Ctrl + X` sai.
- O vim tem modos: `i` para digitar, `Esc` para voltar e `:wq` para salvar e sair.
- Preso no vim? `Esc` e `:q!` saem sem salvar.
- Edite arquivos do sistema com `sudoedit` e valide a configuração antes de recarregar.

## shell-script
- Comece com o shebang e `set -euo pipefail`, sabendo que o `-e` não pega tudo.
- Use `"$@"` para repassar argumentos e aspas em toda variável.
- `trap` com `EXIT` garante a limpeza e `mktemp` cria temporários seguros.
- Rode o `shellcheck` e devolva um código de saída correto.

## usuarios-e-grupos
- O kernel conhece números: UID para usuários e GID para grupos. O UID 0 é o root.
- `usermod -aG grupo usuario` acrescenta um grupo. Sem o `-a`, os outros grupos são perdidos.
- `sudo` roda um comando como root e deixa registro. Edite as regras com `visudo`.
- Cada aplicação deve ter um usuário de serviço próprio, sem login.

## permissoes-no-linux
- Há três conjuntos, dono, grupo e outros, com `r` (4), `w` (2) e `x` (1).
- Em pastas, `x` permite entrar e `w` permite criar e apagar o que há dentro.
- `600` para segredos, `644` para arquivos e `755` para pastas e programas.
- `chmod 777` nunca é a solução: ajuste o dono ou o grupo com `chown`.

## permissoes-especiais-e-acl
- SUID roda o programa com o poder do dono. Evite criar novos.
- SGID em uma pasta faz os arquivos novos herdarem o grupo. É o ideal para pastas de equipe.
- Sticky bit, como no `/tmp`, impede apagar o arquivo dos outros.
- ACL (`setfacl`) libera pessoas específicas, e o `+` no `ls -l` avisa que ela existe.

## gerenciamento-de-pacotes
- `apt update` atualiza o catálogo e `apt upgrade` instala as versões novas.
- `remove` mantém a configuração e `purge` apaga também a configuração.
- `apt policy` mostra a versão e a origem. `dpkg -S` diz de qual pacote veio um arquivo.
- Repositório de terceiros ganha poder de root na instalação. Use só fontes oficiais.

## processos-no-linux
- Processo é um programa em execução, com PID, memória e usuário próprios.
- `ps aux` lista tudo, `pgrep -a` procura por nome e `htop` mostra ao vivo.
- `RSS` é a memória real na RAM. `VSZ` é só o espaço reservado.
- Zumbi é um processo que já terminou e cujo pai não leu o resultado. O defeito está no pai.

## sinais-e-prioridade
- `kill` envia um sinal. O padrão é SIGTERM, que pede para encerrar com calma.
- SIGKILL (`kill -9`) não pode ser tratado. Use só se o SIGTERM não funcionou.
- A aplicação deve tratar SIGTERM para terminar as requisições antes de sair.
- `nice` muda a prioridade de CPU, de -20 a 19, e só pesa quando há disputa.

## systemd-e-servicos
- O systemd é o PID 1 e cuida dos serviços: inicia, vigia e encerra.
- `start` inicia agora. `enable` faz iniciar no boot. `enable --now` faz os dois.
- `reload` relê a configuração sem derrubar conexões, quando o serviço aceita.
- `systemctl --failed` mostra o que falhou, e suas units ficam em `/etc/systemd/system`.

## criando-um-servico-systemd
- O arquivo `.service` define usuário, pasta, comando e a regra de reinício.
- `ExecStart` precisa do caminho completo do programa.
- Depois de editar, rode `daemon-reload` e `restart`.
- Segredos ficam em um `EnvironmentFile` com permissão `600`, e não no `.service`.
- `Restart=on-failure` traz o processo de volta, mas o motivo da queda está no `journalctl`.

## logs-no-linux
- `journalctl -u serviço` mostra os logs. `-f` acompanha, `--since` filtra por tempo e `-p err` por gravidade.
- `journalctl -b -1` mostra o boot anterior e `-k` mostra as mensagens do kernel.
- Limite o journal com `SystemMaxUse` e os arquivos com `logrotate`.
- Nunca registre senhas, tokens ou dados pessoais sem necessidade.

## disco-e-armazenamento
- O caminho é disco, partição, filesystem, montagem e arquivo.
- `lsblk -f` mostra os discos, os filesystems e onde estão montados.
- `df -h` mede o espaço, `df -i` mede os inodes e `du` mede as pastas.
- `mkfs` apaga a partição. Confira o nome do disco antes.

## montagem-e-fstab
- Montar liga um filesystem a uma pasta. `mount` vale até reiniciar.
- O `/etc/fstab` guarda as montagens permanentes. Use o UUID, que não muda.
- Teste com `findmnt --verify` e `mount -a` antes de reiniciar.
- Use `nofail` em discos extras, para um volume ausente não travar o boot.

## lvm-e-raid
- O LVM junta discos em um grupo e permite aumentar volumes em uso com `lvextend -r`.
- RAID mantém o sistema de pé quando um disco morre. O RAID 0 não protege nada.
- RAID não é backup: ele copia também o erro e a exclusão.
- Na nuvem, aumente o volume, depois a partição e, por fim, o filesystem.

## fundamentos-de-rede-no-linux
- Rota define por onde o pacote sai. O gateway recebe o que não é da rede local.
- A porta identifica o serviço dentro da máquina. Socket é IP, porta e protocolo.
- `127.0.0.1` só aceita conexões locais. `0.0.0.0` aceita de todas as interfaces.
- TCP garante a entrega e a ordem. UDP só envia, e serve de base para DNS e HTTP/3.
- NAT troca endereços para compartilhar um IP público ou encaminhar uma porta.

## comandos-de-rede
- `ip -br a` mostra os endereços e `ip route` mostra as rotas e o gateway.
- `sudo ss -tulpn` mostra as portas abertas e o processo dono de cada uma.
- `Connection refused` é porta sem serviço. `timed out` costuma ser firewall ou rota.
- `ping` testa a rede, não a aplicação. Use `nc -zv` para testar uma porta.

## curl-e-wget
- `curl -v` mostra a conexão, o TLS e os cabeçalhos. É o melhor começo para investigar.
- Em scripts, use `curl -fsS --max-time 5`, para falhar de verdade em erros e não travar.
- `-w` mostra o tempo de DNS, conexão, TLS e primeiro byte.
- Não use `-k` para esconder um erro de certificado.

## dns-no-linux
- O sistema olha primeiro o `/etc/hosts` e depois pergunta ao servidor DNS.
- `dig` pergunta direto ao DNS. `getent hosts` resolve como os programas fazem.
- Registros comuns: A, AAAA, CNAME, NS, MX e TXT.
- Mudanças demoram por causa do TTL. Reduza-o antes de uma migração.

## configuracao-de-rede
- `/etc/hosts` resolve nomes na própria máquina, antes do DNS.
- `/etc/resolv.conf` costuma ser gerado. Mude o DNS no Netplan ou no NetworkManager.
- Troque o nome da máquina com `hostnamectl set-hostname`.
- Prefira `netplan try`, que desfaz sozinho uma configuração errada.

## ssh
- Use chave `ed25519` com frase-senha. A privada nunca sai da sua máquina.
- `ssh-copy-id` instala a chave pública no `authorized_keys` do servidor.
- As permissões contam: `700` na pasta `~/.ssh` e `600` na chave e no `authorized_keys`.
- O `~/.ssh/config` cria apelidos, e o `ProxyJump` passa por um bastion.
- Se a impressão digital do servidor mudar, confirme o motivo antes de aceitar.

## tuneis-e-transferencia-por-ssh
- `scp` copia arquivos simples. `rsync -avz` envia só a diferença entre pastas.
- No `rsync`, a barra no fim da origem copia o conteúdo, e não a pasta.
- Simule com `-n` antes de usar `--delete`.
- `ssh -N -L 5433:db.interno:5432 bastion` leva uma porta local até um banco privado.

## seguranca-basica-do-servidor
- Segurança é feita de camadas: identidade, atualização, rede, permissões, segredos, monitoramento e backup.
- Comece por atualizar, fechar a entrada, desligar o que não usa e não rodar nada como root.
- Segredo que vazou deve ser trocado. Apagar o arquivo não resolve.
- Mudar a porta do SSH só reduz o ruído. Não substitui chave e firewall.

## firewall-no-linux
- A regra de base é negar toda a entrada e liberar só o necessário.
- No `ufw`, libere o SSH antes do `enable`, para não perder o acesso.
- Portas publicadas pelo Docker ignoram o `ufw`. Use `127.0.0.1:` para manter local.
- Na nuvem, o security group e o firewall da máquina precisam liberar a porta.

## ssh-seguro
- Desligue senha e login de root, e restrinja as contas com `AllowUsers`.
- Coloque a configuração em `/etc/ssh/sshd_config.d/`. A primeira ocorrência vence.
- Valide com `sshd -t` e `sshd -T`, e teste em outra janela antes de fechar a atual.
- Reforce com firewall, VPN ou bastion, e use uma chave por pessoa.

## selinux-e-apparmor
- MAC é uma regra acima das permissões, que limita o serviço mesmo se ele for invadido.
- AppArmor (Ubuntu) usa caminhos. SELinux (RHEL) usa rótulos.
- Permissão negada com o `chmod` certo é o sinal clássico. Procure o bloqueio no log.
- Não desligue: use o modo de aviso para descobrir o que falta e ajuste a regra.

## auditoria-e-fail2ban
- Os logs do SSH e do `sudo` já contam boa parte da história.
- `auditd` registra acessos a arquivos sensíveis e guarda quem fez o login original.
- Fail2ban bloqueia por um tempo os IPs que erram demais. Não substitui o login por chave.
- Envie os logs para fora do servidor, porque quem invade pode apagá-los.

## maquinas-virtuais-no-linux
- Uma VM tem kernel e sistema próprios. O hypervisor divide o hardware entre elas.
- No Linux, o KVM fica no kernel, o QEMU simula os dispositivos e o `virsh` administra.
- Use VM para isolamento forte, para outro sistema ou para laboratório.
- Snapshot ajuda a voltar atrás, mas não é backup.

## namespaces-do-linux
- Namespace muda o que o processo enxerga: processos, rede, montagens, nome e usuários.
- `unshare` cria um namespace, e `nsenter` entra em um que já existe.
- `nsenter -t PID -n` permite investigar a rede de um contêiner com as ferramentas do host.
- Namespace isola a visão. Quem limita o consumo são os cgroups.

## cgroups
- cgroup limita quanto um grupo de processos usa de CPU, memória e processos.
- Passar do limite de memória mata o processo, mesmo com RAM livre na máquina.
- Passar do limite de CPU freia o processo. O sinal é `nr_throttled` crescendo.
- No systemd, use `MemoryMax`, `CPUQuota` e `TasksMax`.

## containers-no-linux
- Contêiner é um processo comum com namespaces, cgroups e um sistema de arquivos em camadas.
- Ele compartilha o kernel do host. A VM tem um kernel próprio e isola mais.
- O que é escrito dentro some com o contêiner. Dados que duram ficam em volumes.
- O programa vira PID 1: trate o SIGTERM, use `--init` e não rode como root.

## automacao-no-linux
- Terraform cria a infraestrutura, cloud-init prepara o primeiro boot e Ansible configura o sistema.
- Automação idempotente descreve o estado final. Rodar duas vezes dá no mesmo.
- Drift é a diferença entre o código e a máquina, em geral causada por mudança manual.
- Simule, aplique aos poucos e saiba como voltar.

## cron
- Cinco campos: minuto, hora, dia do mês, mês e dia da semana.
- O cron não lê o `.bashrc`. Use caminhos completos e guarde a saída em um arquivo.
- `flock -n` impede que duas execuções rodem ao mesmo tempo.
- Confira o fuso com `timedatectl` e tenha um alerta para quando a tarefa não rodar.

## systemd-timers
- O `.service` define a tarefa e o `.timer` de mesmo nome define o horário.
- Habilite o timer, e não o serviço. `systemctl list-timers` mostra as próximas execuções.
- `Persistent=true` recupera a execução perdida com a máquina desligada.
- `systemd-analyze calendar` confere a expressão antes de usar.

## cloud-init
- cloud-init configura a máquina no primeiro boot, a partir do user data.
- A linha `#cloud-config` no topo é obrigatória. Valide com `cloud-init schema`.
- Os erros ficam em `/var/log/cloud-init-output.log`.
- Roda uma vez só e não deve levar segredos.

## metodo-use
- Para cada recurso, pergunte por utilização, saturação e erros.
- Saturação é fila de espera. É ela que deixa o sistema lento.
- A primeira linha do `vmstat` e do `iostat` é a média desde o boot. Ignore-a.
- `/proc/pressure` mostra quanto tempo as tarefas ficaram paradas por falta de um recurso.
- Mude uma coisa por vez e meça antes e depois.

## cpu-e-load-average
- Load average conta tarefas rodando, na fila da CPU ou esperando disco. Não é porcentagem.
- Compare com `nproc` e veja se os três números sobem ou descem.
- Load alto com CPU baixa costuma ser disco.
- Olhe por núcleo com `mpstat -P ALL 1`: 12% em 8 núcleos pode ser um núcleo a 100%.

## memoria-swap-e-oom
- Olhe a coluna `available` do `free`. Pouca memória `free` é normal, porque o Linux usa a sobra como cache.
- Swap ocupada não é problema. `si` e `so` altos o tempo todo são.
- O OOM killer mata um processo quando a memória acaba. Procure por `oom` no `journalctl -k`.
- Código 137 sem log da aplicação costuma ser falta de memória.

## disco-e-rede-em-numeros
- No `iostat -xz 1`, olhe o `await` (tempo por operação) e o `aqu-sz` (fila).
- `%util` em 100% não prova saturação em SSD e NVMe.
- `iotop -oa` e `pidstat -d 1` mostram qual processo usa o disco.
- Na rede, procure retransmissões, descartes e filas cheias no `ss`.
- Muitos `CLOSE_WAIT` indicam que a aplicação não fecha as conexões.

## node-exporter-e-alertas
- Node Exporter expõe as métricas do servidor, e o Prometheus as guarda.
- Prefira alertas de tendência, como `predict_linear` para o disco, a limites fixos.
- Todo alerta deve ter uma ação. Acorde alguém pelo impacto no usuário, e não pela CPU.
- Não deixe a porta 9100 aberta para a internet.

## kernel-e-boot
- A ordem é UEFI, GRUB, kernel, initramfs, systemd e login.
- O initramfs traz o necessário para o kernel achar e montar o disco raiz.
- Se a máquina não sobe depois de atualizar, escolha o kernel anterior no GRUB.
- `journalctl -b -1 -p err` mostra os erros do boot anterior.

## modulos-e-sysctl
- Módulos são partes do kernel carregadas sob demanda, com `modprobe`.
- `sysctl` lê e muda parâmetros do kernel. O `-w` vale só até reiniciar.
- Para manter, crie um arquivo em `/etc/sysctl.d/` e rode `sysctl --system`.
- Não copie listas de tuning. Mude um parâmetro por vez e meça.

## chamadas-de-sistema
- Syscall é o pedido de um programa ao kernel: arquivo, rede, memória ou processo.
- O programa roda no espaço do usuário e o kernel confere cada pedido.
- `strace` mostra as chamadas de um programa, com o retorno e o erro.
- Códigos como `ENOENT`, `EACCES` e `ECONNREFUSED` vêm do kernel.

## fork-e-exec
- `fork` copia o processo atual e `exec` troca o programa, mantendo o PID.
- Com copy-on-write, a memória só é copiada quando alguém escreve nela.
- O filho herda ambiente, pasta e arquivos abertos, mas não muda nada no pai.
- Use `exec` no fim do entrypoint do Docker, para a aplicação receber o SIGTERM.

## descritores-de-arquivo
- FD é o número de cada arquivo, socket ou pipe aberto por um processo.
- `Too many open files` (`EMFILE`) é o limite do processo esgotado.
- Em serviços, aumente com `LimitNOFILE` na unit. O `ulimit` do terminal não vale.
- Se a quantidade cresce sem parar, é vazamento, e aumentar o limite só adia.
- `lsof +L1` mostra arquivos apagados que ainda ocupam espaço.

## memoria-virtual
- Cada processo tem o próprio espaço de endereços, traduzido em páginas de 4 KB.
- Page fault minor é barato. O major lê o disco e, se for constante, indica falta de memória.
- Reservar memória não é usar: `VSZ` é a promessa e `RSS` é o que está na RAM.
- Do cache L1 ao disco, cada nível é muito mais lento que o anterior.

## ebpf
- eBPF roda programas pequenos e verificados dentro do kernel.
- Serve para observar, filtrar rede e vigiar segurança, com pouco custo.
- `bpftrace` faz perguntas em uma linha, e o BCC traz ferramentas prontas, como `execsnoop`.
- Em produção, pesa bem menos que o `strace`.

## metodo-de-diagnostico
- Defina o sintoma com horário, alcance e número antes de investigar.
- Pergunte o que mudou: a maioria dos incidentes vem depois de uma mudança.
- Guarde as evidências, devolva o serviço e só depois busque a causa.
- Faça uma mudança por vez e registre tudo em um runbook.
- Reiniciar como primeiro passo apaga as pistas.

## servidor-lento
- Procure o recurso com fila antes de reiniciar qualquer coisa.
- Load alto com CPU baixa aponta para o disco. `si` e `so` altos apontam para a memória.
- Tudo baixo e resposta lenta significa espera por algo de fora: banco, API ou trava.
- Compare o tempo de uma rota simples com o da rota lenta.

## servico-fora-do-ar
- Investigue de dentro para fora: processo, porta, resposta local e acesso externo.
- Responde em `127.0.0.1` e não de fora: o problema é bind, firewall, proxy ou DNS.
- 502 é aplicação fora ou com falha, 503 é ninguém disponível e 504 é demora.
- O log de erros do nginx diz o motivo exato de um 502.

## disco-cheio
- `No space left` pode ser espaço (`df -h`), inodes (`df -i`) ou arquivo apagado ainda aberto (`lsof +L1`).
- `du -xhd1 | sort -h` ajuda a descer pasta por pasta.
- Para um log em uso, esvazie com `truncate -s 0` em vez de apagar.
- Nunca apague em `/var/lib` e cuidado com `docker system prune --volumes`.

## permissao-negada
- Descubra o usuário do processo, e não o seu, com `ps -o user`.
- `namei -l caminho` mostra em qual pasta o acesso para. Falta de `x` é a causa mais comum.
- Teste com `sudo -u app` antes de mudar qualquer coisa.
- Permissões certas e ainda falha: veja ACL, AppArmor ou SELinux, `ProtectSystem` e a montagem.

## strace-lsof-e-tcpdump
- `strace` mostra o que o programa pede ao kernel. Ajuda com arquivo ausente e processo travado.
- `lsof -i :porta` diz quem usa a porta, e `lsof +L1` mostra apagados ainda abertos.
- `tcpdump` mostra se o pacote chegou: `[R.]` é recusa, `[S]` sem resposta sugere firewall.
- O `strace` pesa bastante. Em produção, use por poucos segundos e com filtro.

## perf-e-flame-graphs
- `perf` mostra em qual função a CPU passa o tempo, por amostragem.
- No flame graph, a largura é o tempo. Procure os topos largos.
- O eixo horizontal não é a passagem do tempo, e a cor não tem significado no modelo clássico.
- Se a CPU está baixa, o problema é espera. Use traces em vez do `perf`.

## por-onde-comecar-quando-o-wsl-falha
- O WSL tem camadas: Windows, máquina virtual, distribuição e programa. Descubra qual falhou antes de consertar.
- `wsl --version`, `wsl --status` e `wsl -l -v` respondem quase tudo, e não mudam nada.
- `wsl --terminate` reinicia uma distribuição. `wsl --shutdown` derruba todas, com o Docker junto.
- Antes de um conserto arriscado, faça uma cópia com `wsl --export`.
- `wsl --unregister` apaga a distribuição e todos os seus arquivos.

## wsl-que-nao-instala-ou-nao-abre
- O WSL 2 precisa de três coisas ligadas: a virtualização do processador, a Plataforma da Máquina Virtual e o próprio WSL.
- `0x80370102` quase sempre é virtualização desligada na placa-mãe.
- `0x8007019e` e `0x80040154` são o recurso do WSL desligado no Windows.
- Depois de ligar um recurso do Windows, reinicie o computador.
- Disco montado como somente leitura pede reparo, e não reinstalação.

## exec-format-error-no-wsl
- O Linux não sabe abrir um `.exe`. Uma regra no kernel, a WSLInterop, manda esse arquivo para o Windows.
- Sem a regra, aparece `Exec format error`.
- Com systemd, `sudo systemctl restart systemd-binfmt` devolve a regra na hora. Sem ele, `wsl --shutdown` resolve.
- `command not found` é outro defeito: o caminho do Windows sumiu do `PATH`.
- Contêiner com systemd e `--privileged` pode apagar a regra, porque o kernel é um só.

## internet-dns-e-vpn-no-wsl
- Teste o número e o nome. Se o número responde e o nome não, o defeito é só de DNS.
- `Could not resolve host` e `Temporary failure in name resolution` falam de nome, não de velocidade nem de senha.
- Com VPN, deixe `dnsTunneling=true` e experimente `networkingMode=mirrored`.
- Fixar o DNS à mão exige desligar o `generateResolvConf`, ou o WSL desfaz.
- Antivírus e regra de empresa também bloqueiam o WSL com o Windows navegando bem.

## localhost-e-portas-no-wsl
- Do Windows para o Linux, `localhost` funciona. Do Linux para o Windows, no modo padrão, não.
- Servidor em `127.0.0.1` só atende quem está dentro. Para ser visto de fora, ele precisa ouvir em `0.0.0.0`.
- Para o celular acessar, use o modo espelhado ou um encaminhamento de porta no Windows.
- `EADDRINUSE` é porta ocupada: ache o dono com `ss -tlnp` no Linux e `netstat -ano` no Windows.
- O Windows reserva faixas de portas, e nelas ninguém abre servidor.

## disco-cheio-no-wsl
- O Linux inteiro mora em um arquivo, o `ext4.vhdx`. Ele cresce sozinho e não encolhe sozinho.
- O `df` do Linux mostra o limite de 1 TB, e não o espaço real do Windows.
- Primeiro apague dentro do Linux. Depois compacte com `wsl --manage Ubuntu --compact`.
- O Docker Desktop tem um disco separado, com a sua própria limpeza.
- Disco do Windows zerado pode deixar o Linux em somente leitura.

## memoria-e-quedas-do-wsl
- O processo vmmem do Windows é o WSL inteiro: todas as distribuições e o Docker somados.
- O padrão é usar até metade da memória do computador.
- O teto fica no `.wslconfig`, na sua pasta do Windows, e vale depois de `wsl --shutdown`.
- Memória em cache não é memória perdida: olhe a coluna `available`.
- `Killed` e saída 137 indicam programa encerrado, em geral por falta de memória.

## arquivos-entre-windows-e-linux-no-wsl
- Projeto de Linux mora no Linux, em `~/projetos`. Em `/mnt/c`, cada arquivo atravessa uma ponte.
- `^M` ou `\r` na mensagem é fim de linha do Windows. Conserte com `sed -i 's/\r$//'`.
- Em `/mnt/c`, o `chmod` diz que deu certo e não muda nada, a não ser com a opção metadata.
- A recarga automática não percebe o que o Windows muda em `/mnt/c`.
- Pelo Explorador, os arquivos do Linux estão em `\\wsl.localhost\Ubuntu`.

## docker-vs-code-e-systemd-no-wsl
- O Docker Desktop roda em outra distribuição. A sua precisa da integração ligada nas configurações.
- Não instale o Docker Engine dentro do Ubuntu e o Docker Desktop ao mesmo tempo.
- `System has not been booted with systemd` se resolve com `systemd=true` no `/etc/wsl.conf` e um `wsl --shutdown`.
- O `code .` depende da ponte com o Windows e do `PATH`.
- Relógio atrasado quebra certificados, tokens e o apt.

## erros-do-wsl-e-solucoes
- Procure pela mensagem, e não pelo sintoma: ela já diz a camada.
- Tente primeiro o que não apaga nada: `wsl --update`, `wsl --terminate` e `wsl --shutdown`.
- `.wslconfig` fica no Windows e vale para todas. `/etc/wsl.conf` fica no Linux e vale para uma.
- Mudou qualquer um dos dois, rode `wsl --shutdown`.
- Copie com `wsl --export` antes de reparar, mover ou reinstalar.

## backup-e-restore
- RPO é quanto dado se pode perder. RTO é quanto tempo se pode ficar fora.
- Regra 3-2-1: três cópias, dois tipos de armazenamento e uma fora do local.
- RAID, réplica e snapshot no mesmo lugar não são backup.
- Proteja a cópia com criptografia, imutabilidade e retenção definida.
- Backup só vale depois de restaurado. Teste, marque o tempo e compare com o RTO.

## ferramentas-de-backup
- O restic faz snapshots criptografados e guarda uma vez só as partes repetidas.
- O ciclo é `init`, `backup`, `snapshots` e `restore`. Sem a senha, nada volta.
- `forget --keep-... --prune` aplica a retenção e `check` confere o repositório.
- Bancos entram pelo `pg_dump`, antes do backup dos arquivos.
- Alerte pela ausência do sinal de sucesso, e não só pelos erros.

## alta-disponibilidade
- Alta disponibilidade começa por achar e tirar os pontos únicos de falha.
- 99,9% permite 43 minutos fora por mês. 99,99%, cerca de 4 minutos.
- Serviços em sequência multiplicam as falhas. Cópias independentes as reduzem.
- A aplicação precisa ser sem estado local, ter healthcheck e folga de capacidade.
- Teste a troca de propósito. Reserva nunca testado não conta.

## balanceamento-e-failover
- O balanceador reparte o tráfego e tira da lista quem falha no healthcheck.
- No HAProxy, `fall` e `rise` definem quantas falhas tiram e quantos sucessos devolvem.
- O Keepalived mantém um IP virtual entre dois balanceadores, para nenhum ser ponto único de falha.
- Na nuvem, use o balanceador do provedor.
- O healthcheck deve ser rápido e não derrubar todas as instâncias por uma dependência comum.

## quorum-e-split-brain
- Split-brain é ter dois nós achando que são o principal e gravando dados diferentes.
- Quórum exige a maioria: com 3 nós, 2 votos. Só um lado da divisão consegue.
- Use números ímpares. Com dois nós, acrescente uma testemunha.
- Fencing garante que o nó antigo parou antes de promover outro.
- Não escreva o seu failover de banco: use Patroni, Pacemaker ou um banco gerenciado.

## recuperacao-de-desastres
- DR é o plano para perder o ambiente inteiro, e não só um servidor.
- As estratégias vão de backup e restore a ativo-ativo. Quanto menor o RTO, maior o custo.
- Tenha dados, infraestrutura, configuração, segredos e DNS prontos para reconstruir fora da região.
- Escreva a ordem de restauração e guarde o plano fora do ambiente que ele protege.
- Ensaie com um game day e marque o tempo.

## linux-na-nuvem
- Na nuvem, o servidor é substituível. Tudo o que importa fica fora dele ou em código.
- O security group filtra antes da máquina, e o IP público não aparece no `ip addr`.
- Use um papel associado à instância em vez de chaves no disco, e exija o IMDSv2.
- Imagem pronta sobe rápido. cloud-init é mais fácil de mudar. Dá para combinar os dois.

## provisionando-um-servidor
- Provisionar inclui acesso, atualização, proteção, aplicação, backup e monitoramento.
- Crie o usuário com chave e teste em outra janela antes de restringir o SSH.
- A aplicação roda como serviço do systemd, com usuário próprio.
- Só está pronto depois de reiniciar a máquina e tudo voltar sozinho.
- Na segunda vez, automatize.

## nginx-como-proxy-reverso
- O proxy reverso recebe a internet e repassa para a aplicação, que escuta só em `127.0.0.1`.
- Repasse `Host`, `X-Forwarded-For` e `X-Forwarded-Proto`.
- Valide com `nginx -t` e aplique com `reload`.
- O certbot emite e renova o certificado HTTPS.
- 502 é aplicação inacessível, 504 é demora e 413 é envio grande demais.

## deploy-em-um-servidor-linux
- Cada versão fica em uma pasta própria, e um link simbólico aponta para a atual.
- `ln -sfn` seguido de `mv -T` troca a versão em uma operação só.
- Depois da troca, teste o healthcheck e volte sozinho se falhar.
- Voltar é apontar o link para a pasta anterior e reiniciar.
- Mudanças de banco precisam funcionar com a versão nova e com a antiga.

## linux-para-back-end
- Foque em terminal, processos, portas, permissões, logs e contêineres.
- O diferencial é reconhecer vazamento de conexões, limite de memória e processo travado.
- LVM, RAID e SELinux a fundo podem ficar para depois.
- Projeto recomendado: subir uma API em uma VM sem Docker e quebrá-la de propósito.

## linux-para-devops-e-sre
- O foco é systemd, rede, automação, observabilidade, performance e recuperação.
- DevOps é a forma de trabalhar. SRE a pratica com SLO, orçamento de erro e engenharia.
- Escreva runbooks, automatize na segunda vez e teste a recuperação.
- Aprenda Linux antes de Kubernetes.

## linux-para-seguranca
- A base é a mesma para defesa e ataque: permissões, processos, rede, logs e isolamento.
- Só teste sistemas com autorização por escrito ou em ambientes de treino.
- Em uma invasão, isole sem desligar, preserve as evidências e troque os segredos.
- Reconstrua a máquina do zero em vez de tentar limpar.

## linux-para-bancos-de-dados
- A latência do `fsync` define a velocidade do `COMMIT`. Nunca desligue o `fsync`.
- O PostgreSQL usa o cache do sistema: `shared_buffers` perto de 25% da RAM.
- Cada conexão do PostgreSQL é um processo. Use um pool.
- Antes de ajustar o sistema, veja a consulta e os índices.

## linux-para-kernel-e-embarcados
- O caminho exige C, estruturas do sistema e ferramentas como `gdb` e QEMU.
- Embarcados usam Buildroot ou Yocto para montar um Linux mínimo.
- Teste módulos sempre em uma VM. Um erro no kernel trava a máquina inteira.
- Comece a contribuir por mudanças pequenas e pela documentação oficial.

## certificacoes-de-linux
- RHCSA e LFCS são provas práticas. LPIC-1 é teórica, e a Linux+ mistura questões e simulações.
- Valem mais quando a vaga pede ou a empresa paga. Um projeto real também conta muito.
- Estude pela lista oficial de objetivos, em VMs, sem consulta e com relógio.
- Preço, versão e validade mudam. Confira na página oficial.

## cheat-sheet-de-comandos-linux
- Procure pelo que você quer fazer e troque os nomes em maiúsculas pelos seus.
- Para um servidor lento, siga a ordem: carga, memória, disco, `vmstat`, processos e `iostat`.
- Para um serviço fora do ar: `systemctl status`, `journalctl`, `ss`, `curl` local e firewall.
- Pense duas vezes antes de `rm -rf`, `mkfs`, `dd`, `chmod -R 777` e `rsync --delete`.

## zelador-com-linux
- Um comando transforma um Debian vazio em um servidor pronto, e repeti-lo não muda nada.
- Cinco perigos guiam o desenho: servidor feito à mão, serviço que devora tudo, cópia que não volta, disco cheio e porta aberta.
- O projeto usa só bash, systemd, SQLite, rsync e OpenSSH, sem painel nem agente instalado.
- Os testes derrubam, travam, enchem e corrompem o servidor de treino de propósito.

## zelador-com-linux-arquitetura
- As regras recebem texto e devolvem texto, e por isso são testadas em qualquer computador.
- Só um arquivo tem permissão para mudar o servidor, e ele compara antes de gravar.
- O instalar.sh é o único que conhece todas as peças.
- Dentro de um if, o set -e deixa de valer, e a função precisa tratar o próprio erro.

## zelador-com-linux-servico
- Cair é diferente de travar: a queda o systemd vê sozinho, e o travamento precisa de um ponto batido.
- MemoryMax faz um defeito matar só o programa defeituoso, e não o vizinho.
- Depois de cinco quedas em um minuto, o systemd desiste e avisa.
- As linhas de isolamento levaram a exposição do serviço de 9,6 para 1,1 na nota do systemd-analyze.

## zelador-com-linux-copias
- Copiar com cp um banco que está sendo gravado produz, às vezes, um arquivo quebrado.
- Arquivo que não mudou vira um segundo nome para o mesmo conteúdo, e não ocupa espaço de novo.
- Uma cópia só recebe a data como nome depois de completa.
- O ensaio liga o programa de verdade em cima da cópia e confere a resposta.

## zelador-com-linux-ronda
- A ronda olha quatro coisas: disco, memória, serviço e idade das cópias.
- O aviso sai quando a situação muda, e não a cada volta.
- A previsão de quando o disco enche vale mais que a porcentagem de agora.
- Na limpeza automática só entra o que pode ser refeito.

## zelador-com-linux-ssh
- Senha pode ser adivinhada por tentativa, e por isso a porta só aceita chave.
- Quem administra pertence a um grupo, e root não entra direto.
- O sshd confere as regras novas antes de elas valerem.
- Sem confirmação em cinco minutos, as regras antigas voltam sozinhas.

## zelador-com-linux-desempenho
- Lentidão é espera, e a pergunta certa é por qual recurso.
- O kernel mede o tempo de espera de cada serviço, sem instalar nada.
- Pôr o trabalho pesado em segundo plano derrubou o p99 do mural de 25,6 ms para 6,9 ms.
- Um tempo redondo demais, como um segundo exato, costuma ser um prazo vencendo.

## zelador-com-linux-testes-e-entrega
- As regras são testadas em qualquer computador, sem root, em menos de um segundo.
- No servidor de treino, cada teste provoca um dos cinco perigos.
- Dois defeitos do próprio projeto apareceram nesses testes.
- O servidor velho e o novo convivem até o novo provar que restaurou os dados.
