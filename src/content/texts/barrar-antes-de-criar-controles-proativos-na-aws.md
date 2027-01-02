> [!definicao]
>
> Um **controle proativo** examina o recurso **antes** de ele ser criado e pode recusar. Na AWS, a peça principal são os **CloudFormation Hooks**: pontos de parada em que uma regra lê o pedido e diz "siga" ou "pare".

> [!analogia] A conferência na doca
>
> Mercadoria estragada que já entrou no estoque dá trabalho: achar, separar, devolver. A quitanda passou a conferir **na doca**, com a caixa ainda no caminhão. O que não serve volta na mesma viagem. Só que isso vale para quem entra pela doca. Quem traz uma caixa pela porta da frente não é conferido.

```animacao
conferencia-na-doca-aws
```

## Três momentos para a mesma regra

| Momento | Ferramenta | Custo do erro |
| --- | --- | --- |
| No computador e no *pull request* | cfn-lint, Guard, [Checkov](/conceitos/checkov-e-opa) | Um minuto |
| **Na hora de criar** | CloudFormation Hook, SCP | A publicação falha |
| Depois de criado | [Config](/conceitos/regras-gerenciadas-e-proprias-na-aws) | O recurso já existiu |

Os três se completam. O primeiro é o mais rápido, e a pessoa pode pular. O segundo ninguém pula. O terceiro pega o que entrou por outro caminho.

## Quem passa pela doca

```ramos
Como o recurso é criado?
CloudFormation, CDK, SAM -> O hook examina
Terraform com o provider awscc, ou Cloud Control API -> O hook examina
Terraform com o provider aws -> Passa por fora. Use validação no pipeline
Console, CLI, SDK -> Passa por fora. Use SCP e Config
```

Essa tabela decide se hooks servem para a sua empresa. Uma casa toda em Terraform comum ganha pouco com eles.

## Começar pelo que já vem pronto

Desde novembro de 2026, o CloudFormation traz dezenas de controles mantidos pela AWS, sem custo, para proteção de dados e continuidade. Os de proteção de dados vêm ligados em **modo de aviso** em todas as contas: a publicação segue, e o aviso aparece nos eventos da *stack*. Cada um pode passar de `WARN` para `FAIL`.

## Escrever a própria regra

Um **Guard Hook** lê um arquivo de regras guardado no S3. "Banco nunca é público, e o backup tem pelo menos 7 dias":

```text regras.guard
let bancos = Resources.*[ Type == 'AWS::RDS::DBInstance' ]

rule banco_privado when %bancos !empty {
    %bancos.Properties.PubliclyAccessible == false
        <<Banco publico: ponha PubliclyAccessible: false>>
}

rule backup_de_uma_semana when %bancos !empty {
    %bancos.Properties.BackupRetentionPeriod >= 7
        <<Backup curto: use BackupRetentionPeriod 7 ou mais>>
}
```

O texto entre `<<` e `>>` explica a falha. Ele vai para o bucket de registros do hook; nos eventos da *stack* aparece o **nome da regra**. Por isso vale dar nomes que se entendem sozinhos.

Um **Lambda Hook** chama uma função sua, para regras que precisam consultar algo. Ela recebe o recurso e responde em um formato fixo. Aqui está uma, rodando no computador com o mesmo evento que receberia:

```py hook.py
def handler(event, context):
    alvo = event["requestData"]
    p = alvo["targetModel"]["resourceProperties"]
    faltas = []
    if p.get("PubliclyAccessible", True):
        faltas.append("ponha PubliclyAccessible: false")
    if int(p.get("BackupRetentionPeriod", 1)) < 7:
        faltas.append("use BackupRetentionPeriod 7 ou mais")
    return {
        "hookStatus": "FAILED" if faltas else "SUCCESS",
        "errorCode": "NonCompliant" if faltas else None,
        "message": f"{alvo['targetLogicalId']}: " + ("; ".join(faltas) or "ok"),
        "clientRequestToken": event["clientRequestToken"],
    }
```

```text saída
SUCCESS  BancoDaLoja: ok
FAILED   BancoDoDavi: ponha PubliclyAccessible: false; use BackupRetentionPeriod 7 ou mais
FAILED   BancoDeTeste: use BackupRetentionPeriod 7 ou mais
```

O `BancoDoDavi` não escreveu nenhuma das duas propriedades. O valor que **falta** é tratado como ruim. Fazer o contrário é o furo clássico deste tipo de regra.

## Parar ou avisar

| Modo | O que acontece na violação |
| --- | --- |
| `WARN` | Cria, e registra o aviso |
| `FAIL` | A criação para, e a *stack* volta atrás |

Comece em `WARN`, leia os avisos por duas semanas e só então mude. Um hook em `FAIL` mal escrito para **todas** as publicações da empresa, a correção urgente das três da manhã incluída.

## E para quem usa Terraform

O mesmo papel é feito no pipeline: o *plan* vira JSON, e uma regra o examina antes do *apply*. Há [artigo sobre isso](/conceitos/checkov-e-opa). Uma parte cabe no próprio código, com [validação de variáveis](/conceitos/validacao-de-variaveis-no-terraform) e `precondition`.

A diferença é quem manda. O pipeline é do time. Por isso, para o que é inegociável, mantenha uma [SCP](/conceitos/escrever-a-primeira-scp) ou uma [política declarativa](/conceitos/politicas-declarativas-na-aws) por baixo.

> [!nao] O hook e a mudança
>
> Ele roda ao **criar**, **alterar** e, se você quiser, ao **apagar**. Atenção ao último: ele só é chamado quando a *stack* inteira é apagada ou o pedido vem do Cloud Control. Para pegar **uma linha removida** do modelo, o hook precisa olhar o *change set*.

> [!atencao] Regra sem dono morre
>
> Toda regra que bloqueia precisa de um nome para onde escrever e de um jeito de pedir exceção. Sem os dois, alguém acha um caminho por fora da doca, e a regra passa a esconder o problema.
