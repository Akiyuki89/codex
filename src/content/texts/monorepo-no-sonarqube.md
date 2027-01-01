> [!definicao]
>
> **Monorepo** é um repositório só, com vários programas em pastas. No SonarQube, você escolhe: um projeto para **tudo** ou um projeto para **cada pasta**. Separar quase sempre ganha.

> [!analogia] A conta do condomínio
>
> Um prédio com **um hidrômetro só** recebe uma conta só. Alguém deixou a torneira aberta, todo mundo paga, e ninguém sabe quem foi. Com **um hidrômetro por apartamento**, a conta alta tem endereço. O prédio é o mesmo.

```animacao
hidrometro-do-predio-sonar
```

## As duas escolhas

| | Um projeto para tudo | Um por pasta |
| --- | --- | --- |
| Configurar | Uma vez | Uma por pasta |
| Quality gate | Um erro no site trava a API | Cada um tem o seu |
| Quem é o responsável | Ninguém | O time da pasta |
| Tempo no CI | Sempre tudo | Só o que mudou |
| Bom para | Programas que só existem juntos | O resto |

## Um por pasta

```arvore
loja
├── apps
│   ├── site (sonar-project.properties)
│   └── api (sonar-project.properties)
└── libs
    └── preco (sonar-project.properties)
```

```properties apps/site/sonar-project.properties
sonar.projectKey=loja-site
sonar.sources=src
```

```properties apps/api/sonar-project.properties
sonar.projectKey=loja-api
sonar.sources=src
```

Aponte o scanner para a pasta com `sonar.projectBaseDir`, sem sair da raiz:

```bash
for pasta in apps/site apps/api; do
  sonar-scanner -Dsonar.projectBaseDir=$pasta
done
```

```text cada pasta com o seu carimbo
loja-site  problemas: 0
loja-api   problemas: 2
```

O problema está na API, e o site não tem nada com isso.

## Analise só o que mudou

```yaml .github/workflows/qualidade.yml
name: qualidade
on:
  push:
    branches: [main]
    paths: ['apps/site/**']
jobs:
  site:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with: { fetch-depth: 0 }
      - uses: SonarSource/sonarqube-scan-action@v9
        with: { projectBaseDir: apps/site }
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: ${{ vars.SONAR_HOST_URL }}
```

Repita o arquivo para cada pasta, ou gere a lista com uma **matriz**.

> [!sim] Uma pasta que depende de outra
>
> Se `libs/preco` mudar, a análise da API não roda, porque nada mudou em `apps/api`. Inclua a biblioteca no `paths` de quem a usa.

## O que é pago

Ligar o monorepo ao GitHub ou GitLab pela tela, com um status separado por projeto em cada pull request, é da edição **Enterprise**. O que foi feito aqui funciona na gratuita: cada pasta é um projeto comum.

```ramos
Separo ou não?
São implantados sempre juntos, pelo mesmo time -> Um projeto só já serve
Times diferentes -> Separe
Linguagens diferentes -> Separe
São 60 pacotes minúsculos -> Agrupe por área, e não um por pacote
```

> [!atencao] Um hidrômetro por apartamento
>
> O prédio continua um só. A conta é que passa a ter endereço, e a torneira aberta, dono.
