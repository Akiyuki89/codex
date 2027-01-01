> [!definicao]
>
> Uma **regra própria** cobra um combinado do seu time que ninguém mais no mundo tem, como "dinheiro é sempre em centavos". O SonarQube aceita isso de três jeitos, do mais barato ao mais trabalhoso.

> [!analogia] A placa na parede da oficina
>
> O manual do fabricante tem mil páginas. Nenhuma delas diz "**nesta** oficina, chave de carro fica no gancho azul". Essa regra é da casa. Dá para escrever um cartaz, dá para contratar alguém só para vigiar o gancho. Comece pelo **cartaz**.

```animacao
gancho-azul-sonar
```

## Qual caminho?

```ramos
O que a regra precisa olhar?
Já existe parecida -> Ligue e ajuste no perfil
Um arquivo XML, como o pom.xml -> Modelo XPath, na própria tela
JavaScript, Python ou outra, com um padrão no código -> Regra no linter, e importe o relatório
Java, com lógica complicada -> Plugin
Precisa entender a intenção -> Não é regra: é revisão de código
```

## 1. Modelo XPath, para XML

Alguns conjuntos de regras trazem **modelos**: você preenche um campo, e nasce uma regra. O de XML usa **XPath**, uma linguagem para apontar pedaços de um XML.

O combinado: nenhuma dependência pode usar versão `SNAPSHOT`, que muda sem avisar.

```xml pom.xml
<project>
  <dependencies>
    <dependency>
      <artifactId>pagamentos</artifactId>
      <version>2.1.0</version>
    </dependency>
    <dependency>
      <artifactId>estoque</artifactId>
      <version>1.4-SNAPSHOT</version>
    </dependency>
  </dependencies>
</project>
```

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/rules/create" \
  -d templateKey=xml:XPathCheck -d customKey=sem_snapshot \
  -d name="Dependência SNAPSHOT é proibida" \
  -d markdownDescription="Ela muda sem avisar. Use uma versão fechada." \
  --data-urlencode "params=expression=//dependency/version[contains(text(),'SNAPSHOT')];message=Use uma versão fechada"
```

Depois de ligá-la em um perfil de XML, a análise encontrou:

```text regra da casa em ação
pom.xml:9  xml:sem_snapshot  MAINTAINABILITY MEDIUM
    Use uma versão fechada
```

## 2. Relatório de outra ferramenta

Para as outras linguagens, escreva a regra onde for mais fácil e entregue o resultado em um **JSON** que o SonarQube entende. Um programa de dez linhas já serve:

```js src/caixa.js
export function troco(pago, conta) {
  return parseFloat(pago) - parseFloat(conta)
}
```

```js centavos.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const filePath = 'src/caixa.js'
const issues = readFileSync(filePath, 'utf8').split('\n').flatMap((linha, i) =>
  linha.includes('parseFloat')
    ? [{ ruleId: 'centavos', effortMinutes: 10, primaryLocation: {
        message: 'Guarde dinheiro em centavos, com inteiros.', filePath, textRange: { startLine: i + 1 } } }]
    : [])

const rules = [{ id: 'centavos', name: 'Dinheiro em centavos', engineId: 'oficina',
  description: 'Números quebrados perdem centavos na soma.', cleanCodeAttribute: 'CONVENTIONAL',
  impacts: [{ softwareQuality: 'RELIABILITY', severity: 'HIGH' }] }]

writeFileSync('casa.json', JSON.stringify({ rules, issues }))
```

```bash
node centavos.mjs
sonar-scanner -Dsonar.externalIssuesReportPaths=casa.json
```

```text a issue de fora, na mesma lista
src/caixa.js:2  external_oficina:centavos  RELIABILITY HIGH
    Guarde dinheiro em centavos, com inteiros.
src/caixa.js:2  javascript:S7773  RELIABILITY MEDIUM, MAINTAINABILITY LOW
    Prefer `Number.parseFloat` over `parseFloat`.
src/caixa.js:2  javascript:S7773  RELIABILITY MEDIUM, MAINTAINABILITY LOW
    Prefer `Number.parseFloat` over `parseFloat`.
```

Quem já usa ESLint faz isso sem programa nenhum: a regra vira uma regra do ESLint, e o relatório é importado. O [projeto integrador](/conceitos/marcenaria-com-sonarqube-regra-da-casa) mostra esse caminho.

## 3. Plugin em Java

Um plugin é um `.jar` com regras escritas em Java, colocado em `extensions/plugins`. Ele enxerga a árvore do código e pode decidir coisas que um texto não mostra.

| | XPath | Relatório importado | Plugin |
| --- | --- | --- | --- |
| Trabalho para criar | Minutos | Uma hora | Dias |
| Ajusta pela tela, no perfil | Sim | Não | Sim |
| Aceita marcar falso positivo | Sim | Sim | Sim |
| Quebra ao atualizar o servidor | Raro | Raro | **Acontece** |

A versão 26.12 é um exemplo: o analisador de Java mudou por dentro, e plugins de regras próprias precisam ser compilados de novo.

> [!nao] Dez regras da casa é muito
>
> Cada uma precisa de dono, de teste e de explicação. Antes de criar, pergunte quantas vezes aquele erro aconteceu no último ano. Se a resposta for "uma", converse com quem errou.

> [!atencao] O cartaz primeiro
>
> O gancho azul não está no manual. Escreva o cartaz, e só contrate um vigia se o cartaz não bastar.
