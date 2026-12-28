> [!definicao]
>
> O **portão** (quality gate) é uma lista de condições. Quando elas olham só para o **código novo**, a regra pode ser dura desde o primeiro dia, porque cobra de cada um apenas o que ele acabou de escrever.

> [!analogia] O parque e a trilha
>
> O guarda do parque não cobra de você o lixo dos visitantes de anos atrás. Ele olha **a sua mochila** na saída: trouxe três garrafas, volta com três. Em um ano a trilha está melhor, e ninguém fez mutirão.

```animacao
mochila-na-saida-sonarqube
```

## O que é “novo”

Escolhemos `PREVIOUS_VERSION`: novo é o que mudou desde a última versão analisada. O `sonar.projectVersion` diz qual é a versão, e a data de cada linha vem do Git. **Sem o Git por perto, a ferramenta não sabe o que é novo.**

## A versão com pressa

```js versoes/com-pressa/frete.js
export function frete(km, total, expresso) {
  let valor = 0
  let faixa = 'perto'
  if (km > 50) {
    faixa = 'longe'
  }
  if (expresso = true) {
    valor = km * 450
  } else {
    valor = km * 220
  }
  if (total > 500000) {
    valor = valor * 0.85
  }
  return valor
}
```

Leia de novo a linha do `if`. Com um sinal de igual, todo frete vira expresso.

## A versão com calma

```js versoes/com-calma/frete.js
const POR_KM = { comum: 220, expresso: 450 }
const COMPRA_GRANDE = 500_000

/** Frete em centavos. Compra acima de R$ 5.000 ganha 15% de desconto. */
export function frete(km, total, expresso) {
  const valor = km * (expresso ? POR_KM.expresso : POR_KM.comum)
  return total > COMPRA_GRANDE ? Math.round(valor * 0.85) : valor
}
```

```js versoes/com-calma/frete.test.js
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { frete } from '../src/frete.js'

test('o frete comum custa menos que o expresso', () => {
  assert.equal(frete(10, 100_000, false), 2200)
  assert.equal(frete(10, 100_000, true), 4500)
})
test('compra acima de cinco mil ganha 15%, sem centavo quebrado', () => {
  assert.equal(frete(7, 500_000, false), 1540)
  assert.equal(frete(7, 500_001, false), 1309)
})
```

## As três análises

```bash medir/tres-versoes.sh
#!/usr/bin/env bash
# Analisa a marcenaria três vezes, numa cópia com Git: o legado, a novidade com pressa e a mesma novidade com calma.
set -uo pipefail
cd "$(dirname "$0")/.."; . ./.env; casa=$PWD
url=http://127.0.0.1:${PORTA_SONAR:-9000}; trabalho=$(mktemp -d); trap 'rm -rf "$trabalho"' EXIT
cp -r .env .gitignore package.json eslint.config.js sonar-project.properties src testes regras sonar segredos "$trabalho"
ln -s "$casa/node_modules" "$trabalho/node_modules"; cd "$trabalho"
gravar() { git add -A && git -c user.name=treino -c user.email=treino@exemplo.com commit -qm "$1"; }
medidas() { curl -s -u "admin:$SENHA_ADMIN" "$url/api/measures/component?component=marcenaria&metricKeys=$1" | jq -r --arg ordem "$1" \
  '(.component.measures | map({(.metric): (.value // .period.value)}) | add) as $m | $ordem | split(",") | map($m[.] // "-") | @tsv'; }

git init -q
echo 'versão       portão   problemas  dívida  cobertura   novos  cobertura nova'
for passo in 1.0.0:legado 1.1.0:com-pressa 1.1.0:com-calma; do
  nome=${passo#*:}; origem=$casa/versoes/$nome
  [[ -f $origem/frete.js ]] && cp "$origem/frete.js" src/
  [[ -f $origem/frete.test.js ]] && cp "$origem/frete.test.js" testes/
  gravar "$nome"
  portao=aberto; bash sonar/analisar.sh "${passo%:*}" >"$casa/saida-$nome.log" 2>&1 || portao=FECHADO
  medidas violations,sqale_index,coverage,new_violations,new_coverage | awk -F'\t' -v n="$nome" -v p=$portao \
    '{printf "%-12s %-8s %9s %3dh%02dm %9s%% %7s %13s%%\n", n, p, $1, $2/60, $2%60, $3, $4, $5}'
  curl -s -u "admin:$SENHA_ADMIN" "$url/api/qualitygates/project_status?projectKey=marcenaria" |
    jq -r '.projectStatus.conditions[] | select(.status == "ERROR") | "   fechou por \(.metricKey): \(.actualValue), e o limite é \(.errorThreshold)"'
  sleep 2 # os commits precisam ter horas diferentes
done
```

```text
versão       portão   problemas  dívida  cobertura   novos  cobertura nova
legado       aberto           6   0h50m      32.9%       -             -%
com-pressa   FECHADO         12   1h03m      28.9%       6           0.0%
   fechou por new_coverage: 0.0, e o limite é 80
   fechou por new_violations: 6, e o limite é 0
com-calma    aberto           6   0h50m      43.7%       0         100.0%
```

Cada análise levou uns 17 segundos, quase tudo com o analisador baixando as próprias peças. Guardar a pasta dele entre uma rodada e outra economiza boa parte disso.

- **O legado abriu** com seis problemas. A dívida de 50 minutos continua lá, à vista.
- **A pressa acrescentou seis problemas** em 17 linhas, e baixou a cobertura do conjunto.
- **A calma voltou a dívida ao ponto de antes.** E a cobertura do projeto subiu de 33% para 44%, só com o teste do código novo.

## Os seis recados

| Regra | O que disse |
| --- | --- |
| `S1121` | Tire a atribuição de `expresso` de dentro da condição |
| `S1226` | Não troque o valor de um parâmetro |
| `S1854` (três vezes) | O valor guardado nunca é lido |
| Regra da casa | Dinheiro multiplicado por 0.85 sem `Math.round` |

O primeiro é o defeito de verdade. Os outros são sinais de pressa, e apontavam para o mesmo lugar.

> [!nao] Escrever teste para o número
>
> Um teste que chama a função e não confere nada também dá 100%. O portão mede **por onde passou**, e não o que foi cobrado. Quem revisa o código precisa abrir o teste.

> [!atencao] Exceção com nome
>
> Um dia o portão vai fechar com a loja parada e a correção pronta. Combine antes quem pode passar por cima, e que isso cria uma tarefa com prazo. Portão sem saída de emergência acaba **arrancado**.
