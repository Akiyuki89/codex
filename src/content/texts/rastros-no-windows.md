> [!definicao]
>
> Um **artefato** é qualquer coisa que o sistema grava por motivos dele e que acaba contando o que alguém fez. O Windows não guarda isso para vigiar: guarda para abrir programas mais rápido, lembrar os últimos arquivos ou manter a compatibilidade.

> [!analogia] A casa com um mordomo caprichoso
>
> O mordomo anota tudo para servir melhor: qual xícara foi usada, que porta range, quem prefere chá. Ele nunca pensou em espionar. Quando some o relógio, a caderneta do **chá** diz quem estava na sala às quatro. É preciso saber em qual caderneta procurar.

```animacao
mordomo-caprichoso
```

:::nota
Este artigo parte da documentação pública. Os exemplos são **modelos** montados para estudo, e não saídas de uma máquina Windows ligada aqui.
:::

## Quem entrou?

O Visualizador de Eventos guarda isso no registro **Security**:

| Evento | Quer dizer |
| --- | --- |
| 4624 | entrada com sucesso |
| 4625 | entrada recusada |
| 4634 | sessão encerrada |
| 4720 | conta criada |
| 1102 | o registro de segurança foi **limpo** |

O 4624 traz o **tipo de logon**, que muda tudo:

| Tipo | Como |
| --- | --- |
| 2 | no teclado da máquina |
| 3 | pela rede, como uma pasta compartilhada |
| 5 | um serviço |
| 7 | desbloqueio da tela |
| 10 | área de trabalho remota |

Um tipo **10**, às 3h da manhã, vindo de fora, conta uma história. Um tipo 5 no mesmo horário é rotina.

## O que rodou?

| Onde | Responde | Cuidado |
| --- | --- | --- |
| evento **4688** | que programa foi iniciado, por quem | precisa ser ligado; a linha de comando exige outra opção |
| **Sysmon** | o mesmo, com hash e rede | só se foi instalado antes |
| **Prefetch** | rodou, quantas vezes, quando | costuma vir desligado em servidores |
| **Amcache** | o arquivo **existiu** ali, com hash | sozinho, não prova execução |
| **ShimCache** | o Windows **viu** o arquivo | também não prova; é gravado ao desligar |
| evento **7045** | um serviço foi instalado (registro System) | programas legítimos também instalam |
| evento **4698** | uma tarefa agendada foi criada | idem |

O **Prefetch** fica em `C:\Windows\Prefetch`, com um arquivo `.pf` por programa. Ele existe para abrir programas mais rápido.

A diferença entre “existiu” e “rodou” derruba muito laudo. Escreva o que o artefato prova, e nada além.

## O que foi aberto?

- **Arquivos recentes**: atalhos `.lnk` criados sozinhos. Guardam caminho, datas e o disco de origem, até de um pendrive que já foi embora.
- **Jump Lists**: a lista que aparece ao clicar com o botão direito em um programa.
- **Shellbags**: pastas que a pessoa abriu no Explorador, mesmo já apagadas.
- **Lixeira**: guarda o nome original e a hora da exclusão.

## Que pendrive foi ligado?

O **registro do Windows** (um banco de configurações, também chamado de *Registry*) guarda cada aparelho, em `SYSTEM\CurrentControlSet\Enum\USBSTOR`, com marca e número de série. Cruzando com os atalhos, chega-se a “este arquivo foi aberto daquele pendrive”.

## De onde veio este arquivo?

O que chega da internet ganha uma etiqueta escondida, o **Mark of the Web**. É um texto grudado no arquivo, chamado `Zone.Identifier`:

```text
[ZoneTransfer]
ZoneId=3
ReferrerUrl=https://exemplo.example/baixar
HostUrl=https://arquivos.exemplo.example/leitor.zip
```

`ZoneId=3` é a internet. É por causa dessa etiqueta que o Windows avisa antes de abrir. Em um caso, ela pode dar o **endereço** do download. Copiar para um pendrive FAT a perde, porque só o NTFS guarda.

## Ler com um programa

Na prática, exporta-se e filtra-se. Este arquivo imita uma exportação em JSON, com um evento por linha:

```py eventos.py
import json

TIPO = {2: "no teclado", 3: "pela rede", 7: "desbloqueio", 10: "área remota"}

for linha in open("eventos.jsonl", encoding="utf-8"):
    e = json.loads(linha)
    if e["conta"] == "SYSTEM":
        continue
    frase = {
        4624: lambda: f"entrou, {TIPO.get(e['tipo'], e['tipo'])}, de {e['origem']}",
        4625: lambda: f"errou a senha, de {e['origem']}",
        4688: lambda: f"rodou {e['programa']}",
        7045: lambda: f"instalou o serviço {e['servico']}",
        1102: lambda: "LIMPOU o registro de segurança",
    }[e["id"]]()
    print(e["hora"][11:19], e["conta"], frase)
```

O resultado:

```text saída
02:58:10 suporte errou a senha, de 203.0.113.50
02:58:31 suporte errou a senha, de 203.0.113.50
03:01:02 suporte entrou, área remota, de 203.0.113.50
03:06:40 suporte rodou C:\Users\Public\leitor.exe
03:07:12 suporte instalou o serviço Leitor Rápido
03:41:55 suporte LIMPOU o registro de segurança
```

A última linha chama a atenção. Quem limpou o registro deixou o evento de que limpou. É por isso que os registros devem ir para [outro lugar](/conceitos/coletar-e-centralizar-logs), na hora em que nascem.

## Ferramentas

| Ferramenta | Para quê |
| --- | --- |
| **KAPE**, **Velociraptor** | colher só os artefatos, em minutos |
| Ferramentas de **Eric Zimmerman** | transformar cada artefato em tabela |
| **Chainsaw**, **Hayabusa** | passar regras Sigma em registros exportados |
| **Plaso** | [linha do tempo](/conceitos/linha-do-tempo-com-plaso) com tudo |

## Preparar antes

- [ ] Ligar a auditoria de criação de processos, com linha de comando
- [ ] Aumentar o tamanho do registro Security; o padrão enche rápido
- [ ] Instalar o [Sysmon](/conceitos/sysmon) com uma configuração conhecida
- [ ] Enviar tudo a um servidor central

O que não foi ligado antes do incidente **não existe** depois dele.

> [!nao] Um artefato, uma dúvida
>
> Conclusão que se apoia em **uma** fonte balança. Procure outra, de natureza diferente: evento e Prefetch, atalho e registro de USB.

> [!atencao] Conheça uma máquina sã
>
> Colha os artefatos do seu próprio computador e tente explicar um dia seu. É o melhor treino, e você descobre o que é normal.
