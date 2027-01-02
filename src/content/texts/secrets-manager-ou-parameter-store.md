> [!definicao]
>
> Os dois guardam valores cifrados. O **[Secrets Manager](/conceitos/aws-secrets-manager)** foi feito para **segredos que mudam**: troca sozinho, replica entre regiões, gera senhas. O **[Parameter Store](/conceitos/parameter-store-na-aws)** foi feito para **configuração**, e aceita segredos como um extra.

> [!analogia] Caderneta ou talão
>
> A receita da calda fica na **caderneta** da cozinha: muda pouco, custa um caderno. O **talão de cheques** fica no banco: numerado, trocado de tempos em tempos, com taxa. Dá para anotar a senha do cheque na caderneta. Mas o dia em que for preciso trocar, ninguém vai lembrar onde ela foi copiada.

```animacao
caderneta-ou-talao-aws
```

## Lado a lado

| | Parameter Store padrão | Secrets Manager |
| --- | --- | --- |
| Preço por valor | Nada | US$ 0,40 ao mês |
| Preço por leitura | Nada | US$ 0,05 por 10.000 |
| Tamanho | 4 KB | 64 KB |
| Troca automática | Não | **Sim** |
| Copiar para outra região | Não | Sim |
| Ler de outra conta | Só no avançado | Sim |
| Gerar senha | Não | Sim |
| Espera antes de apagar | **Não**: some na hora | 7 a 30 dias |
| Leituras por segundo | 40, ampliável | 10.000 |
| Pastas | Sim | Só no nome |

## A árvore de decisão

```ramos
O que é o valor?
Não é segredo -> Parameter Store, tipo String
Segredo que a AWS consegue evitar -> Nenhum: use papel, IAM no RDS, OIDC
Senha de banco, chave de parceiro com troca -> Secrets Manager
Segredo que ninguém troca, e o custo pesa -> Parameter Store, SecureString
Precisa existir em duas regiões ou contas -> Secrets Manager
```

A segunda linha merece mais atenção do que recebe. Antes de escolher o cofre, veja se o segredo **precisa existir**.

## A conta

```py conta.py
def secrets(valores, leituras): return valores * 0.40 + leituras / 10_000 * 0.05
def parametros(leituras, rapido): return leituras / 10_000 * 0.05 if rapido else 0.0

print(f"{'':<34}{'Secrets':>10}{'Parameter':>11}")
for nome, n, leit, rapido in (("10 valores, com cache", 10, 100_000, False),
                              ("300 valores, com cache", 300, 2_000_000, False),
                              ("300 valores, sem cache nenhum", 300, 200_000_000, True)):
    print(f"{nome:<34}{secrets(n, leit):>10.2f}{parametros(leit, rapido):>11.2f}")
```

```bash
python3 conta.py
```

```text saída em dólares por mês
                                     Secrets  Parameter
10 valores, com cache                   4.50       0.00
300 valores, com cache                130.00       0.00
300 valores, sem cache nenhum        1120.00    1000.00
```

Preços de São Paulo em janeiro de 2027. Com dez segredos, a diferença são quatro dólares: não é ela que decide. Com trezentos, **olhe quantos são segredos de verdade**. Costuma ser um terço.

A última linha mostra outra coisa: o cache economiza mais do que a troca de serviço.

## Uma porta só para os dois

O Parameter Store sabe buscar no Secrets Manager, por um caminho reservado:

```bash
aws ssm get-parameters --with-decryption --names /quitanda/limite /aws/reference/secretsmanager/quitanda/banco \
  --query 'Parameters[].Value' --output text | tr '\t' '\n'
```

```text saída
{"usuario":"loja","senha":"caju-58"}
80
```

O programa aprende uma API só. A permissão é das duas: `ssm:GetParameters` e `secretsmanager:GetSecretValue`.

## Um arranjo que funciona

```arvore
quitanda-producao
├── parameter-store  # limites, endereços, nomes de fila, e o NOME do segredo
└── secrets-manager  # senha do banco, chave do pagamento, token do parceiro
```

O parâmetro `/quitanda/producao/banco/segredo` guarda `quitanda/producao/banco`, o **nome**. O código não sabe o valor nem o endereço: só por onde começar.

## Mudar de um para o outro

**Sem parar nada**

```fluxo
Criar | O segredo no lugar novo, com o mesmo valor
Ensinar | O programa lê do novo; se faltar, do velho
Medir | O CloudTrail mostra quem ainda lê o velho
Trocar | A senha muda, só no novo
Apagar | O velho, uma semana depois
```

O quarto passo é o que prova a mudança. Se alguém esquecido ainda lê do velho, vai falhar com data e hora.

## E o Vault?

O [HashiCorp Vault](/conceitos/vault) faz mais: cria **usuários de banco descartáveis**, um por programa, com minutos de vida, e serve a várias nuvens. Em troca, você opera um serviço crítico. Só na AWS e sem equipe para isso, os dois daqui atendem.

> [!nao] A cota é por região e dividida
>
> As 40 leituras por segundo do Parameter Store são de **toda** a conta. Um programa mal escrito de outra equipe derruba o seu. É outro motivo para [separar contas](/conceitos/varias-contas-por-que-separar-na-aws).

> [!atencao] O preço do esquecimento
>
> O pior resultado não é escolher o serviço "errado". É metade dos segredos em um, metade no outro, e três no código, sem ninguém saber quais. Escolha uma regra de uma frase e escreva no repositório.
