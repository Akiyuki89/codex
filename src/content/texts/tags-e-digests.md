```text
ghcr.io/minha-org/api:1.4.0@sha256:9f2c…
└─ registry ┘└── nome ──┘└ tag ┘└─ digest ┘
```

Sem registry, vale o Docker Hub. Sem tag, vale `latest`.

```animacao
tag-e-digest
```

- **Tag:** um apelido. Quem publica pode apontar para outra imagem quando quiser.
- **Digest:** o hash do manifesto. Mudou um byte, mudou o digest.

> [!analogia]
>
> A tag é "o prefeito". O digest é o CPF dele. O cargo troca de pessoa; o CPF, não.

## `latest` não é "a mais nova"

É só o nome que o Docker usa quando você não escreve tag. Se ninguém publicar com ela, ela fica parada no tempo.

> [!nao] `latest` em produção
>
> O servidor A baixou ontem, e o B baixou hoje. Os dois dizem `latest`, e rodam versões diferentes. E, na hora de voltar atrás, voltar para qual?

## Quanto fixar

| Você escreve | Recebe |
| --- | --- |
| `node` | Qualquer coisa |
| `node:24` | A última da linha 24 |
| `node:24.11-bookworm-slim` | Correções dentro da 24.11 |
| `node:24-bookworm-slim@sha256:…` | Exatamente aquela imagem, para sempre |

## Descobrir o digest

```bash
docker image inspect -f '{{index .RepoDigests 0}}' nginx:alpine
docker buildx imagetools inspect nginx:alpine   # sem baixar
```

> [!atencao] Digest parado envelhece
>
> A imagem fixa também não recebe correções de segurança. Use o digest junto com o [Dependabot](/conceitos/dependabot) ou o Renovate, que abrem um pull request quando sai uma nova.

## O que há por trás do nome

```ramos
node:24-bookworm-slim (índice)
Manifesto linux/amd64
Manifesto linux/arm64
Manifesto linux/ppc64le
```

O nome costuma apontar para um **índice**, com um manifesto por plataforma. O Docker escolhe o da sua máquina. Cada manifesto lista a configuração e as camadas, e todos são achados pelo digest.
