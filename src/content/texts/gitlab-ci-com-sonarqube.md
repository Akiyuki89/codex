> [!definicao]
>
> No **GitLab CI**, cada etapa roda em um contêiner. A análise usa a imagem oficial do **sonar-scanner**, e recebe do trabalho anterior o relatório dos testes.

> [!analogia] A corrida de bastão
>
> O primeiro corredor testa, e o segundo analisa. O segundo só corre bem se **receber o bastão**. Deixá-lo no chão da pista não serve: quem chega depois corre de mãos vazias, e o juiz anota **zero**. No GitLab, o bastão tem nome: *artifacts*.

```animacao
corrida-de-bastao-sonar
```

## O arquivo

```yaml .gitlab-ci.yml
stages: [testar, analisar]

testes:
  stage: testar
  image: node:24-alpine
  script:
    - npm ci
    - npm test
  artifacts:
    paths: [saida/lcov.info]        # o bastão

sonarqube:
  stage: analisar
  image:
    name: sonarsource/sonar-scanner-cli:12
    entrypoint: [""]
  variables:
    GIT_DEPTH: "0"                  # histórico inteiro
    SONAR_USER_HOME: "$CI_PROJECT_DIR/.sonar"
  cache:
    key: "$CI_JOB_NAME"
    paths: [.sonar/cache]
  script:
    - sonar-scanner -Dsonar.qualitygate.wait=true
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

## As linhas que mais confundem

| Linha | Por quê |
| --- | --- |
| `entrypoint: [""]` | A imagem já começa chamando o scanner, e o GitLab precisa de um terminal |
| `GIT_DEPTH: "0"` | O padrão do GitLab traz só os últimos commits |
| `artifacts` | Cada trabalho começa em um contêiner **limpo** |
| `rules` | Na edição gratuita, só a branch principal é analisada |

## As variáveis

Em **Settings**, **CI/CD**, **Variables**:

| Nome | Marque |
| --- | --- |
| `SONAR_TOKEN` | *Masked*, para não aparecer no log, e *Protected* |
| `SONAR_HOST_URL` | Nenhum |

*Protected* faz a variável existir só em branches protegidas. Se a análise roda em outra, o token chega **vazio**, e o erro é 401.

## Deixar passar no começo

```yaml
sonarqube:
  allow_failure: true
```

Com isso, o portão vermelho aparece como **aviso** amarelo, sem travar. É útil no primeiro mês. Combine a data de tirar.

```ramos
Deu errado no GitLab
"sonar-scanner: not found" -> Faltou entrypoint vazio, ou a imagem é outra
Cobertura em zero -> O relatório não está em artifacts
"Shallow clone detected" -> Falta GIT_DEPTH: "0"
401 -> Variável protegida em uma branch que não é
Não alcança o servidor -> O executor está em outra rede
```

O arquivo segue a documentação dos dois lados, e não foi executado em um GitLab de verdade.

> [!nao] Merge request na gratuita
>
> Não há análise de merge request na Community Build. O trabalho roda **depois** do merge, na principal. Veja as saídas em [analisar branches e pull requests](/conceitos/analisar-branches-e-pull-requests).

> [!atencao] Passe o bastão
>
> Quem testa entrega o relatório a quem analisa. Sem artifacts, o segundo corredor chega de mãos vazias.
