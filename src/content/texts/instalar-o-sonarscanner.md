> [!definicao]
>
> O **SonarScanner** é o programa que roda no **seu** computador ou no CI. Ele lê os arquivos, aplica as regras que baixou do servidor e envia um relatório. Existem vários, e cada um conhece um tipo de projeto.

> [!analogia] O leitor de código do carro
>
> O servidor da oficina é esperto, mas não sai do lugar. Quem vai até o carro é o **aparelhinho**, que se encaixa no painel, lê tudo e **manda** para o computador. Há um encaixe para cada marca. Forçar o encaixe errado até liga, e lê metade.

```animacao
leitor-do-carro-sonar
```

## Qual usar

```ramos
O seu projeto
Java com Maven -> O plugin do Maven: mvn sonar:sonar
Java ou Kotlin com Gradle -> O plugin org.sonarqube
C# e VB.NET -> dotnet-sonarscanner
JavaScript e TypeScript -> npx @sonar/scan
Python -> pysonar, ou o de linha de comando
PHP, Go, HTML, infraestrutura e o resto -> O de linha de comando
```

Os específicos sabem onde ficam as classes compiladas e as bibliotecas. Com o genérico, em Java ou C#, a análise fica incompleta ou nem roda.

## Sem instalar: npx

Se você já tem o Node:

```bash
export SONAR_HOST_URL=http://localhost:9000 SONAR_TOKEN=...
npx @sonar/scan -Dsonar.projectKey=oficina
```

Na primeira vez ele baixa o Java de que precisa, e guarda em `~/.sonar`.

## Sem instalar: Docker

```bash
docker run --rm --network host \
  -e SONAR_HOST_URL=http://localhost:9000 -e SONAR_TOKEN \
  -v "$PWD:/usr/src" sonarsource/sonar-scanner-cli -Dsonar.projectKey=oficina
```

É o jeito usado neste curso. Repare em dois detalhes: a pasta do projeto vai para `/usr/src`, e o contêiner precisa **alcançar** o servidor. Para ele, `localhost` só é a sua máquina por causa de `--network host`.

## Confira

```bash
sonar-scanner --version
```

```text saída
SonarScanner CLI 8.5.0.16571
Linux
```

## O que acontece quando roda

```text as etapas, do log
Communicating with SonarQube Community Build 26.12.0.136340
Load active rules (done)
1 file indexed
Analysis report uploaded in 94ms
EXECUTION SUCCESS
```

O scanner pergunta ao servidor quais regras valem, lê os arquivos, e só então envia. Por isso ele não funciona sem rede.

> [!sim] O token na linha de comando
>
> `-Dsonar.token=…` fica no histórico do terminal e na lista de processos da máquina. Use a variável `SONAR_TOKEN`.

> [!nao] Java, quem precisa?
>
> O scanner é feito em Java. As versões atuais pedem o **21**, ou baixam um sozinhas. Se aparecer um erro de versão do Java, o problema é do scanner, e não do seu projeto em Python.

> [!atencao] O encaixe certo
>
> O servidor espera, e o scanner vai até o carro. Há um encaixe para cada marca, e o genérico serve para o resto.
