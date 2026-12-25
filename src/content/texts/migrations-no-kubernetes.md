> [!analogia] Trocar a ponte com o trânsito passando
>
> Constrói a nova **ao lado** (expandir), desvia os carros (migrar) e só então derruba a velha (contrair). Nunca tudo no mesmo dia.

```animacao
expandir-e-contrair
```

## Onde rodar

| Onde | Problema |
| --- | --- |
| No início da aplicação | Todas as réplicas rodam ao mesmo tempo |
| Em um init container | Igual: uma vez por pod |
| **Em um Job, antes do deploy** | Uma vez, com log e resultado claros |

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: migration-1-5-0
  namespace: loja
spec:
  backoffLimit: 0                # falhou, uma pessoa olha
  activeDeadlineSeconds: 600
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migration
          image: ghcr.io/loja/api:1.5.0
          command: ["npx", "prisma", "migrate", "deploy"]
```

No Argo CD, use a anotação `argocd.argoproj.io/hook: PreSync`. No Helm, um [hook](/conceitos/dependencias-e-hooks-do-helm).

## Renomear `nome` para `nome_completo`

```fluxo
Deploy 1: cria a coluna nova, e o código grava nas duas
Copia os dados antigos, em lotes
Deploy 2: o código lê e grava só na nova
Deploy 3: apaga a coluna antiga
```

> [!nao] `RENAME COLUMN` direto
>
> No meio do rolling update, a versão antiga procura uma coluna que não existe mais. Erro para todos, por alguns minutos.

> [!atencao] Índice em tabela grande
>
> Em PostgreSQL, `CREATE INDEX` trava as gravações. Use `CREATE INDEX CONCURRENTLY`.
