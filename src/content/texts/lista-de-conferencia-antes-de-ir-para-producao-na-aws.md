> [!definicao]
>
> Antes de abrir ao público, percorra esta lista. Cada item tem uma **prova**: algo que você mostra, e não algo que lembra. Sem prova, o item está aberto.

> [!analogia] A lista do piloto
>
> O piloto já decolou três mil vezes, e **mesmo assim** lê a lista em voz alta. Ele não duvida do que sabe. Ele sabe que, no dia corrido, a memória pula uma linha, e avisa que não pulou.

```animacao
lista-do-piloto-aws
```

## Os que não têm volta

Faça estes **primeiro**. Consertar depois custa caro, ou é tarde.

| Pergunta | A prova |
|---|---|
| Já restauramos um backup? | data, tempo medido e dados conferidos |
| O backup está fora do alcance de quem invade? | [outra conta, ou com trava](/conceitos/aws-backup) |
| A conta raiz tem segundo fator, e nenhuma chave? | relatório de credenciais do IAM |
| Há alguma chave no histórico do código? | varredura em **todo** o histórico |
| A faixa da rede colide com outra que vamos ligar? | a lista de faixas da empresa |
| A chave da tabela do DynamoDB espalha? | desenho com o dado da hora cheia |
| A exclusão acidental está travada no banco? | a opção ligada, no código |

## Segurança

| Pergunta | A prova |
|---|---|
| Alguma porta além de 80 e 443 está aberta ao mundo? | lista de regras com `0.0.0.0/0` |
| O banco tem endereço público? | `PubliclyAccessible` é `false` |
| Algum balde é público sem querer? | bloqueio de acesso público na **conta** |
| Cada programa tem o próprio papel? | nenhum `*` em ação **e** recurso |
| Quem saiu da empresa ainda entra? | lista de acessos, revista no mês |
| Os segredos trocam sozinhos? | a data da última troca |
| CloudTrail e GuardDuty estão ligados em todas as regiões? | a tela da conta de segurança |

## Aguentar

| Pergunta | A prova |
|---|---|
| Uma zona cai: o que acontece? | [ensaio](/conceitos/o-primeiro-experimento-na-aws), com o tempo medido |
| Quantas pessoas aguentamos? | teste de carga com o **dobro** do esperado |
| O banco aguenta as conexões no máximo de cópias? | conta: cópias vezes conexões |
| As cotas da conta de produção servem? | [limites](/conceitos/limites-que-mais-aparecem-na-aws) conferidos **nela** |
| Um serviço externo para: paramos junto? | prazo curto em cada chamada |
| A mesma mensagem duas vezes cobra duas vezes? | teste que repete |
| O certificado renova sozinho? | o registro de validação ainda está no DNS |

## Enxergar

| Pergunta | A prova |
|---|---|
| Se o site cair às 3h, quem é avisado? | um alarme **disparado de propósito** |
| O alarme olha o que a pessoa sente? | erros e demora, e não só processador |
| Dá para achar um pedido pelo número? | uma busca nos registros, feita agora |
| Os registros têm prazo para sumir? | a retenção de cada grupo |
| Algum registro tem senha, cartão ou CPF? | busca em um dia de registros |

## Publicar e voltar

| Pergunta | A prova |
|---|---|
| Toda a infraestrutura está em código? | `plan` sem nenhuma diferença |
| Quanto leva para voltar à versão anterior? | feito uma vez, e cronometrado |
| O banco aceita a versão velha e a nova juntas? | as duas rodando, em teste |
| Alguém consegue mudar produção pelo console? | quem, e por quê |

## Custo

| Pergunta | A prova |
|---|---|
| Quanto custa por mês, no normal e no pico? | a conta escrita |
| Somos avisados antes de estourar? | [orçamento](/conceitos/alertas-de-custo-com-aws-budgets) com e-mail confirmado |
| Cada recurso tem dono? | etiquetas `sistema` e `time` |
| O ambiente de testes desliga à noite? | a agenda |

## Pessoas

| Pergunta | A prova |
|---|---|
| Quem decide desligar tudo? | nome e telefone |
| Há um guia para os três problemas mais prováveis? | alguém que **não** escreveu conseguiu seguir |
| Os dados pessoais estão mapeados? | o que guardamos, onde, por quanto tempo |
| Como avisamos os clientes em uma queda? | uma página fora deste sistema |

## Uma parte se confere sozinha

Estas perguntas têm resposta na API. Um programa pequeno confere toda semana:

```py confere.py
import boto3
ec2, rds, logs = (boto3.client(s) for s in ("ec2", "rds", "logs"))
abertas = [f"{g['GroupName']}:{p.get('FromPort', 'todas')}" for g in ec2.describe_security_groups()["SecurityGroups"]
           for p in g["IpPermissions"] if p.get("FromPort") not in (80, 443)
           and any(r["CidrIp"] == "0.0.0.0/0" for r in p["IpRanges"])]
bancos = rds.describe_db_instances()["DBInstances"]
itens = {"portas abertas ao mundo": abertas,
         "banco com endereço público": [b["DBInstanceIdentifier"] for b in bancos if b["PubliclyAccessible"]],
         "banco sem trava de exclusão": [b["DBInstanceIdentifier"] for b in bancos if not b["DeletionProtection"]],
         "registro sem prazo": [g["logGroupName"] for g in logs.describe_log_groups()["logGroups"] if "retentionInDays" not in g]}
for nome, achados in itens.items():
    print(f"{'FALTA' if achados else 'ok':<6}{nome:<30}{', '.join(achados)}")
```

```text em um emulador, com uma conta malcuidada
FALTA portas abertas ao mundo       teste-rapido:5432
ok    banco com endereço público    
FALTA banco sem trava de exclusão   quitanda
FALTA registro sem prazo            /quitanda/api
```

O programa lê só IPv4 e uma região. O [Trusted Advisor](/conceitos/recomendacoes-do-trusted-advisor) e o [Security Hub](/conceitos/aws-security-hub-cspm) fazem centenas dessas conferências.

## Quando adiar

```ramos
Falta um item, e a data é amanhã. E agora?
Está em "os que não têm volta" -> adie
Tem contorno, com dono e data para acabar -> siga, por escrito
Ninguém sabe se falta -> trate como faltando
Falta só porque "não se aplica" -> escreva o motivo, e siga
```

> [!atencao] A lista que vira carimbo
>
> Marcar quarenta quadrinhos em dez minutos é pior que não ter lista: agora há um papel dizendo que está tudo bem. Peça a **prova**. Se três itens por vez ficarem abertos, a lista está funcionando.
