```bash
export REGIAO=us-east-1
export CONTA=123456789012
export ECR=$CONTA.dkr.ecr.$REGIAO.amazonaws.com
```

## Criar

```bash
aws ecr create-repository \
  --repository-name minha-api \
  --region $REGIAO \
  --image-tag-mutability IMMUTABLE \
  --image-scanning-configuration scanOnPush=true
```

Com `IMMUTABLE`, ninguém troca a imagem de uma tag já publicada. O `1.4.0` será sempre o mesmo.

## Entrar e enviar

```bash
aws ecr get-login-password --region $REGIAO \
  | docker login --username AWS --password-stdin $ECR

docker build --platform linux/amd64 -t $ECR/minha-api:1.4.0 .
docker push $ECR/minha-api:1.4.0
```

> [!atencao] `no basic auth credentials`
>
> O login venceu, porque dura 12 horas, ou foi feito em outra região. Entre de novo.

> [!atencao] `exec format error` no ECS
>
> A imagem foi feita em um Mac `arm64`, e a tarefa pede `X86_64`. Use `--platform`, ou mude a tarefa para `ARM64`, que costuma custar menos.

## Limpar sozinho

```json lifecycle.json
{
  "rules": [
    {
      "rulePriority": 1,
      "description": "Sem tag, apagar em 7 dias",
      "selection": {
        "tagStatus": "untagged",
        "countType": "sinceImagePushed",
        "countUnit": "days",
        "countNumber": 7
      },
      "action": { "type": "expire" }
    }
  ]
}
```

```bash
aws ecr put-lifecycle-policy --repository-name minha-api \
  --region $REGIAO --lifecycle-policy-text file://lifecycle.json
```

## Quem pode o quê

- **CI:** enviar, em **um** repositório.
- **Tarefa do ECS:** baixar. É a *Execution Role* que faz isso.
- **Pessoas:** ler. Quem publica é o CI.

> [!sim] Sem chave fixa no CI
>
> O GitHub Actions entra na AWS com OIDC, sem senha guardada. Veja [Build no GitHub Actions](/conceitos/build-no-github-actions).
