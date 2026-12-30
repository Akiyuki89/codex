> [!definicao]
>
> O **Plaso** é um programa livre que percorre uma imagem de disco ou uma pasta, reconhece os formatos que têm datas e monta uma **supertimeline**: a linha do tempo com tudo, de todas as fontes. São dois passos: o `log2timeline` **extrai**, e o `psort` **ordena e filtra**.

> [!analogia] Os vídeos de todos os tios
>
> Na festa, seis tios filmaram. Cada celular tem um pedaço. Um primo paciente juntou tudo por **horário**: às 20h14, o bolo inteiro; às 20h16, uma mão; às 20h17, o Totó lambendo o focinho. Nenhum vídeo sozinho mostrava o caso. Mas ninguém assiste às seis horas: procura-se perto das 20h15.

```animacao
videos-dos-tios
```

## Instalar

O projeto recomenda a imagem de contêiner, `log2timeline/plaso`, ou os pacotes dele para Ubuntu. Evite versões com mais de seis meses. O próprio programa avisa:

```text saída
plaso - pinfo version 20260119
plaso - log2timeline version 20260119
```

## O material

Para o treino, uma pasta com três arquivos tirados de um servidor:

```text saída
evidencia/home/lia/.bash_history
evidencia/var/log/dpkg.log
evidencia/var/log/auth.log
```

## Passo 1: extrair

```bash
log2timeline.py --timezone America/Sao_Paulo --storage-file caso.plaso evidencia/
```

O `--timezone` diz em que fuso estavam os registros que **não dizem** o fuso, como o `auth.log`. Em um disco de verdade, este passo leva horas. Você o faz **uma vez**.

O que ele achou:

```bash
pinfo.py caso.plaso
```

```text saída
Parser (plugin) name : Number of events
--------------------------------------------------------------------------------
        bash_history : 2
                dpkg : 2
            filestat : 24
  syslog_traditional : 4
               Total : 32
```

Ele reconheceu o histórico do terminal, o registro de pacotes e o de acessos. E `filestat`, as datas dos próprios arquivos, é o que mais aparece.

## Passo 2: filtrar

Sem filtro, você se afoga. Peça uma **fatia** em volta de um momento conhecido:

```bash
psort.py -o dynamic --slice "2026-12-28T03:20:00-03:00" --slice_size 10 \
  --output_time_zone America/Sao_Paulo -w fatia.csv caso.plaso
```

Dez minutos antes e dez depois:

```text saída
03:11:58 Log File       [sshd  pid: 809] Failed password for lia from 203.0.113.50 port 50118 ssh2
03:12:07 SSH Log        Successful login of user: lia from 203.0.113.50:50122 using authentication method: passw
03:14:20 Bash History   Command executed: ls /srv/matriculas
03:20:11 Log File       [useradd  pid: 900] new user: name=suporte2  UID=1002  GID=1002  home=/home/suporte2  sh
03:25:01 dpkg log file  install rclone:amd64 <none> 1.60.1
03:25:03 dpkg log file  status installed rclone:amd64 1.60.1
03:27:55 Bash History   Command executed: rclone copy /srv/matriculas remoto:
```

Uma história inteira, vinda de **três** arquivos: entrada, olhada, conta nova, programa instalado, cópia.

Também se filtra por texto. No registro de acessos, o texto da linha fica no campo `body`; no histórico do terminal, em `command`:

```bash
psort.py -o dynamic -w suporte2.csv caso.plaso "body contains 'suporte2'"
```

```text saída
datetime,source_long,message
2026-12-28T03:20:11.000000-03:00,Log File,[useradd  pid: 900] new user: name=suporte2  UID=1002  GID=1002  hom
```

## As datas enganosas

O `filestat` da nossa pasta mostra a data em que **nós copiamos** os arquivos, e não a do servidor. Por isso, rode sobre a **imagem do disco**. Dela, saem as datas verdadeiras e até os apagados.

E um tipo de data não é igual a outro:

| Nome | Quer dizer |
| --- | --- |
| *Content Modification* | o conteúdo mudou |
| *Metadata Modification* | mudou nome, dono ou permissão |
| *Last Access* | alguém leu; muitas vezes está desligado |
| *Creation* | apareceu **naquele** disco |

## Um método para não se perder

1. Comece com **um** fato confirmado e a hora dele.
2. Peça uma fatia de dez minutos em volta.
3. Achou algo novo? Ele vira o centro da próxima fatia.
4. Copie só as linhas que importam para a [sua linha do tempo](/conceitos/linha-do-tempo-do-ataque).

A supertimeline é o rascunho. O resultado do trabalho são vinte linhas que se explicam.

## Quando há muita gente

O **Timesketch**, também livre, recebe o arquivo do Plaso e deixa a equipe buscar, marcar e comentar no navegador.

> [!nao] Silêncio também é dado
>
> Entre 3h12 e 8h02, ninguém entrou. Ou o registro foi apagado. O Plaso mostra o que **existe**; o buraco, você é que precisa notar.

> [!atencao] Só o necessário
>
> Para uma resposta rápida, limite os formatos com `--parsers`. Ler só registros e navegadores leva uma fração do tempo.
