> [!definicao]
>
> As **notas** (em inglês, *ratings*) resumem um projeto em letras, de **A**, a melhor, até **E**. Existem três, e a conta não é a mesma: confiabilidade e segurança olham o **pior** problema; manutenibilidade olha a **proporção** de dívida.

> [!analogia] A vistoria e a faxina
>
> Na vistoria, um **freio quebrado** reprova o carro, mesmo com pintura nova e pneu zero. Ali vale o **pior item**. Já a limpeza da oficina é avaliada pelo **conjunto**: uma bancada suja em vinte não faz da oficina um chiqueiro. Usar a régua da faxina no freio mata alguém. Usar a do freio na faxina reprova todo mundo.

```animacao
freio-e-faxina-sonar
```

## As duas réguas

**Confiabilidade e segurança: o pior manda.**

| Nota | O pior problema encontrado é |
| --- | --- |
| A | Nenhum, ou só informativo |
| B | De gravidade baixa |
| C | De gravidade média |
| D | De gravidade alta |
| E | Bloqueador |

**Manutenibilidade: a proporção manda.** O servidor compara o tempo para pagar a dívida com o tempo que levaria para escrever tudo de novo:

| Nota | Dívida, em relação ao custo de escrever |
| --- | --- |
| A | Até 5% |
| B | De 5% a 10% |
| C | De 10% a 20% |
| D | De 20% a 50% |
| E | Mais de 50% |

## Veja as duas réguas discordarem

Um arquivo curto, com um erro sério no meio:

```js src/caixa.js
export function troco(pago, conta) {
  if (pago === pago) {
    return pago - conta
  }
  return 0
}

export function total(itens) {
  return itens.reduce((soma, item) => soma + item.preco, 0)
}
```

```text notas do projeto
src/caixa.js:2  javascript:S6679  RELIABILITY MEDIUM
    Use 'Number.isNaN()' to check for 'NaN' value
software_quality_reliability_rating = 3.0
software_quality_security_rating = 1.0
software_quality_maintainability_rating = 1.0
```

A API responde em números: `1.0` é A, `2.0` é B, e assim até `5.0`, que é E. Um único problema, de gravidade média, derrubou a confiabilidade para C. A manutenibilidade nem percebeu.

## Nota de tudo e nota do novo

Cada nota existe em duas versões:

| | Do projeto inteiro | Só do código novo |
| --- | --- | --- |
| Nome na API | `software_quality_reliability_rating` | `new_software_quality_reliability_rating` |
| Para que serve | Ver a situação | Decidir se a entrega passa |
| Muda depressa? | Não | A cada análise |

O [quality gate](/conceitos/quality-gate) usa a segunda.

Os nomes que começam com `software_quality_` são os do modo MQR, que vem ligado em um servidor novo. Os nomes antigos, `reliability_rating`, `security_rating` e `sqale_rating`, continuam respondendo, e contam **só** os problemas do vocabulário antigo. Na mesma análise, o antigo pode dizer A e o novo dizer C. Escolha um conjunto e fique com ele.

```ramos
A nota caiu. Por quê?
Confiabilidade ou segurança -> Procure UM problema, o mais grave
Manutenibilidade -> Procure a soma: muitos pequenos, ou uma função enorme
Caiu sem ninguém mexer no código -> As regras mudaram: veja se atualizaram o servidor
```

> [!nao] E não é xingamento
>
> Um projeto antigo começar com E em confiabilidade é comum: basta um problema bloqueador em cem mil linhas. Corrija esse, e a letra pode pular direto para B.

> [!atencao] Freio e faxina
>
> Para o que machuca, vale o pior item. Para a arrumação, vale o conjunto. Antes de discutir a letra, veja qual das réguas a deu.
