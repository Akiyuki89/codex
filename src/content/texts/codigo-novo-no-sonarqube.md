> [!definicao]
>
> **Código novo** é tudo o que foi criado ou alterado desde um ponto de partida, como a última versão. É a ideia que faz o SonarQube funcionar em projeto antigo: a cobrança vale **só para essa parte**. O resto aparece na tela, mas não reprova ninguém.

> [!analogia] A reforma do galpão
>
> A oficina tem vinte anos de sucata no fundo. Mandar limpar **tudo** antes do próximo carro fecha a oficina por um mês, então ninguém limpa. A regra que pegou foi outra: **serviço de hoje termina com a bancada limpa**, e quem precisar de uma peça do fundo arruma aquela prateleira. Dois anos depois, o fundo está quase vazio. Ninguém fez mutirão.

```animacao
bancada-limpa-sonar
```

## Os dois jeitos de cobrar

| | Cobrar tudo | Cobrar o novo |
| --- | --- | --- |
| Primeiro dia | 2.400 problemas, reprovado | 0 problemas novos, aprovado |
| O que o time sente | Nunca vai passar; melhor desligar | Só depende do que eu fizer hoje |
| Quem conserta o antigo | Ninguém, ou um mutirão | Quem passa por ele |
| Daqui a dois anos | Igual, ou desligado | A maior parte já foi reescrita |

## Veja acontecer

O projeto começa com um arquivo antigo, cheio de avisos. Fazemos a primeira análise, e ela vira o ponto de partida:

```js src/antigo.js
export function calcula(a, b) {
  var t = 0
  if (a == b) {
    t = a
  } else {
    t = b
  }
  return t
}
```

Depois entra um arquivo novo, com **um** descuido:

```js src/novo.js
export function podeEntregar(ordem) {
  return ordem.paga === ordem.paga
}
```

```text a mesma análise, nos dois recortes
violations = 3
new_violations = 2
new_lines = 4
quality gate: ERROR
  new_violations = 2, limite 0
```

O descuido é um só, e duas regras o apontaram, cada uma do seu jeito. `violations` conta tudo. `new_violations` conta só o que entrou depois do ponto de partida. O carimbo olha para a segunda linha.

## E se eu mexer em uma linha antiga?

Ela vira **nova**. Mudou a linha, a regra de hoje vale para ela. O restante do arquivo continua como antigo.

É assim que o projeto melhora sem mutirão: o código que importa é o que muda, e o que muda passa pela régua.

## De onde ele sabe o que é novo

O scanner lê o histórico do **Git** e descobre a data de cada linha. Por isso o CI precisa baixar o histórico inteiro. Com um clone raso, de um commit só, as contas saem erradas.

O ponto de partida é configurável: a versão anterior, um número de dias ou uma branch. Veja [como definir o que é código novo](/conceitos/definir-o-que-e-codigo-novo).

```ramos
O que cobrar?
Projeto antigo, com muitos avisos -> Só o código novo
Projeto que começou hoje -> Tanto faz: tudo é novo
Há uma falha grave de segurança no antigo -> Conserte fora desta regra, já
```

> [!nao] Código novo não é desculpa
>
> "É antigo, não conta" vale para um nome de variável ruim. Não vale para uma senha exposta. O recorte serve para não travar o time, e a lista completa continua lá para ser olhada.

> [!atencao] A bancada de hoje
>
> Ninguém limpa vinte anos de sucata em uma tarde. Mas todo mundo consegue terminar o dia com a própria bancada limpa.
