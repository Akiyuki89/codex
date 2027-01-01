> [!definicao]
>
> Cada **problema** (*issue*) é uma ficha: **onde** está, **por que** incomoda, **quanto** pesa e **como** se corrige. Ele fecha sozinho quando a próxima análise não o encontra mais.

> [!analogia] A multa de trânsito
>
> Ninguém entende uma multa só pelo valor. Você lê **onde** foi, **o que** fez, e qual a regra. Aí decide: pagar, recorrer, ou mudar de caminho. Quem só paga sem ler leva outra igual na semana seguinte.

```animacao
multa-de-transito-sonar
```

## As partes da tela

| Parte | Responde |
| --- | --- |
| *Where is the issue?* | Onde, com o trecho pintado |
| *Why is this an issue?* | O que pode acontecer de ruim |
| *How can I fix it?* | Exemplo errado e exemplo certo |
| *Activity* | Quem mexeu na ficha, e quando |

Às vezes há **passos numerados** sobre o código: 1, 2, 3. É o caminho que o valor fez até dar errado. Comece por eles.

## Um conserto do começo ao fim

```js src/orcamento.js
export function desconto(cliente, total) {
  if (cliente.vip = true) {
    return total * 0.9
  }
  return total
}
```

```text 1. a ficha
src/orcamento.js:2  javascript:S1121  MAINTAINABILITY MEDIUM
    Extract the assignment of "cliente.vip" from this expression.
```

Um `=` no lugar de `===`. Não compara: **grava**. Todo cliente vira VIP. Antes de arrumar, prove que o defeito existe:

```js teste.mjs
import { desconto } from './src/orcamento.js'
console.log(desconto({ vip: false }, 100))
```

```text 2. quem não é VIP paga quanto?
90
```

```bash
sed -i 's/cliente.vip = true/cliente.vip/' src/orcamento.js
```

```text 3. depois do conserto, o valor e a nova análise
100
problemas abertos: 0
javascript:S1121: CLOSED, FIXED
```

Ninguém clicou em "resolvido". A análise não achou mais, e a ficha fechou.

## A ordem que funciona

**Cinco passos**

```fluxo
Leia o porquê, e imagine o pior caso
Escreva um teste que falhe por causa dele
Corrija do jeito que o seu código pede
Rode os testes: todos eles
Analise de novo, e veja a ficha fechar
```

Pular o segundo passo é comum em problema de estilo, e tudo bem. Em **bug**, ele é o que garante que o conserto consertou.

## Por onde começar, com trezentos na lista

```ramos
Qual primeiro?
Há algum no código que você escreveu hoje -> Esse, agora
Há falha de segurança com severidade alta -> Ela vem em seguida
Há bug em um arquivo que muda toda semana -> Depois
É estilo, em um arquivo que ninguém toca -> Deixe lá
```

> [!nao] Não copie o exemplo sem ler
>
> O exemplo da tela conserta o caso do manual. O seu pode precisar de outra coisa. Entenda o motivo, e o conserto aparece.

> [!atencao] Leia a multa
>
> Onde, por quê e como. Depois teste, conserte e deixe a próxima análise fechar a ficha.
