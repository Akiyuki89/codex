> [!definicao]
>
> Em um **monorepo**, vários projetos vivem no **mesmo repositório**. A alternativa é um repositório para cada.

```text
loja/
├── apps/
│   ├── web/
│   └── api/
└── packages/
    ├── ui/
    └── tipos/
```

## Lado a lado

| | Monorepo | Vários repositórios |
| --- | --- | --- |
| Mudar API e tela juntas | Um commit | Dois PRs, em ordem |
| Compartilhar código | Direto | Publicando um pacote |
| CI | Precisa saber o que mudou | Simples em cada um |
| Acesso | Todos veem tudo | Separado por projeto |

Monorepo **não** é monólito: cada app pode ter o próprio deploy.

## O que faz um monorepo funcionar

- **Workspaces:** o npm, o pnpm e o Yarn ligam os pacotes internos.
- **Cache e afetados:** Turborepo e Nx testam só o que a mudança atinge.
- **Responsáveis:** um [CODEOWNERS](/conceitos/codeowners) por pasta.
- **Clone enxuto:** [sparse checkout](/conceitos/repositorios-grandes), quando ficar grande.

## Como decidir

> [!sim] Monorepo
>
> Os projetos mudam juntos e são da mesma equipe, ou de equipes que conversam.

> [!sim] Repositórios separados
>
> Ritmos, equipes ou permissões realmente diferentes, ou um projeto aberto ao público.

Na dúvida, comece junto. Separar depois é mais fácil do que descobrir que tudo muda ao mesmo tempo em seis lugares.
