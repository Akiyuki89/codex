> [!definicao]
>
> Um repositório bem cuidado responde às perguntas **antes** que alguém precise fazê-las.

## Onde fica cada coisa

```text
loja/
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── docs/
│   └── decisoes/
│       └── 001-usar-postgresql.md
└── .github/
    ├── CODEOWNERS
    ├── pull_request_template.md
    ├── ISSUE_TEMPLATE/
    │   └── bug.yml
    └── workflows/
```

## Um README que funciona

````text
# Loja

Loja virtual com carrinho e pagamento por Pix.

## Rodar

Precisa do Node 24 e do Docker.

```
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

Abra http://localhost:3000. Usuário de teste: ana@exemplo.com

## Mais

- [Como contribuir](CONTRIBUTING.md)
- [Decisões do projeto](docs/decisoes)
````

O teste é simples: alguém novo na equipe, só com o README, consegue rodar o projeto?

## Formulário de bug

```yaml .github/ISSUE_TEMPLATE/bug.yml
name: Bug
description: Algo não funciona como deveria
labels: [bug]
body:
  - type: textarea
    id: passos
    attributes:
      label: Como repetir
      placeholder: "1. Abra o carrinho..."
    validations:
      required: true
  - type: input
    id: versao
    attributes:
      label: Versão
```

## Registre as decisões

Um **ADR** é uma página curta: o contexto, a decisão e o que se perde com ela. Seis meses depois, ninguém precisa adivinhar por que o banco é aquele.

> [!nao] Documentar em um lugar que ninguém abre
>
> Junto do código, a documentação passa pela mesma revisão e muda no mesmo PR. Em um arquivo perdido, ela só envelhece.
