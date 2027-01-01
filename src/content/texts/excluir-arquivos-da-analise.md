> [!definicao]
>
> **Excluir** é dizer ao scanner que um arquivo não deve entrar em uma conta. O detalhe que confunde: existem **quatro contas**, e cada uma tem a sua propriedade.

> [!analogia] A faxina da casa
>
> A faxineira não limpa o **apartamento do vizinho**: isso fica fora de tudo. No seu, ela pode limpar o escritório **sem mexer nos papéis**. "Não entre" e "entre, mas não toque nisto" são pedidos diferentes. Mandar não entrar no quarto **bagunçado** também é possível, mas não arruma o quarto.

```animacao
faxina-da-casa-sonar
```

## As quatro contas

| Propriedade | O arquivo ainda é analisado? | Sai de |
| --- | --- | --- |
| `sonar.exclusions` | **Não**: some do projeto | Tudo |
| `sonar.coverage.exclusions` | Sim | Cobertura |
| `sonar.cpd.exclusions` | Sim | Duplicação |
| `sonar.issue.ignore.multicriteria` | Sim | Uma regra, em certos arquivos |

## Antes e depois

Um cliente de API **gerado** por ferramenta, ao lado do código do time:

```js src/gerado/cliente.js
export function pecas(a) {
  var x = a
  if (x == x) { return x }
}
```

```js src/caixa.js
export function troco(pago, total) {
  return pago - total
}
```

```text sem excluir nada
files = 2
violations = 2
```

```bash
npx @sonar/scan -Dsonar.exclusions='src/gerado/**'
```

```text com a exclusão
files = 1
violations = 0
```

## Como se escreve o caminho

| Sinal | Significa | Exemplo |
| --- | --- | --- |
| `*` | Qualquer nome, dentro da pasta | `src/*.js` |
| `**` | Qualquer quantidade de pastas | `**/gerado/**` |
| `?` | Uma letra | `src/v?.js` |

O caminho parte da **raiz do projeto**, e não da pasta `src`. `gerado/**` não acha `src/gerado`. `**/gerado/**` acha.

## Desligar uma regra só em alguns arquivos

```properties sonar-project.properties (trecho)
sonar.issue.ignore.multicriteria=m1
sonar.issue.ignore.multicriteria.m1.ruleKey=javascript:S1192
sonar.issue.ignore.multicriteria.m1.resourceKey=**/*.seed.js
```

Aqui a regra de texto repetido não vale para os arquivos de dados de exemplo. No resto do projeto ela continua.

```ramos
Devo excluir?
Foi gerado por uma ferramenta -> Sim, sonar.exclusions
É de terceiros, copiado para dentro -> Sim. E pense em usar um pacote
É configuração, sem lógica -> Só da cobertura
É uma migração de banco -> Da duplicação e da cobertura
É código do time, e está feio -> Não. É para isso que a ferramenta existe
```

> [!sim] Exclusão esconde falha
>
> Um arquivo excluído não gera alerta **nunca mais**, nem de segurança. Prefira deixar as exclusões no arquivo do repositório, onde a mudança passa por revisão.

> [!atencao] Não entre ou não toque
>
> Diga exatamente qual das quatro você quer. E não use a porta fechada no lugar da faxina.
