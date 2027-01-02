> [!definicao]
>
> Com **OIDC** (*OpenID Connect*), o GitHub Actions entra na AWS **sem nenhuma chave guardada**. A cada execução, o GitHub emite um token assinado que diz "sou o repositório tal, na branch tal". O [STS](/conceitos/aws-sts) confere a assinatura e troca o token por uma credencial temporária.

> [!analogia] A carta timbrada da transportadora
>
> O motorista novo chega ao galpão sem chave. Traz uma **carta de hoje**, com o timbre da transportadora, dizendo nome, caminhão e carga. O porteiro conhece o timbre, compara a carga com a lista e libera **aquela** doca por uma hora. Roubar a carta de ontem não serve para nada.

```animacao
carta-timbrada-aws
```

## O que se ganha

| | Chave fixa nos segredos | OIDC |
| --- | --- | --- |
| O que fica guardado no GitHub | Uma chave que não vence | **Nada secreto** |
| Se vazar o log | Vale até alguém notar | Vale até uma hora |
| Troca periódica | Sua tarefa | Não existe |
| Limitar por branch | Não dá | Sim |

O funcionamento do token em si está em [OIDC no GitHub Actions](/conceitos/oidc-no-github-actions). Aqui fica o lado da AWS.

## Passo 1: dizer que confia no GitHub

Uma vez por conta:

```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com --output text
```

```text saída
arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com
```

Tutoriais antigos mandam informar uma impressão digital (*thumbprint*). Para o GitHub não é mais preciso: a AWS confere pela lista de autoridades certificadoras dela.

## Passo 2: o papel e a condição

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        "token.actions.githubusercontent.com:sub": [
          "repo:quitanda/api:ref:refs/heads/main",
          "repo:quitanda@4821/api@77310:ref:refs/heads/main"
        ]
      }
    }
  }]
}
```

Toda a segurança está no **`sub`**. Ele tem duas formas hoje:

| Repositório | Formato do `sub` |
| --- | --- |
| Criado até 15 de julho de 2026 | `repo:quitanda/api:ref:refs/heads/main` |
| Criado depois, ou que aderiu | `repo:quitanda@4821/api@77310:ref:refs/heads/main` |

Os números são os identificadores do dono e do repositório. Eles existem porque nomes podem ser **reaproveitados**: alguém apaga a organização `quitanda`, outro registra o nome e herdaria a confiança. Número não se repete. Um repositório novo com a política no formato velho **não entra**, e esse é o erro da vez.

Conferindo com a [calculadora](/conceitos/como-a-aws-decide-permitir-ou-negar), que olha a condição contra três tokens:

```text saída: quem consegue assumir o papel
repo:quitanda/api:ref:refs/heads/main              PERMITIDO
repo:quitanda@4821/api@77310:ref:refs/heads/main   PERMITIDO
repo:quitanda/api:pull_request                     NEGADO
repo:outra/api:ref:refs/heads/main                 NEGADO
```

Um *pull request* tem outro `sub` e fica de fora. É o que se quer: qualquer pessoa abre um *pull request* em um repositório público.

## Passo 3: o workflow

```yaml .github/workflows/publicar.yml
on:
  push:
    branches: [main]

permissions:
  id-token: write      # sem isto, o GitHub não emite o token
  contents: read

jobs:
  publicar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/quitanda-publicar
          role-session-name: gha-${{ github.run_id }}
          aws-region: sa-east-1
      - run: aws sts get-caller-identity
```

O ARN do papel não é segredo. Pode ficar no arquivo.

## Quando não entra

| Mensagem | Causa |
| --- | --- |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | O `sub` não bate. Compare letra por letra, e o formato novo |
| `Credentials could not be loaded` | Faltou `id-token: write` |
| `No OpenIDConnect provider found in your account` | O passo 1 não foi feito **nesta** conta |
| `Incorrect token audience` | O `aud` não é `sts.amazonaws.com` |

Se o trabalho declara `environment: producao`, o `sub` muda de novo: `repo:quitanda/api:environment:producao`. A branch some dele. Com ambiente protegido por aprovação, essa é a **melhor** forma: só passa o que alguém aprovou.

## O asterisco perigoso

- `repo:quitanda/*`: qualquer repositório da organização, o de testes do estagiário incluído.
- `repo:quitanda*`: também `quitanda-falsa/qualquer-coisa`. Faltou a barra.
- Sem condição de `sub`: **qualquer repositório do GitHub no mundo**. Desde 2025 o IAM recusa criar essa política para o GitHub. Ele exige o `sub` ou, desde maio de 2026, o `job_workflow_ref`.

> [!nao] Um papel por finalidade
>
> Um papel que só lê, para os testes do *pull request*. Outro que publica, preso à branch principal. Com um papel só, o teste teria o poder da publicação.

> [!atencao] Apague a chave antiga
>
> Trocar por OIDC e deixar a chave fixa ativa "por garantia" é ficar com os dois riscos. Desative, espere uma semana, apague.
