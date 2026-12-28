> [!definicao]
>
> Um **processo** é um programa em execução. Um **serviço** é um processo que o sistema liga sozinho e mantém vivo. Todo invasor que ficou na máquina precisa de um dos dois. Por isso, quem defende precisa saber o que é **normal** ali.

> [!analogia] O estranho na festa
>
> Na sua festa há um rosto que você não conhece. Você não o expulsa. Pergunta: “**veio com quem?**”. Se é o primo da Bia, tudo certo. Se ele diz que veio com o entregador de pizza, e o entregador já foi embora, a conversa muda. Um processo também tem quem o trouxe: é o **processo pai**. E, quase sempre, a companhia conta mais do que o rosto.

```animacao
veio-com-quem-cy
```

## As cinco perguntas

| Pergunta | Normal | Estranho |
| --- | --- | --- |
| Quem é o **dono**? | O nginx roda como `www-data` | O programa do site roda como `root` |
| Quem é o **pai**? | O systemd, ou o seu terminal | Um shell cujo pai é o **servidor web** |
| De **onde** veio o arquivo? | `/usr/bin`, `/usr/sbin`, `/opt` | `/tmp`, `/dev/shm`, pasta de foto |
| **Quando** começou? | Junto com a máquina | Às 3h12 de domingo |
| Com **quem** conversa? | A porta que ele anuncia | Um endereço de fora que ninguém conhece |

Uma resposta estranha pode ter explicação. Três juntas, raramente.

## Perguntar no Linux

Para treinar, fizemos um programa que só dorme, pusemos no `/tmp` e apagamos o arquivo com ele rodando. Um programa sério quase nunca faz isso. Quem quer sumir faz.

```bash
ps -o pid,ppid,user,cmd -p 78272     # quem é e quem é o pai
ls -l /proc/78272/exe                # de onde veio
```

```text
    PID    PPID USER     CMD
  78272   78271 ana      ./ajudante
/proc/78272/exe -> /tmp/ajudante (deleted)
```

O `(deleted)` denuncia. A pasta `/proc` guarda tudo sobre cada processo vivo, mesmo que o arquivo já não exista. Outras perguntas:

```bash
ps -eo pid,ppid,user,lstart,cmd --forest     # a árvore inteira, com a hora
sudo ls -l /proc/*/exe 2>/dev/null | grep deleted
sudo ss -tunap                               # quem conversa com quem
```

Atenção: depois de uma atualização, serviços antigos também aparecem como `(deleted)`, porque o arquivo foi trocado por um novo. Reinicie o serviço e olhe de novo.

## O que liga sozinho

Um programa ruim quer voltar depois de reiniciar. Conheça os lugares de onde isso acontece:

```bash
systemctl list-unit-files --type=service --state=enabled
systemctl list-timers --all
sudo ls -l /etc/cron.d /etc/cron.daily /var/spool/cron/crontabs
```

Salve a saída em um dia tranquilo. No dia ruim, compare com o `diff`. O que for novo aparece sozinho.

## Um serviço com pouco poder

O serviço da loja não precisa escrever no sistema, nem ver a pasta das pessoas. O [systemd](/conceitos/criando-um-servico-systemd) tira isso com poucas linhas:

```ini /etc/systemd/system/loja.service
[Service]
User=loja
ExecStart=/opt/loja/servidor
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/loja
CapabilityBoundingSet=
UMask=0027
```

| Linha | O que tira |
| --- | --- |
| `NoNewPrivileges` | A chance de ganhar poder por um programa SUID |
| `ProtectSystem=strict` | A escrita em quase todo o disco |
| `ReadWritePaths` | Devolve a escrita em **uma** pasta, a que ele usa |
| `ProtectHome` | A visão das pastas `/home` e `/root` |
| `PrivateTmp` | O `/tmp` dividido com os outros |
| `CapabilityBoundingSet=` | Todos os pedaços do poder do root |

Se alguém dominar esse serviço, cai em uma sala quase vazia. O comando `systemd-analyze security loja` dá uma nota à exposição, de 0 a 10, em que **menos é melhor**. Um serviço sem nenhuma dessas linhas tirou 9,4. Com elas, 6,1. A lista que ele mostra diz o que ainda dá para tirar.

> [!nao] Matar o processo suspeito na hora
>
> O `kill` apaga a memória, que é onde estão as melhores provas. Se a máquina é importante, **isole-a da rede** primeiro, anote a saída dos comandos acima e só depois decida.

> [!atencao] Nome não prova nada
>
> Qualquer programa pode se chamar `sshd` ou `kworker`. O nome é escolhido por quem o fez. Confira o caminho em `/proc/<pid>/exe` e o dono. Um `kworker` de verdade é parte do kernel e nem tem arquivo.
