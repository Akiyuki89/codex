> [!definicao]
>
> Testar uma política é responder, **antes** de publicar: ela está bem escrita? Permite o que deve? **Nega** o que deve? Dá mais do que a anterior? Cada pergunta tem uma ferramenta, e três delas rodam no computador ou no pipeline.

> [!analogia] A prova do bolo
>
> Antes do casamento, a confeiteira confere a **receita** (falta ovo?), faz um bolo **pequeno**, corta uma fatia e só então monta o de três andares. Errar a receita no papel custa um risco de lápis. Errar no salão, com os convidados olhando, custa a festa.

```animacao
prova-do-bolo-aws
```

## As quatro peneiras

**Da mais barata para a mais cara**

```fluxo
Escrita | JSON válido, ação que existe, ARN bem formado
Decisão | Casos que passam e casos que não passam
Comparação | A nova dá algo que a antiga não dava?
Ensaio | O programa de verdade, em uma conta de testes
```

## 1. A escrita

Três erros comuns em uma política só:

```yaml papel.yaml
Resources:
  LeitorDeNotas:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: "2012-10-17"
        Statement:
          - { Effect: Allow, Principal: { Service: lambda.amazonaws.com }, Action: "sts:AssumeRole" }
      Policies:
        - PolicyName: notas
          PolicyDocument:
            Version: "2012-10-17"
            Statement:
              - { Effect: allow, Action: "s3:GetObject", Resource: "arn:aws:s3:::quitanda-notas/*" }
              - { Effect: Allow, Action: "s3:ListObjectsV2", Resource: "arn:aws:s3:::quitanda-notas" }
              - { Effect: Allow, Action: "s3:PutObject", Resource: "quitanda-recibos/*" }
```

```bash
cfn-lint papel.yaml
```

```text saída
E3510 'allow' is not one of ['Allow', 'Deny']
W3037 'listobjectsv2' is not one of ['abortmultipartupload', …]
E3510 'quitanda-recibos/*' does not match '^(arn:(aws[A-Za-z\\-]*?|\\*):[^:]+:[^:]*(:(?:\\d{12}|\\*|aws)?:.+|)|\\*)$'
```

`allow` com minúscula, uma ação que é nome de **chamada** e não de permissão, e um recurso sem `arn:`. Cortamos na segunda linha a lista das ações válidas, que é enorme. Para política solta em JSON, o `validate-policy` do [Access Analyzer](/conceitos/iam-access-analyzer) faz mais: é gratuito e acusa também riscos, como `PassRole` com asterisco.

## 2. A decisão, em testes que ficam

Cada linha da tabela é um caso. A coluna do que **não** deve passar é a mais importante:

```json leitor.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject"], "Resource": "arn:aws:s3:::quitanda-notas*" },
    { "Effect": "Deny", "Action": "s3:*", "Resource": "*",
      "Condition": { "Bool": { "aws:SecureTransport": "false" } } }
  ]
}
```

```py teste_leitor.py
import subprocess, unittest

CASOS = [
    # ação            recurso                                https    esperado
    ("s3:GetObject",    "arn:aws:s3:::quitanda-notas/7.pdf",       "true",  "PERMITIDO"),
    ("s3:GetObject",    "arn:aws:s3:::quitanda-notas/7.pdf",       "false", "NEGADO"),
    ("s3:DeleteObject", "arn:aws:s3:::quitanda-notas/7.pdf",       "true",  "NEGADO"),
    ("s3:GetObject",    "arn:aws:s3:::quitanda-folha/davi.pdf",    "true",  "NEGADO"),
    ("s3:PutObject",    "arn:aws:s3:::quitanda-notas-fiscais/1",   "true",  "NEGADO"),
]

class Leitor(unittest.TestCase):
    def test_casos(self):
        for acao, recurso, https, esperado in CASOS:
            with self.subTest(acao=acao, recurso=recurso):
                saida = subprocess.run(["python3", "decide.py", acao, recurso, "--identidade", "leitor.json",
                    "--contexto", f"aws:SecureTransport={https}"], capture_output=True, text=True).stdout
                self.assertEqual(saida.split()[0], esperado)

unittest.main()
```

```bash
python3 teste_leitor.py
```

```text saída
F
======================================================================
FAIL: test_casos (__main__.Leitor.test_casos) (acao='s3:PutObject', recurso='arn:aws:s3:::quitanda-notas-fiscais/1')
AssertionError: 'PERMITIDO' != 'NEGADO'
Ran 1 test in 0.2s
FAILED (failures=1)
```

O teste achou um furo real. `quitanda-notas*`, **sem a barra**, casa também com o bucket `quitanda-notas-fiscais`. O certo é `quitanda-notas/*`. Lendo a política, quase ninguém vê.

O `decide.py` é a [calculadora desta trilha](/conceitos/como-a-aws-decide-permitir-ou-negar). Com uma conta da AWS, a mesma tabela pode chamar o simulador oficial:

```bash trecho: rode na sua conta
aws iam simulate-custom-policy --policy-input-list file://leitor.json \
  --action-names s3:PutObject --resource-arns arn:aws:s3:::quitanda-notas-fiscais/1
```

## O que o simulador não conta

- Não executa nada: um recurso que não existe também "passa".
- O `simulate-principal-policy` considera SCPs **sem** condições, e ignora as que têm.
- Políticas de recurso só entram se você as informar, e nem todo serviço é aceito.
- Condições com valores em tempo real, como endereço de origem, precisam ser escritas por você em `--context-entries`.

## 3. A comparação

No *pull request*, a pergunta útil é **o que mudou**. O `check-no-new-access` compara a versão da `main` com a do ramo e responde `PASS` ou `FAIL`. Cada chamada custa US$ 0,0020. Um `FAIL` não proíbe: pede que **outra pessoa** aprove.

## 4. O ensaio

Publique em uma conta de testes com a **mesma SCP** da produção. Uma conta de ensaio sem as SCPs aprova o que a produção vai recusar.

Depois, deixe o programa rodar o ciclo inteiro, incluindo o caminho de erro, e procure recusas no CloudTrail:

```sql trecho: CloudTrail Lake ou Athena
SELECT eventTime, eventSource, eventName, errorCode
FROM trilha
WHERE errorCode IN ('AccessDenied', 'Client.UnauthorizedOperation')
  AND userIdentity.sessionContext.sessionIssuer.userName = 'quitanda-leitor'
```

## Onde cada uma entra

| Momento | Roda |
| --- | --- |
| Ao salvar o arquivo | cfn-lint ou o validador do editor |
| No *pull request* | `validate-policy`, os casos, `check-no-new-access` |
| Antes da produção | A conta de ensaio |
| Depois | Alarme de `AccessDenied` nas primeiras horas |

> [!nao] Comece pelo que dói
>
> Não escreva casos para as 300 políticas. Escreva para as SCPs, para o papel do pipeline e para quem lê dado pessoal. Cada incidente futuro vira um caso a mais.

> [!atencao] Teste que só passa não testa
>
> Se todos os casos são `PERMITIDO`, uma política com `*` em tudo também passa. Para cada permissão, escreva ao menos uma vizinha que precisa ser **negada**.
