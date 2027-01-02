> [!definicao]
>
> O **IAM Access Analyzer** lê as políticas da conta e responde a perguntas de segurança: **quem de fora** consegue acessar isto? **quais permissões ninguém usa**? **esta política nova dá mais do que a antiga**? Ele não olha acessos que aconteceram. Ele **raciocina** sobre o que a política permitiria.

> [!analogia] O chaveiro consultor
>
> O consultor não fica na porta contando quem entra. Ele **examina as fechaduras** e avisa: "esta aqui abre com a chave do vizinho". Ninguém do prédio ao lado entrou ainda, e talvez nunca entrasse. Mas a fechadura deixa, e agora a Jandira sabe antes.

```animacao
chaveiro-consultor-aws
```

## As quatro funções

| Função | Pergunta | Preço (us-east-1, jan. 2027) |
| --- | --- | --- |
| Acesso **externo** | Quem de fora entra? | Gratuito |
| Acesso **não usado** | O que está parado? | US$ 0,20 por papel ou usuário ao mês |
| Acesso **interno** | Quem, da casa, chega a este recurso crítico? | US$ 9,00 por recurso ao mês |
| **Validar e comparar** políticas | Está correta? Dá acesso novo? | Validar é gratuito; comparar custa US$ 0,0020 por chamada |

Em uma conta com 400 papéis, o acesso não usado custa US$ 80 por mês. Papéis criados por serviços não contam.

## Acesso externo: a primeira coisa a ligar

Você define a **zona de confiança**: a conta ou, melhor, a organização inteira. Tudo que alcança alguém de fora vira um **achado**.

```bash trecho: rode na sua conta
aws accessanalyzer create-analyzer --analyzer-name externo --type ORGANIZATION
aws accessanalyzer list-findings-v2 --analyzer-arn ARN_DO_ANALISADOR
```

Ele examina buckets, papéis, chaves do KMS, funções Lambda, filas, segredos, repositórios do ECR, snapshots e outros. É **regional**: crie um por região em uso. O não usado trata do IAM, que é global, e precisa de um só.

Para entender o raciocínio, aqui está uma versão mínima. Ela lê três políticas e diz quem é de fora:

```json politicas.json
{
  "quitanda-site":  [{"Effect": "Allow", "Principal": "*", "Action": "s3:GetObject"}],
  "quitanda-notas": [{"Effect": "Allow", "Principal": {"AWS": "arn:aws:iam::555566667777:root"}, "Action": "s3:*"},
                     {"Effect": "Allow", "Principal": {"AWS": "arn:aws:iam::210987654321:role/relatorio"}, "Action": "s3:GetObject"}],
  "quitanda-dados": [{"Effect": "Allow", "Principal": "*", "Action": "s3:GetObject",
                      "Condition": {"StringEquals": {"aws:PrincipalOrgID": "o-quitanda123"}}}]
}
```

```py analisador.py
import json, re

ORGANIZACAO, CONTAS = "o-quitanda123", {"123456789012", "210987654321"}

def de_fora(frase):
    condicao = frase.get("Condition", {}).get("StringEquals", {})
    if condicao.get("aws:PrincipalOrgID") == ORGANIZACAO:
        return []
    quem = frase["Principal"]
    if quem == "*":
        return ["QUALQUER UM"]
    lista = quem["AWS"] if isinstance(quem["AWS"], list) else [quem["AWS"]]
    return [q for q in lista if re.search(r"\d{12}", q).group() not in CONTAS]

for recurso, frases in json.load(open("politicas.json")).items():
    achados = [(q, f["Action"]) for f in frases if f["Effect"] == "Allow" for q in de_fora(f)]
    print(f"{recurso:<16}", "\n                 ".join(f"ACHADO  {q} pode {a}" for q, a in achados) or "ok")
```

```bash
python3 analisador.py
```

```text saída
quitanda-site    ACHADO  QUALQUER UM pode s3:GetObject
quitanda-notas   ACHADO  arn:aws:iam::555566667777:root pode s3:*
quitanda-dados   ok
```

O `quitanda-dados` tem `"Principal": "*"`, e está certo: a [condição](/conceitos/condicoes-do-iam) fecha para a organização. Uma busca por asterisco acusaria errado. O de verdade vai bem mais longe: traduz a política para lógica e **prova** o resultado, com todas as condições.

## O que fazer com um achado

```ramos
Esse acesso é de propósito?
Não -> Corrija a política. O achado se resolve sozinho
Sim, e é permanente -> Arquive com uma regra que descreva o caso
Sim, por uns meses -> Arquive com data no nome e revise
```

A **regra de arquivamento** deve ser estreita: "conta 555566667777 no bucket `quitanda-notas`". Uma regra que arquiva "todo bucket" esconde o próximo erro.

## Validar e comparar

São as duas funções para o pipeline:

```bash trecho: rode na sua conta
# mais de cem verificações de escrita e de segurança
aws accessanalyzer validate-policy --policy-type IDENTITY_POLICY --policy-document file://nova.json

# a nova dá algo que a antiga não dava?
aws accessanalyzer check-no-new-access --policy-type IDENTITY_POLICY \
  --existing-policy-document file://antiga.json --new-policy-document file://nova.json

# em hipótese nenhuma
aws accessanalyzer check-access-not-granted --policy-type IDENTITY_POLICY \
  --policy-document file://nova.json --access actions=s3:DeleteBucket,iam:CreateUser
```

O `validate-policy` classifica em erro, aviso de segurança, aviso e sugestão. Os outros dois respondem `PASS` ou `FAIL` com o motivo, e servem de trava em um *pull request*.

## Acesso não usado

O analisador recebe um número de dias, 90 por padrão, e lista papéis nunca assumidos, chaves paradas e ações que o papel tem e não usa. Para muitos, sugere a política já apertada.

Rodar o mês inteiro em todas as contas pode custar caro para o que entrega. Uma saída comum é ligar por um mês, a cada semestre, e limpar o que aparecer.

## O que ele não faz

- **Não bloqueia.** É um relatório. Para impedir, use [RCP](/conceitos/resource-control-policies-rcps-na-aws) ou bloqueio público.
- **Não diz quem entrou.** Isso é o CloudTrail.
- **Não vê a rede.** Um banco aberto para a internet não aparece aqui.

> [!nao] Prévia antes de publicar
>
> No console do S3, ao editar uma política de bucket, o botão de prévia mostra os achados que **surgiriam**. É a maneira mais rápida de evitar um vazamento, e quase ninguém o nota.

> [!atencao] O analisador de conta engana
>
> Com zona de confiança de **conta**, todo compartilhamento entre contas da própria empresa vira achado, e a lista enche de ruído. Crie o da **organização**, a partir de uma conta de segurança delegada.
