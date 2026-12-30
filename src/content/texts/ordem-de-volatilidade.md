> [!definicao]
>
> **Volátil** é o que desaparece fácil. A **ordem de volatilidade** é a regra de colher as provas da mais passageira para a mais durável. Ela está na **RFC 3227**, um guia público de 2002 que continua atual.

> [!analogia] O boneco de neve ao sol
>
> Você quer registrar a brincadeira de ontem. O vapor da respiração já se foi. As pegadas estão derretendo **agora**. O boneco aguenta até o almoço. A cenoura do nariz estará lá amanhã. Quem começa fotografando a cenoura perde as pegadas.

```animacao
boneco-de-neve-ao-sol
```

## A ordem

| Duração | Prova | O que conta |
| --- | --- | --- |
| segundos | conexões abertas, processos | quem fala com quem, neste instante |
| até desligar | memória | senhas, programas sem arquivo, chaves |
| até reiniciar | arquivos temporários | restos de programas |
| dias ou semanas | registros | acessos, erros, comandos |
| meses ou anos | disco | arquivos, apagados, configurações |
| anos | backups, papéis | como era antes |

Repare na quarta linha. Um registro pode ser **sobrescrito** enquanto você cuida do disco. Descubra cedo o prazo de cada um.

## O dilema

Colher ao vivo **altera** a máquina: seu programa ocupa memória, cria processo, muda datas. Não colher perde tudo o que está na memória. Os dois lados têm custo.

A saída aceita é: colha o necessário, com poucos comandos, e **escreva** cada um, com a hora. A alteração conhecida e explicada é aceitável.

## Um roteiro pequeno

Este programa colhe na ordem certa, grava cada resposta em um arquivo e fecha com os hashes:

```bash colher.sh
#!/bin/bash
# colher.sh <pasta de destino> : use uma pasta em outro disco
set -u
destino="$1/$(hostname)-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$destino"

anota() {                       # anota <arquivo> <comando...>
  local arq="$1"; shift
  echo "$(date -u +%H:%M:%S) $*" >> "$destino/roteiro.txt"
  "$@" > "$destino/$arq" 2>&1
}

anota 01-hora.txt        date -u +"%F %T UTC"
anota 02-conexoes.txt    cat /proc/net/tcp /proc/net/udp
anota 03-processos.txt   ps -eo pid,ppid,user,lstart,args
anota 04-programas.txt   bash -c 'ls -l /proc/[0-9]*/exe 2>/dev/null'
anota 05-quem.txt        who -a
anota 06-ligada-ha.txt   cat /proc/uptime
anota 07-montagens.txt   cat /proc/mounts
anota 08-temporarios.txt find /tmp /dev/shm -ls

cd "$destino" && sha256sum [0-9]*.txt roteiro.txt > hashes.txt
echo "$destino"
```

```bash
bash colher.sh /media/coleta
```

O roteiro que ele deixou, com a hora de cada passo:

```text saída
03:05:57 date -u +%F %T UTC
03:05:57 cat /proc/net/tcp /proc/net/udp
03:05:57 ps -eo pid,ppid,user,lstart,args
03:05:57 bash -c ls -l /proc/[0-9]*/exe 2>/dev/null
03:05:57 who -a
03:05:57 cat /proc/uptime
03:05:57 cat /proc/mounts
03:05:57 find /tmp /dev/shm -ls
```

E a prova de que ninguém mexeu depois:

```bash
sha256sum -c hashes.txt
```

```text saída
01-hora.txt: OK
02-conexoes.txt: OK
03-processos.txt: OK
04-programas.txt: OK
05-quem.txt: OK
06-ligada-ha.txt: OK
07-montagens.txt: OK
08-temporarios.txt: OK
roteiro.txt: OK
```

As conexões saem “cruas”, de `/proc/net/tcp`, em hexadecimal. É de propósito: a leitura não depende do comando `ss` **daquela** máquina, que pode ter sido trocado.

## E a memória?

Ela pede uma ferramenta própria, e vem **antes** deste roteiro, se for possível:

| Sistema | Ferramentas |
| --- | --- |
| Linux | AVML, LiME |
| Windows | WinPmem, Magnet RAM Capture, DumpIt |
| Máquina virtual | *snapshot* com memória, pelo hipervisor |

Na máquina virtual, quem copia é o hipervisor, de **fora**. A máquina nem percebe. É a melhor opção, quando existe.

Teste a ferramenta **antes**, em uma máquina igual. Algumas travam o sistema.

## Leve as suas

Em uma máquina invadida, `ps` e `ls` podem mentir. Leve programas confiáveis em um pendrive e grave o resultado **fora** dela. Nada de instalar: isso cobre espaço do disco onde pode haver algo apagado.

## Quando a pressa é outra

Um [ransomware](/conceitos/ransomware-as-primeiras-horas) está trancando arquivos agora? Primeiro, tire da **rede**. A coleta vem logo depois. Prova é importante, e gente e dados vêm antes.

- [ ] Hora do sistema comparada com um relógio certo
- [ ] Memória, se houver ferramenta testada
- [ ] Conexões e processos
- [ ] Registros com prazo curto copiados
- [ ] Disco por último
- [ ] Tudo com hash, tudo no caderno

> [!nao] Reiniciar “para ver se resolve”
>
> É o conselho mais comum do suporte e o que mais destrói. Inclua no treinamento de quem atende: em suspeita de invasão, tire da rede e **não** reinicie.

> [!atencao] Ensaie com cronômetro
>
> Rode o roteiro em uma máquina comum e guarde o resultado. No dia do incidente, você terá também um exemplo de como é uma máquina **normal**.
