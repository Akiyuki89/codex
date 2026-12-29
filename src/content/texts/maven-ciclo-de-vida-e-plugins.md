> [!definicao]
>
> O **ciclo de vida** do Maven é uma fila fixa de **fases**: compilar, testar, empacotar e assim por diante. Um **plugin** é o programinha que faz o trabalho de cada fase.

> [!analogia] O escorregador do parquinho
>
> Para escorregar, você sobe a escada. Não dá para pisar no **quinto degrau** sem passar pelos quatro primeiros. E em cada degrau tem um **ajudante**: um confere o sapato, outro a altura, outro segura a mão. Pedir `mvn package` é dizer “quero chegar no degrau package”. O Maven sobe **todos** os anteriores, e em cada um o ajudante faz a parte dele.

```animacao
escorregador-java
```

## Os degraus

| Fase | O que acontece |
| --- | --- |
| `validate` | O pom faz sentido? |
| `compile` | `.java` vira `.class` |
| `test` | Roda os testes de unidade |
| `package` | Junta tudo em um `.jar` |
| `verify` | Testes mais lentos e conferências finais |
| `install` | Copia o jar para o `.m2` do seu computador |
| `deploy` | Envia para o depósito da empresa |

Existem outras no meio. Essas são as que você vai digitar.

## Ver a subida

Em um projeto pequeno, com uma classe só, a saída resumida de `mvn package` é:

```text saída
[INFO] --- resources:3.5.0:resources (default-resources) @ cantina ---
[INFO] --- compiler:3.16.0:compile (default-compile) @ cantina ---
[INFO] --- resources:3.5.0:testResources (default-testResources) @ cantina ---
[INFO] --- compiler:3.16.0:testCompile (default-testCompile) @ cantina ---
[INFO] --- surefire:3.6.1:test (default-test) @ cantina ---
[INFO] --- jar:3.5.1:jar (default-jar) @ cantina ---
[INFO] Building jar: .../target/cantina-1.0.0.jar
[INFO] BUILD SUCCESS
```

Leia uma linha: `compiler:3.x:compile` quer dizer “o plugin **compiler**, nessa versão, fazendo a tarefa **compile**”. Você pediu uma coisa e seis tarefas rodaram.

Agora rode de novo, sem mudar nada:

```text saída
[INFO] Building cantina 1.0.0
[INFO] --- compiler:3.16.0:compile (default-compile) @ cantina ---
[INFO] Nothing to compile - all classes are up to date.
[INFO] BUILD SUCCESS
```

O plugin percebeu que nada mudou e pulou a compilação. Quando quiser recomeçar do zero, `mvn clean` apaga a pasta `target`. Muita gente junta os dois: `mvn clean verify`.

## Qual comando usar

- **`mvn verify`**: no dia a dia. Sobe até as conferências, sem espalhar nada
- **`mvn test`**: quando você só quer os testes
- **`mvn install`**: só se **outro projeto no seu computador** usa este
- **`mvn -q ...`**: *quiet*, quieto. Só mostra problema

`install` por hábito dá trabalho a mais, e deixa cópias velhas no `.m2` que confundem depois.

## Configurar um plugin

Os plugins já vêm ligados às fases. Você só mexe quando quer algo diferente. Este trecho vai dentro de `<project>`:

```xml
<build>
  <plugins>
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-compiler-plugin</artifactId>
      <version>3.16.0</version>
      <configuration>
        <compilerArgs>
          <arg>-Xlint:all</arg>
        </compilerArgs>
      </configuration>
    </plugin>
  </plugins>
</build>
```

`-Xlint:all` pede ao compilador que mostre **todos os avisos**. Repare que o plugin tem coordenadas, como uma biblioteca. Escreva a versão dele também: sem ela, cada Maven usa a que quiser.

## O Maven que vem junto

E se o seu colega tem um Maven antigo? O **wrapper** resolve. Com um comando, o projeto ganha dois scripts que baixam a versão certa:

```bash
mvn wrapper:wrapper
```

```text saída
.mvn
mvnw
mvnw.cmd
distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.10.3/apache-maven-3.10.3-bin.zip
```

A partir daí, todos usam `./mvnw verify` (no Windows, `mvnw.cmd verify`). Nem precisam instalar o Maven. Esses arquivos **vão para o Git**.

- [ ] Uso `verify` no dia a dia
- [ ] As versões dos plugins estão escritas
- [ ] O projeto tem o wrapper

> [!nao] Pular os testes
>
> `-DskipTests` existe para emergência. Se ele virou costume, o problema está nos testes, lentos ou instáveis. Conserte-os.

> [!atencao] Fase e tarefa são coisas diferentes
>
> `mvn package` pede uma **fase** e sobe a escada. `mvn compiler:compile` pede uma **tarefa** e roda só aquilo, sem os degraus de trás. Os dois-pontos mostram qual é qual.
