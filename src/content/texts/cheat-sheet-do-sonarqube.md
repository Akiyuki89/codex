> [!definicao]
>
> Uma folha para deixar aberta enquanto trabalha. Cada linha leva ao artigo que explica o assunto com calma.

## Analisar

| Projeto | Comando |
| --- | --- |
| Qualquer um | `sonar-scanner` |
| JavaScript, sem instalar nada | `npx @sonar/scan` |
| Java com Maven | `mvn verify sonar:sonar` |
| Java com Gradle | `./gradlew build sonar` |
| Python | `pysonar` ou `sonar-scanner` |
| C# | `dotnet sonarscanner begin`, `dotnet build`, `dotnet sonarscanner end` |

## Propriedades

| Propriedade | Para quê |
| --- | --- |
| `sonar.projectKey` | A identidade do projeto |
| `sonar.host.url` | Endereço do servidor |
| `sonar.token` | O token; prefira a variável `SONAR_TOKEN` |
| `sonar.sources` | O que analisar |
| `sonar.tests` | Onde estão os testes |
| `sonar.exclusions` | O que deixar de fora |
| `sonar.coverage.exclusions` | O que não conta na cobertura |
| `sonar.cpd.exclusions` | O que não conta na duplicação |
| `sonar.projectVersion` | A versão, que também marca o código novo |
| `sonar.qualitygate.wait=true` | Esperar o veredito e falhar se reprovar |

Os caminhos aceitam `*` (um nome), `**` (qualquer pasta) e `?` (uma letra).

## Cobertura, por linguagem

| Linguagem | Propriedade |
| --- | --- |
| JavaScript e TypeScript | `sonar.javascript.lcov.reportPaths` |
| Java | `sonar.coverage.jacoco.xmlReportPaths` |
| Python | `sonar.python.coverage.reportPaths` |
| C# | `sonar.cs.opencover.reportsPaths`, `sonar.cs.vscoveragexml.reportsPaths` |
| PHP | `sonar.php.coverage.reportPaths` |
| Go | `sonar.go.coverage.reportPaths` |

O SonarQube **não** roda os testes. Rode antes, e entregue o relatório.

## API

```bash
api() { curl -s -u "$SONAR_TOKEN:" "$SONAR/api/$1"; }

api "qualitygates/project_status?projectKey=oficina"          # passou?
api "issues/search?components=oficina&resolved=false"         # problemas abertos
api "measures/component?component=oficina&metricKeys=coverage" # um número
api "ce/component?component=oficina"                          # a análise terminou?
```

## Nomes na API

| Na tela | Na API |
| --- | --- |
| Cobertura | `coverage`, `new_coverage` |
| Problemas | `violations`, `new_violations` |
| Dívida, em minutos | `sqale_index` |
| Nota de manutenibilidade | `software_quality_maintainability_rating` |
| Notas de confiabilidade e segurança | `software_quality_reliability_rating`, `software_quality_security_rating` |
| As três notas, no modo antigo | `reliability_rating`, `security_rating`, `sqale_rating` |
| Duplicação | `duplicated_lines_density` |
| Linhas de código | `ncloc` |
| Complexidade | `complexity`, `cognitive_complexity` |

## O portão de fábrica, no código novo

| Condição | Limite |
| --- | --- |
| Problemas novos | 0 |
| Cobertura | 80% ou mais |
| Duplicação | 3% ou menos |

Com menos de **20 linhas** novas, cobertura e duplicação não reprovam.

## Deu errado

```ramos
O sintoma
401 no scanner -> Token errado ou vencido
Cobertura em 0% -> Relatório ausente, ou com caminhos diferentes
Nenhum arquivo analisado -> sonar.sources aponta para a pasta errada
O servidor não sobe -> vm.max_map_count, memória ou disco cheio
Resultado velho na tela -> A tarefa ainda está na fila
Não entendo nada -> Rode com -X e leia de cima para baixo
```

## Cuidar do servidor

| Tarefa | Com que frequência |
| --- | --- |
| Backup do banco | Todo dia |
| Testar a volta do backup | Todo mês |
| Atualizar | Todo mês, na gratuita |
| Olhar o espaço em disco | Alerta com 20% livres |
| Rever usuários e tokens | A cada três meses |

> [!atencao] Uma página, e o resto nos artigos
>
> Decore só duas coisas: o scanner não roda testes, e o portão olha para o código novo.
