> [!definicao]
>
> Esta é a página para deixar aberta quando algo quebra. Procure a **mensagem** na tabela, aplique o conserto e, se quiser entender, siga o link da seção.

> [!analogia] A gaveta de remédios etiquetada
>
> De madrugada, com dor de cabeça, ninguém lê a bula inteira. Abre a gaveta, acha a etiqueta “**dor de cabeça**” e pega a caixa certa. A bula continua ali para o dia seguinte. Estas tabelas são as etiquetas, e os artigos do módulo são as bulas.

```animacao
gaveta-etiquetada-wsl
```

## Instalar e abrir

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `0x80370102`, virtualização não habilitada | Desligada na BIOS ou no Windows | Ligue na BIOS. Depois, `wsl --install --no-distribution` e reinicie |
| `0x8007019e` | Recurso WSL desligado | `wsl --install` e reinicie |
| `0x80040154` | Uma atualização desligou o recurso | Religue o recurso e reinicie |
| `0x80070003` | Distribuição fora do `C:` | Mude o local dos aplicativos novos para o `C:` |
| `0x1bc` | Kernel velho | `wsl --update` |
| `0x8000FFFF` | Falha genérica | `wsl --update`, `wsl --shutdown` e `sfc /scannow` |
| Não tem distribuições instaladas | Nenhuma para **este** usuário do Windows | `wsl --install -d Ubuntu`, ou troque de usuário |
| Montado como somente leitura | Disco virtual com defeito | Copie os arquivos e siga o [reparo](https://aka.ms/wsldiskmountrecovery) |
| Fecha depois de mudar uma configuração | Erro no `.wslconfig` ou no `wsl.conf` | Desfaça, ou entre com `wsl -d Ubuntu -u root` |

Detalhes em [WSL que não instala ou não abre](/conceitos/wsl-que-nao-instala-ou-nao-abre).

## Programas do Windows

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `Code.exe: Exec format error` | A regra WSLInterop sumiu | `sudo systemctl restart systemd-binfmt` |
| `notepad.exe: command not found` | Windows fora do `PATH` | Reveja o `PATH` no `~/.bashrc` e o `appendWindowsPath` |
| `Exec format error` em programa do Linux | Feito para outro processador | Baixe a versão certa. `file` mostra qual é |

Detalhes em [Exec format error no WSL](/conceitos/exec-format-error-no-wsl).

## Rede

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `Could not resolve host`, `EAI_AGAIN`, `Temporary failure in name resolution` | DNS, ou rede nenhuma | Teste `curl -I https://1.1.1.1`. Depois, `dnsTunneling=true` |
| Sem internet só com a VPN | Rotas trocadas pela VPN | `networkingMode=mirrored`, no Windows 11 |
| `self-signed certificate in certificate chain` | A empresa inspeciona o tráfego | Instale o certificado dela, sem desligar a verificação |
| `EADDRINUSE` | Porta ocupada | `ss -tlnp` no Linux, `netstat -ano` no Windows |
| `Ports are not available` | Faixa reservada pelo Windows | Use outra porta |
| O celular não acessa | A rede do WSL é interna | Ouça em `0.0.0.0` e use o modo espelhado ou o `portproxy` |

Detalhes em [internet, DNS e VPN](/conceitos/internet-dns-e-vpn-no-wsl) e [localhost e portas](/conceitos/localhost-e-portas-no-wsl).

## Disco e memória

| Mensagem ou sintoma | Causa | Conserto |
| --- | --- | --- |
| `No space left on device` | Disco do Windows ou do Linux cheio | Veja os dois: `df -h / /mnt/c` |
| Apaguei, e o `C:` não aumentou | O `ext4.vhdx` não encolhe | `wsl --terminate Ubuntu` e `wsl --manage Ubuntu --compact` |
| `Read-only file system` | O Linux se trancou após uma falha | Libere espaço no Windows e `wsl --shutdown` |
| `vmmem` com muita memória | O teto padrão é metade do total | `memory=6GB` no `.wslconfig`, por exemplo |
| `Killed`, ou saída 137 | Faltou memória | `dmesg`, menos coisas juntas ou teto maior |
| `System limit for number of file watchers` | Limite de arquivos vigiados | Aumente `fs.inotify.max_user_watches` |

Detalhes em [disco cheio](/conceitos/disco-cheio-no-wsl) e [memória e quedas](/conceitos/memoria-e-quedas-do-wsl).

## Arquivos

| Mensagem ou sintoma | Causa | Conserto |
| --- | --- | --- |
| `bad interpreter`, com `^M` | Fim de linha do Windows | `sed -i 's/\r$//' arquivo` |
| Tudo lento em `/mnt/c` | A ponte entre os dois sistemas | Mude o projeto para `~/projetos` |
| O `chmod` não muda nada | O Windows não guarda essa permissão | Copie para o Linux, ou ligue `metadata` |
| `UNPROTECTED PRIVATE KEY FILE` | Chave SSH em `/mnt/c` | Copie para `~/.ssh` e `chmod 600` |
| A tela não atualiza ao salvar | O aviso não atravessa a ponte | Projeto no Linux, ou `usePolling` |

Detalhes em [arquivos entre Windows e Linux](/conceitos/arquivos-entre-windows-e-linux-no-wsl).

## Ferramentas

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `docker` could not be found in this WSL 2 distro | Integração desligada | *Settings > Resources > WSL Integration* |
| `failed to connect to the docker API` | O motor está parado | Abra o Docker Desktop e veja `docker context ls` |
| `System has not been booted with systemd` | systemd desligado | `systemd=true` em `[boot]` e `wsl --shutdown` |
| O `code .` abre a distribuição errada | A padrão é outra | `wsl --set-default Ubuntu` |
| `is not valid yet` no apt | Relógio atrasado | `wsl --shutdown`, e compare o `date` |

Detalhes em [Docker, VS Code e systemd](/conceitos/docker-vs-code-e-systemd-no-wsl).

## Os comandos para ter à mão

| Comando no PowerShell | Para quê | Apaga algo? |
| --- | --- | --- |
| `wsl --version` | Versão do WSL e do kernel | Não |
| `wsl -l -v` | Distribuições, estado e a padrão | Não |
| `wsl --update` | Atualizar o WSL | Não |
| `wsl --terminate Ubuntu` | Parar uma distribuição | Encerra o que roda nela |
| `wsl --shutdown` | Parar todas | Encerra tudo, com o Docker |
| `wsl -d Ubuntu -u root` | Entrar como administrador | Não |
| `wsl --export Ubuntu D:\ubuntu.tar` | Fazer uma cópia | Não |
| `wsl --manage Ubuntu --compact` | Devolver espaço ao Windows | Não, mas precisa dela parada |
| `wsl --unregister Ubuntu` | Remover a distribuição | **Apaga todos os seus arquivos** |

## Qual arquivo de configuração

| | `.wslconfig` | `/etc/wsl.conf` |
| --- | --- | --- |
| Onde fica | Na sua pasta do Windows | Dentro do Linux |
| Vale para | Todas as distribuições | Só aquela |
| Guarda | Memória, processadores, rede, DNS | systemd, usuário padrão, `/mnt/c`, ponte com o Windows |

> [!nao] Começar pela reinstalação
>
> Ela resolve muita coisa porque apaga tudo, com os seus arquivos junto. Quase nenhum erro desta página precisa dela.

## Antes de pedir ajuda

- [ ] A mensagem inteira, com o código `0x`
- [ ] O resultado de `wsl --version` e `wsl -l -v`
- [ ] O que mudou desde a última vez que funcionou
- [ ] Se falha em uma distribuição só, ou em todas
- [ ] Se sobrou espaço em `df -h / /mnt/c`

> [!sim] Relate onde resolve
>
> Os defeitos do WSL são acompanhados no [repositório da Microsoft](https://github.com/microsoft/WSL/issues). Procure o seu código antes de abrir um novo: com frequência já há resposta. Apague do relato os nomes de usuário e os caminhos pessoais.
