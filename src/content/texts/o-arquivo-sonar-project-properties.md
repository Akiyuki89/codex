> [!definicao]
>
> O `sonar-project.properties` diz ao scanner **o que** analisar e **onde** guardar. É um texto com uma configuração por linha. Junto do código, ele faz a análise sair igual no seu computador e no CI.

> [!analogia] A etiqueta da mala
>
> A etiqueta diz **de quem é** e **para onde vai**. Presa na mala, qualquer funcionário de qualquer aeroporto sabe o que fazer. Explicar de boca em cada balcão funciona, até o dia em que alguém entende "Manaus" onde era "Maceió". E ninguém escreve na etiqueta a **senha do cadeado**.

```animacao
etiqueta-da-mala-sonar
```

## O mínimo

```properties sonar-project.properties
sonar.projectKey=oficina
sonar.sources=src
```

Com ele na raiz, o comando fica curto:

```bash
sonar-scanner
```

## Um completo, comentado

```properties completo.properties
# quem é
sonar.projectKey=vendas-oficina-api
sonar.projectName=Oficina: API
sonar.projectVersion=1.4.0

# o que é código e o que é teste
sonar.sources=src
sonar.tests=testes
sonar.exclusions=src/gerado/**,**/*.min.js

# relatório que os testes deixaram
sonar.javascript.lcov.reportPaths=saida/lcov.info

# esperar o veredito e falhar se reprovar
sonar.qualitygate.wait=true
```

## Código e teste são coisas diferentes

| | `sonar.sources` | `sonar.tests` |
| --- | --- | --- |
| Conta linhas e dívida | Sim | Não |
| Conta na cobertura | Sim | Não |
| Regras | Todas do perfil | Só as de teste |

Se os testes ficam **junto** do código, aponte os dois para a mesma pasta e separe pelo nome:

```properties sonar-project.properties
sonar.projectKey=so-etiqueta
sonar.sources=src
sonar.exclusions=src/**/*.test.js
sonar.tests=src
sonar.test.inclusions=src/**/*.test.js
```

```text como o servidor classificou cada arquivo
src/soma.js: código
src/soma.test.js: teste
```

Sem a linha `sonar.exclusions`, o mesmo arquivo estaria nos dois lados, e o scanner para com erro.

## Quem ganha

```ramos
A mesma propriedade em três lugares
Linha de comando, com -D -> Ganha de todos
sonar-project.properties -> Ganha da tela
Ajuste na tela do projeto ou do servidor -> Vale se ninguém mais disser nada
```

## Quem não usa este arquivo

| Scanner | Onde configurar |
| --- | --- |
| Maven | No `pom.xml`, em `properties` |
| Gradle | No bloco `sonar { properties { … } }` |
| .NET | Nos parâmetros do `begin`. Se o arquivo existir, ele **reclama** |

> [!nao] Caminhos são relativos à raiz
>
> `sonar.sources=src` é a pasta ao lado do arquivo. Use sempre `/`, mesmo no Windows, e não comece com `./` nem com o caminho inteiro da sua máquina.

> [!atencao] Presa na mala
>
> De quem é e para onde vai, no Git, junto do código. A senha do cadeado viaja em outro lugar.
