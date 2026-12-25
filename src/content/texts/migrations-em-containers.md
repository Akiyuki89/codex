> [!nao] Migration na partida da aplicação
>
> ```dockerfile
> CMD npx prisma migrate deploy && node dist/main.js
> ```
>
> Com três réplicas, três tentam ao mesmo tempo. Se falhar, a aplicação reinicia sem parar. E ela passa a precisar de permissão para alterar tabelas, o tempo todo.

```animacao
migration-antes
```

## No Compose

```yaml compose.yaml
services:
  migrate:
    image: ghcr.io/minha-org/api:1.4.0
    command: ["npx", "prisma", "migrate", "deploy"]
    depends_on:
      db: { condition: service_healthy }

  api:
    image: ghcr.io/minha-org/api:1.4.0
    depends_on:
      migrate: { condition: service_completed_successfully }
```

A API só sobe quando a migration **terminar com sucesso**.

Em outros lugares, a ideia é a mesma: uma *task* avulsa no ECS, um *Job* no Kubernetes, um passo antes do deploy no CI.

> [!atencao] A ferramenta precisa estar na imagem
>
> O `prisma` costuma ser dependência de desenvolvimento, e o `npm ci --omit=dev` a deixa de fora. Mova para `dependencies` ou publique um estágio só para migrations.

## Sem derrubar a versão antiga

Durante o deploy, as duas versões usam o **mesmo** banco. Por isso, renomear uma coluna leva três deploys:

```fluxo
Criar a coluna nova, sem mexer na antiga
Publicar o código que grava nas duas e copiar os dados
Publicar o código que só usa a nova
Apagar a antiga
```

> [!dominio]
>
> Voltar a imagem é fácil. Voltar o banco, não. Faça migrations que a versão **anterior** aguente.
