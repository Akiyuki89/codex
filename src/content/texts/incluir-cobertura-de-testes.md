> [!definicao]
>
> **Cobertura** é a parte do código que os testes chegaram a executar. O SonarQube **não executa** teste nenhum. Ele abre o arquivo que a sua ferramenta de testes gerou e pinta as linhas.

> [!analogia] O boletim
>
> A escola não aplica a prova de novo para imprimir o boletim. Ela **copia as notas** que os professores entregaram. Professor que não entregou a lista deixa a coluna vazia, e no boletim isso parece zero.

```animacao
boletim-da-escola-sonar
```

## Veja a diferença

```ts src/frete.ts
export function frete(cidade: string, peso: number): number {
  if (peso > 30) {
    return 80
  }
  return cidade === 'Santos' ? 10 : 25
}
```

```ts testes/frete.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frete } from '../src/frete.ts'

test('Santos paga dez', () => assert.equal(frete('Santos', 2), 10))
```

Sem contar onde está o relatório:

```text sem o relatório
coverage = 0.0
lines_to_cover = 3
uncovered_lines = 3
```

Agora os testes rodam antes, e deixam um arquivo `lcov.info`:

```bash
node --test --experimental-test-coverage \
  --test-coverage-exclude='testes/**' \
  --test-reporter=lcov --test-reporter-destination=lcov.info
npx @sonar/scan -Dsonar.javascript.lcov.reportPaths=lcov.info
```

```text com o relatório
coverage = 60.0
lines_to_cover = 6
uncovered_lines = 2
```

O mesmo código, o mesmo teste. Mudou só a entrega da lista.

## Por dentro do relatório

```text lcov.info
TN:
SF:src/frete.ts
FN:1,frete
FNDA:1,frete
FNF:1
FNH:1
BRDA:1,0,0,1
BRDA:1,1,0,1
BRDA:2,2,0,0
BRDA:5,3,0,0
BRF:4
BRH:2
DA:1,1
DA:2,1
DA:3,0
DA:4,0
DA:5,1
DA:6,1
LH:4
LF:6
end_of_record
```

`SF` é o arquivo. `DA:3,0` diz "linha 3, executada zero vezes". É isso que o SonarQube pinta de vermelho.

## A propriedade de cada linguagem

| Linguagem | Ferramenta | Propriedade |
| --- | --- | --- |
| JavaScript e TypeScript | Jest, Vitest, c8 | `sonar.javascript.lcov.reportPaths` |
| Java e Kotlin | JaCoCo, em XML | `sonar.coverage.jacoco.xmlReportPaths` |
| Python | coverage.py, em XML | `sonar.python.coverage.reportPaths` |
| PHP | PHPUnit, em Clover | `sonar.php.coverage.reportPaths` |
| Go | `go test -coverprofile` | `sonar.go.coverage.reportPaths` |
| C# | OpenCover | `sonar.cs.opencover.reportsPaths` |
| Qualquer outra | Formato genérico | `sonar.coverageReportPaths` |

Repare no C#: é `reports`**`Paths`** com um *s* a mais. Propriedade escrita errada não dá erro. Ela é ignorada em silêncio.

## O que não precisa de cobertura

```properties sonar-project.properties (trecho)
sonar.coverage.exclusions=**/*.config.ts,src/main.ts
```

O arquivo continua sendo analisado. Só sai da conta da cobertura. Use para configuração e para a porta de entrada do programa, e não para esconder o que dá trabalho testar.

> [!nao] Cobertura não é qualidade
>
> Um teste que executa tudo e não confere nada dá 100%. O número diz onde **não há** teste. Ele não diz que os que existem são bons.

> [!atencao] Entregue as notas
>
> Testes primeiro, relatório no lugar certo, propriedade bem escrita. O resto é copiar para o boletim.
