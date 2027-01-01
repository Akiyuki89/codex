> [!definicao]
>
> O SonarQube procura **padrões conhecidos** de problema. Ele não sabe o que o seu programa **deveria** fazer. Um cálculo errado, escrito com capricho, recebe nota A.

> [!analogia] O laudo da vistoria
>
> A vistoria aprovou: pneus bons, freio bom, luzes acesas. O laudo não diz que o dono pediu um carro para **sete** pessoas e comprou um de cinco. Nem que ele dirige mal, nem que o endereço no GPS está errado. O laudo está certo. As pessoas é que leram nele uma promessa que **não está escrita**.

```animacao
laudo-da-vistoria-sonar
```

## Prove com um erro de verdade

A oficina dá 10% de desconto para contas **acima** de R$ 1.000. Alguém escreveu assim:

```js src/desconto.js
const LIMITE = 1000
const TAXA = 0.1

/** Aplica 10% de desconto em contas acima de mil reais. */
export function comDesconto(total) {
  if (total < LIMITE) {
    return total * (1 - TAXA)
  }
  return total
}
```

O sinal está **ao contrário**: quem gasta pouco ganha desconto, e quem gasta muito, não. O SonarQube responde:

```text o que o servidor achou
problemas: 0
software_quality_reliability_rating = 1.0
software_quality_security_rating = 1.0
software_quality_maintainability_rating = 1.0
```

Zero problemas, e a nota máxima nas três. Um teste de três linhas pega na hora:

```js desconto.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { comDesconto } from './src/desconto.js'

test('conta de 2 mil ganha 10%', () => assert.equal(comDesconto(2000), 1800))
```

```bash
node --test desconto.test.js
```

```text saída
not ok 1 - conta de 2 mil ganha 10%
  expected: 1800
  actual: 2000
# pass 0
# fail 1
```

## Quem cuida do quê

| Pergunta | Quem responde |
| --- | --- |
| Há um padrão perigoso aqui? | SonarQube |
| A conta dá o valor certo? | Testes |
| O cliente queria isto? | Conversa com o cliente |
| Esta solução é boa para o nosso caso? | [Revisão de código](/conceitos/code-review) |
| O site aguenta mil pessoas? | Teste de carga |
| A biblioteca que eu uso tem falha conhecida? | Análise de dependências |
| O que está quebrando agora, em produção? | Monitoramento |

## Mal-entendidos comuns

| Frase | O que é verdade |
| --- | --- |
| "Passou no Sonar, pode subir" | Passou em uma das checagens |
| "Ele roda os testes" | Ele só lê o relatório que os testes deixaram |
| "80% de cobertura, está testado" | 80% foi **executado**, talvez sem conferir nada |
| "Zero vulnerabilidades, está seguro" | Zero das que ele conhece e enxerga nesta edição |
| "Ele conserta o código" | Ele aponta e explica; quem conserta é você |

> [!nao] Use a máquina no que ela é boa
>
> Ela não cansa, não esquece e não fica sem graça de apontar o mesmo erro pela décima vez. Deixe com ela o repetitivo. A revisão humana fica livre para a pergunta que ela não sabe fazer: **isto resolve o problema?**

> [!atencao] O laudo não promete
>
> Vistoria aprovada quer dizer que o freio funciona. Se o carro serve para a sua família, só você responde.
