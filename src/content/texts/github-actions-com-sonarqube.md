> [!definicao]
>
> O **GitHub Actions** roda uma sequência de passos a cada envio de código. Para o SonarQube são quatro: baixar, testar, analisar e esperar o **veredito**.

> [!analogia] A esteira da fábrica
>
> A peça passa por **moldar, conferir, medir, carimbar**. Trocar a ordem estraga tudo: medir antes de moldar mede o ar. E a esteira só vale se **parar** quando o carimbo for vermelho. Esteira que anda com carimbo vermelho é só um passeio.

```animacao
esteira-da-fabrica-sonar
```

## O arquivo

```yaml .github/workflows/qualidade.yml
name: qualidade
on:
  push:
    branches: [main]

jobs:
  sonar:
    runs-on: ubuntu-latest
    permissions: { contents: read }
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0            # o histórico inteiro: sem ele, não há "código novo"

      - uses: actions/setup-node@v7
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm test               # deixa o relatório em saida/lcov.info

      - uses: SonarSource/sonarqube-scan-action@v9
        with:
          args: >
            -Dsonar.qualitygate.wait=true
            -Dsonar.qualitygate.timeout=300
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: ${{ vars.SONAR_HOST_URL }}
```

O resto da configuração mora no [`sonar-project.properties`](/conceitos/o-arquivo-sonar-project-properties).

## Por que cada linha

| Linha | Sem ela |
| --- | --- |
| `fetch-depth: 0` | Só vem o último commit, e a data de cada linha se perde |
| `npm test` antes | A cobertura aparece zerada |
| `qualitygate.wait=true` | A execução fica verde mesmo com o portão vermelho |
| `permissions` | O fluxo recebe mais poder do que usa |

## O que o wait faz

Com essa opção, o scanner **espera** o servidor terminar e sai com erro se reprovar. É isso que pinta a execução de vermelho. Repare no código de saída:

```text o scanner com e sem a espera
sem esperar: saiu com 0
esperando: saiu com 3
QUALITY GATE STATUS: FAILED
```

## Onde ficam os segredos

Em **Settings**, **Secrets and variables**, **Actions**: o token como *secret*, e o endereço como *variable*. O endereço não é segredo, e deixá-lo visível ajuda a achar erro.

## Servidor dentro da empresa

O executor do GitHub está na internet. Se o seu SonarQube só existe na rede interna, ele não chega lá.

```ramos
O executor não alcança o servidor
Posso ter uma máquina minha -> Executor próprio (self-hosted), na rede interna
O servidor pode ser público -> HTTPS, login obrigatório e tudo em dia
Nenhum dos dois -> SonarQube Cloud
```

> [!sim] Executor próprio em repositório público
>
> Qualquer pessoa pode abrir um pull request e fazer a **sua** máquina rodar o código dela. Use executor próprio só em repositório privado.

O arquivo foi conferido com a documentação, e o scanner rodou aqui com as mesmas opções. A execução dentro do GitHub, não.

> [!atencao] A esteira para no vermelho
>
> Baixar tudo, testar, analisar e esperar o carimbo. Sem a espera, o vermelho passa direto.
