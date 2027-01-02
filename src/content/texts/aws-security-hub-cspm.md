> [!definicao]
>
> O **AWS Security Hub CSPM** faz duas coisas. **Checa** se a conta segue boas práticas, com regras prontas, e dá uma nota. E **junta** em um lugar os avisos dos outros serviços, todos no mesmo formato. CSPM é a sigla de *cloud security posture management*, cuidar da "postura" da nuvem.

> [!analogia] O livro do síndico
>
> O zelador anota vazamento em um caderno, o porteiro em outro, a empresa do elevador manda e-mail. Ninguém sabe o que está pendente. O síndico criou **um livro**: todo aviso, de quem for, entra ali com data, andar e gravidade. E uma vez por mês ele percorre o prédio com a **lista de vistoria**.

```animacao
livro-do-sindico-aws
```

## Dois nomes que confundem

| | Security Hub **CSPM** | **Security Hub** (novo) |
| --- | --- | --- |
| O que é | O Security Hub de sempre, renomeado em 2025 | Um painel por cima de todos |
| Faz | Checagens, nota, lista de achados | Liga os pontos: falha + exposição + dado sensível |
| Formato | ASFF | OCSF, um padrão aberto |
| Preço | Por checagem | O essencial é gratuito desde dezembro de 2026; o resto é por recurso |

Os dois funcionam juntos. Este artigo trata do primeiro, que é o que dá a nota.

## As listas de checagem

| Padrão | Para quem |
| --- | --- |
| **AWS Foundational Security Best Practices** | Todos. Comece e, talvez, termine nele |
| CIS AWS Foundations | Auditoria pede "CIS" |
| PCI DSS | Quem guarda ou transmite cartão |
| NIST 800-53 | Governo americano e seus fornecedores |

Ligar quatro padrões no primeiro dia quadruplica a lista, e não a segurança. Eles se repetem muito: com os achados **consolidados** ligados, uma mesma falha aparece uma vez só.

## O seu programa também escreve no livro

Qualquer checagem sua pode virar um achado. Esta confere se cada banco teve a restauração **testada** no último trimestre:

```py backup_testado.py
import boto3
from datetime import date, datetime, timezone

CONTA, HOJE = "123456789012", date(2027, 1, 2)
TESTES = {"loja": date(2026, 12, 10), "estoque": date(2026, 3, 1), "folha": None}

def achado(banco, ultimo):
    agora = datetime.now(timezone.utc).isoformat()
    return {
        "SchemaVersion": "2018-10-08", "AwsAccountId": CONTA,
        "Id": f"backup-testado/{banco}",                     # igual toda vez: atualiza, não duplica
        "ProductArn": f"arn:aws:securityhub:sa-east-1:{CONTA}:product/{CONTA}/default",
        "GeneratorId": "backup-testado", "Types": ["Software and Configuration Checks"],
        "CreatedAt": agora, "UpdatedAt": agora,
        "Severity": {"Label": "HIGH" if ultimo is None else "MEDIUM"},
        "Title": f"Restauração do banco {banco} não testada em 90 dias",
        "Description": f"Último teste: {ultimo or 'nunca'}. Rode o roteiro de restauração.",
        "Resources": [{"Type": "AwsRdsDbInstance", "Id": f"arn:aws:rds:sa-east-1:{CONTA}:db:{banco}"}],
    }

vencidos = [achado(b, u) for b, u in TESTES.items() if u is None or (HOJE - u).days > 90]
r = boto3.client("securityhub").batch_import_findings(Findings=vencidos)
print("enviados:", r["SuccessCount"], "recusados:", r["FailedCount"])
```

```bash
python3 backup_testado.py
aws securityhub get-findings --query 'Findings[].[Severity.Label, Title]' --output text | sort
```

```text saída
enviados: 2 recusados: 0
HIGH	Restauração do banco folha não testada em 90 dias
MEDIUM	Restauração do banco estoque não testada em 90 dias
```

A descrição diz **o que fazer**. Um achado que só acusa volta para a fila três vezes. A consulta roda no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack); na AWS, o mesmo banco apareceria ao lado dos avisos do GuardDuty.

## Ele depende do Config

As checagens leem as fotos do [AWS Config](/conceitos/o-que-o-aws-config-registra). Sem o gravador ligado, ou sem gravar os tipos certos, a checagem fica em `NO_DATA`, e a nota engana. O Security Hub CSPM pode criar um gravador próprio. Confira a cobertura antes de comemorar 98%.

## Quanto custa

São Paulo, janeiro de 2027: US$ 0,001 por checagem nas primeiras 100.000 do mês e US$ 0,0008 nas 400.000 seguintes. Receber achados é grátis até 10.000 por mês.

Uma conta com mil recursos e um padrão faz dezenas de milhares de checagens: algumas dezenas de dólares. O que costuma pesar mais é o **Config** por trás.

## Da lista ao conserto

**O que faz diferença**

```fluxo
Uma região | Junta os achados de todas as regiões em uma
Regras de automação | Baixam ou sobem a gravidade por etiqueta
Dono | A etiqueta "dono" diz para quem vai
EventBridge | Abre o chamado, com o texto do conserto
Nota | Acompanhe a direção, e não o número
```

Uma regra de automação útil: achado em conta de testes vira `LOW`; em recurso com `dado=pessoal`, vira `CRITICAL`. A gravidade que vem de fábrica não sabe o que é importante **para você**.

## Desligar uma checagem

É legítimo, com motivo escrito. Se a checagem exige MFA físico no root e a empresa removeu o root das contas-membro, ela não se aplica. Use **desativar o controle** para a organização toda e **suprimir** para um recurso só. Deixar vermelho para sempre ensina todos a ignorar vermelho.

## Quando não usar

Uma conta pequena, sem auditoria, pode começar com o Security Hub essencial, que é gratuito, e o Trusted Advisor. Ligue o CSPM quando houver alguém com **uma hora por semana** para tratar a lista.

> [!nao] A nota sobe enganando
>
> Apagar recursos velhos, desligar controles e suprimir achados também melhoram a nota. Acompanhe junto o número de controles desligados.

> [!atencao] Comece por cinco
>
> Na primeira semana, filtre `CRITICAL` e trate cinco. Exportar 2.400 linhas para uma planilha e pedir "resolvam" é o jeito mais conhecido de nada acontecer.
