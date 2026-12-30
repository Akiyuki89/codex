> [!definicao]
>
> Todo **evento** do Windows tem um número, o *Event ID*, que diz o que aconteceu, e campos que dizem quem, onde e quando. A maioria dos que interessam à defesa mora no registro **Segurança**.

> [!analogia] Os códigos do rádio dos bombeiros
>
> “Dez-quatro” é entendido. Outro número é acidente, outro é pedido de reforço. Ninguém decora a lista inteira. Decora os que fazem todos correrem, e deixa os outros colados no painel do caminhão.

```animacao
radio-dos-bombeiros
```

## Entradas e saídas

| Evento | Diz | Fique de olho quando |
| --- | --- | --- |
| **4624** | alguém entrou | tipo, hora ou origem fora do costume |
| **4625** | tentativa que falhou | muitas contas de uma só origem |
| **4634, 4647** | saiu | |
| **4648** | usou outra credencial de propósito | conta comum usando conta de administrador |
| **4672** | entrou com poderes especiais | conta que não deveria ter |
| **4740** | conta bloqueada | várias em minutos |

O campo **tipo de entrada** (*Logon Type*) muda tudo:

| Tipo | É | Exemplo |
| --- | --- | --- |
| 2 | no teclado | alguém na máquina |
| 3 | pela rede | abriu uma pasta compartilhada |
| 4, 5 | tarefa, serviço | programa |
| 7 | desbloqueou a tela | |
| 9 | outra credencial, só para a rede | `runas /netonly` |
| 10 | área de trabalho remota | RDP |
| 11 | com senha guardada, sem o domínio | notebook em casa |

E o motivo da falha no 4625 (*Sub Status*): `0xC0000064` é conta inexistente, `0xC000006A` é senha errada, `0xC0000234` é conta bloqueada, `0xC0000072` é conta desativada.

## No controlador de domínio

| Evento | Diz | Fique de olho quando |
| --- | --- | --- |
| **4768** | pediu o primeiro bilhete (Kerberos) | falhas em série |
| **4769** | pediu bilhete para um serviço | uma conta pede dezenas em pouco tempo, ou com cifra RC4 |
| **4771** | falha na primeira etapa | senha errada, código `0x18` |
| **4776** | validou senha por NTLM | onde NTLM já deveria ter sumido |
| **4662** | operação em objeto do diretório | pedido de replicação por quem não é controlador |
| **5136** | objeto do diretório alterado | política de grupo mudada fora de hora |

## Contas e grupos

| Evento | Diz |
| --- | --- |
| **4720, 4722, 4725, 4726** | conta criada, ativada, desativada, apagada |
| **4723, 4724** | trocou a própria senha; trocaram a senha de alguém |
| **4728, 4732, 4756** | incluído em grupo global, local, universal |
| **4738** | conta alterada |

Um 4728 ou 4756 em *Domain Admins* ou *Enterprise Admins* acorda alguém. Sempre.

## Programas, serviços e tarefas

| Evento | Registro | Diz |
| --- | --- | --- |
| **4688** | Segurança | programa iniciado (com a linha de comando, se ligada) |
| **4698, 4702** | Segurança | tarefa agendada criada, alterada |
| **7045** | Sistema | serviço instalado |
| **4697** | Segurança | serviço instalado, na versão auditada |
| **4104** | PowerShell operacional | o texto do script que rodou |
| **1116, 1117** | Defender | ameaça vista; ação tomada |
| **5001** | Defender | proteção em tempo real desligada |

## Apagar os rastros

| Evento | Registro | Diz |
| --- | --- | --- |
| **1102** | Segurança | o registro de segurança foi **apagado** |
| **104** | Sistema | outro registro foi apagado |
| **4719** | Segurança | a política de auditoria mudou |

O 1102 é escrito logo **depois** da limpeza, como primeira linha do registro novo. Diz qual conta limpou. Se a cópia foi mandada para fora em tempo real, a limpeza não adiantou.

## Ligar antes de precisar

Vários não vêm ligados. O mínimo, por política de grupo:

- [ ] auditoria avançada de entrada, contas, Kerberos e criação de processos;
- [ ] **linha de comando** no 4688;
- [ ] registro de blocos de script do PowerShell (4104);
- [ ] tamanho do registro Segurança bem maior que o padrão;
- [ ] envio para um [lugar central](/conceitos/coletar-e-centralizar-logs).

Para ir além do 4688, o [Sysmon](/conceitos/sysmon) traz o resumo do arquivo e as conexões de cada programa.

## A sequência conta mais

Um número solto raramente quer dizer algo. Esta rotina procura **ordens** suspeitas em um arquivo exportado:

```text eventos.jsonl
{"t":"02:10:01","id":4625,"conta":"adm-eva","origem":"10.20.1.44"}
{"t":"02:10:03","id":4625,"conta":"adm-eva","origem":"10.20.1.44"}
{"t":"02:10:05","id":4625,"conta":"adm-eva","origem":"10.20.1.44"}
{"t":"02:10:09","id":4624,"tipo":3,"conta":"adm-eva","origem":"10.20.1.44"}
{"t":"02:11:30","id":7045,"conta":"adm-eva","nome":"AtualizadorX"}
{"t":"02:14:02","id":1102,"conta":"adm-eva"}
{"t":"08:00:12","id":4625,"conta":"lia","origem":"10.20.1.8"}
{"t":"08:00:20","id":4624,"tipo":2,"conta":"lia","origem":"10.20.1.8"}
```

```py sequencia.py
import json
from collections import defaultdict

HISTORIAS = [
    ("errou 3 vezes e entrou", [4625, 4625, 4625, 4624]),
    ("entrou e instalou serviço", [4624, 7045]),
    ("instalou serviço e apagou o registro", [7045, 1102]),
]

por_conta = defaultdict(list)
for l in open("eventos.jsonl"):
    e = json.loads(l)
    por_conta[e["conta"]].append(e)

def contem(ids, trecho):
    resto = iter(ids)
    return all(i in resto for i in trecho)      # na ordem, mesmo com outros no meio

for conta, eventos in por_conta.items():
    ids = [e["id"] for e in eventos]
    achadas = [nome for nome, trecho in HISTORIAS if contem(ids, trecho)]
    print(f"{conta:<8} {eventos[0]['t']} a {eventos[-1]['t']}  {'; '.join(achadas) or 'rotina'}")
```

O resultado:

```text saída
adm-eva  02:10:01 a 02:14:02  errou 3 vezes e entrou; entrou e instalou serviço; instalou serviço e apagou o registro
lia      08:00:12 a 08:00:20  rotina
```

Lia errou a senha uma vez às oito da manhã, como todo mundo. A outra conta conta uma história completa em quatro minutos, na madrugada.

## Buscar no PowerShell

| Quero | Comando |
| --- | --- |
| últimos registros apagados | `Get-WinEvent -FilterHashtable @{LogName='Security';Id=1102}` |
| falhas da última hora | `Get-WinEvent -FilterHashtable @{LogName='Security';Id=4625;StartTime=(Get-Date).AddHours(-1)}` |
| ler um arquivo exportado | `Get-WinEvent -Path C:\caso\Security.evtx -MaxEvents 100` |

O `FilterHashtable` filtra **antes** de trazer. Usar `Where-Object` depois funciona e demora muito mais.

> [!nao] Arquivo de exemplo
>
> Os eventos são inventados, com campos encurtados. Os comandos do PowerShell vêm da documentação e não foram executados aqui.

> [!atencao] Cinco para começar hoje
>
> 1102, 4719, 7045, inclusão em grupo de administradores e 4625 em série. Dão pouco alarme falso e pegam muita coisa.

## Fontes

- [Microsoft: eventos a monitorar no Active Directory (Apêndice L)](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor)
- [Microsoft: recomendações de auditoria](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/audit-policy-recommendations)
- [Sysinternals: Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)
