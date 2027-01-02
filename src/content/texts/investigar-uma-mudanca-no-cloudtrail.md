> [!definicao]
>
> Às 15h o site parou. Alguém descobre que a porta 443 do firewall sumiu. Ninguém mexeu, dizem. **Investigar no CloudTrail** é montar a linha do tempo: o que mudou, quem mudou, com qual credencial, e o que mais essa credencial andou fazendo.

> [!analogia] O detetive e os recibos
>
> O detetive do filme não pergunta "foi você?". Ele junta **recibos**: o pedágio das 14h02, o café das 14h20, o estacionamento das 14h55. Em cima da mesa, na ordem, os papéis contam a tarde inteira. E quase sempre a história é sem graça: a pessoa entrou na porta errada, com a chave certa, querendo ajudar.

```animacao
detetive-e-recibos-aws
```

## O caminho

**Cinco perguntas, nesta ordem**

```fluxo
O que mudou? | o número do recurso: sg-0a1b
Quando? | uma janela pequena, em UTC
Qual chamada? | RevokeSecurityGroupIngress
Quem? | o ARN, a sessão e o IP
O que mais? | tudo daquela sessão, antes e depois
```

## Os eventos

Oito eventos de exemplo, no formato dos arquivos do CloudTrail. Primeiro, **quem tocou no recurso**:

```py quem.py
import json, sys
eventos = json.load(open("eventos.json"))["Records"]

def linha(e):
    quem = e["userIdentity"]["arn"].split("assumed-role/")[-1]
    return f'{e["eventTime"][11:19]}  {quem:<17} {e["eventName"]:<28} {e["sourceIPAddress"]:<13} {e["errorCode"] or "ok"}'

def busca(texto):
    return [e for e in eventos if texto in json.dumps(e)]

for e in busca(sys.argv[1]): print(linha(e))
```

```text tudo que cita o firewall da loja
17:43:05  RedeAdmin/ajuste  DeleteSecurityGroup          203.0.113.24  Client.DependencyViolation
17:44:48  RedeAdmin/ajuste  RevokeSecurityGroupIngress   203.0.113.24  ok
17:46:02  RedeAdmin/ajuste  RevokeSecurityGroupIngress   203.0.113.24  ok
```

Temos a chamada e a sessão: `RedeAdmin/ajuste`. Mas "ajuste" não é uma pessoa. Alguém **assumiu** o papel `RedeAdmin` e deu esse nome. Procure por ele:

```text quem criou a sessão "ajuste"
17:40:11  Operacao/rui      AssumeRole                   203.0.113.24  ok
```

Foi o Rui. Agora, a pergunta que mais gente esquece: **o que mais?** Junte tudo do mesmo endereço:

```text a tarde inteira daquele computador
17:40:11  Operacao/rui      AssumeRole                   203.0.113.24  ok
17:41:30  RedeAdmin/ajuste  DescribeSecurityGroups       203.0.113.24  ok
17:43:05  RedeAdmin/ajuste  DeleteSecurityGroup          203.0.113.24  Client.DependencyViolation
17:44:48  RedeAdmin/ajuste  RevokeSecurityGroupIngress   203.0.113.24  ok
17:46:02  RedeAdmin/ajuste  RevokeSecurityGroupIngress   203.0.113.24  ok
```

A história aparece. Ele consultou um firewall de **homologação**, tentou apagar outro, recebeu recusa porque estava em uso, e então tirou as regras uma por uma, achando que era o de teste. Ninguém agiu de má-fé. Faltou conferir o número.

## Em grande quantidade

Uma organização gera milhões de eventos por dia. O Athena lê os arquivos do bucket como uma tabela:

```sql
SELECT eventtime, useridentity.arn, eventname, sourceipaddress, errorcode
FROM cloudtrail
WHERE conta = '123456789012'
  AND regiao = 'sa-east-1'
  AND dia BETWEEN '2027/01/02' AND '2027/01/03'
  AND eventname IN ('RevokeSecurityGroupIngress', 'AuthorizeSecurityGroupIngress',
                    'ModifySecurityGroupRules', 'DeleteSecurityGroup')
  AND requestparameters LIKE '%sg-0loja%'
ORDER BY eventtime;
```

As três primeiras condições são **partições**: escolhem quais pastas ler. Sem elas, a consulta lê anos de arquivos, demora e custa. Monte a tabela antes de precisar dela. Esta consulta não foi executada aqui.

## Ligar o nome à pessoa

| `userIdentity` | Quem é |
|---|---|
| `assumed-role/AWSReservedSSO_.../rui@quitanda.example` | pessoa, pelo Identity Center: o nome já vem |
| `assumed-role/Papel/nome-qualquer` | procure o `AssumeRole` que criou a sessão |
| `assumed-role/quitanda-api/i-0abc` | uma instância EC2: o nome é o dela |
| `assumed-role/Deploy/GitHubActions` | o CI: o registro dele diz qual commit |
| `:user/antigo` | chave fixa. Pergunte por que ela ainda existe |
| `:root` | pare tudo e descubra |

Para o segundo caso não acontecer, o papel pode **exigir** um nome de sessão igual ao do usuário, com a condição `sts:RoleSessionName` na política de confiança.

## Leituras que também contam

- **Muitos `AccessDenied` seguidos**, de serviços diferentes: alguém está testando o que a credencial pode fazer. Trate como [chave vazada](/conceitos/a-chave-vazou-o-que-fazer-na-primeira-hora-na-aws).
- **`ConsoleLogin` sem segunda etapa**, ou de um país novo.
- **Ação em região que você não usa.**
- **Nada no horário da mudança**: você está na região errada, olhou o fuso errado, ou o que mudou é um evento de **dados**, que não estava ligado.

## Depois de achar

```ramos
A mudança foi...
Um engano -> Desfaça, e tire da pessoa a permissão de fazer isso à mão
Uma automação -> Corrija o código, ou ela muda de novo em uma hora
Alguém que não deveria ter acesso -> Siga o roteiro de credencial vazada
Ninguém sabe explicar -> Guarde os arquivos e trate como incidente até provar o contrário
```

O melhor resultado não é um culpado. É a mudança que passa a ser **impossível** de fazer sem revisão.

> [!atencao] O fuso de três horas
>
> O CloudTrail grava em UTC. "O site caiu às 15h" são **18h** nos eventos. Procurar às 15h não acha nada e leva à conclusão errada de que ninguém mexeu. Escreva os dois horários na primeira linha das suas anotações.
