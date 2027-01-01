> [!definicao]
>
> **Complexidade ciclomática** conta os **caminhos** de uma função. Uma função sem decisão nenhuma vale **1**. Cada `if`, laço, `case`, `&&`, `||` ou `? :` soma mais um. Quanto maior, mais testes são necessários para passar por tudo.

> [!analogia] As bifurcações da estrada
>
> Uma estrada reta tem **um** caminho: uma viagem de teste basta. Cada **bifurcação** soma uma possibilidade. Com dez bifurcações, a oficina precisa de mais de dez viagens para dizer "andei em tudo". A conta não diz se a estrada é bonita ou esburacada. Diz **quantas viagens** dá o trabalho.

```animacao
bifurcacoes-da-estrada-sonar
```

## Conte junto

```js src/prazo.js
export function prazo(ordem) {               // 1: toda função começa aqui
  if (ordem.urgente && ordem.pecaEmEstoque) { // +1 do if, +1 do &&
    return 1
  }
  let dias = 2
  for (const servico of ordem.servicos) {     // +1 do laço
    dias += servico.pesado ? 3 : 1            // +1 do ? :
  }
  return dias
}
```

Somando: 1 + 2 + 1 + 1 = **5**. Confira com o servidor:

```text medida do servidor
complexity = 5
functions = 1
```

## O que o número ajuda a decidir

| Valor | Leitura comum |
| --- | --- |
| 1 a 10 | Dá para testar com calma |
| 11 a 20 | Atenção: muitos casos |
| Mais de 20 | Difícil garantir que todos foram testados |

As faixas são um costume, e não uma lei da natureza.

O número também é o **mínimo** aproximado de testes para percorrer cada decisão dos dois lados. Nesta função, cinco.

## Onde ela engana

Estas duas funções têm complexidades parecidas. Qual você prefere consertar às duas da manhã?

```js src/comparar.js
export function nomeDoDia(n) {
  switch (n) {
    case 1: return 'segunda'
    case 2: return 'terça'
    case 3: return 'quarta'
    case 4: return 'quinta'
    default: return 'outro dia'
  }
}

export function sorteio(lista) {
  for (const a of lista) {
    if (a.ativo) {
      for (const b of a.itens) {
        if (b.valor > 10) return b
      }
    }
  }
  return null
}
```

```text as duas juntas
src/comparar.js
  cognitive_complexity = 11
  complexity = 11
src/prazo.js
  cognitive_complexity = 5
  complexity = 5
```

A lista de dias é longa e **óbvia**. A outra é curta e exige segurar quatro coisas na cabeça. A ciclomática não vê a diferença. Para isso criaram a [complexidade cognitiva](/conceitos/complexidade-cognitiva).

```ramos
Função com número alto
É um switch longo e repetitivo -> Troque por uma tabela de dados
São várias tarefas na mesma função -> Divida por tarefa
São muitas condições no começo -> Saia cedo, com return
Ela é um cálculo realmente cheio de casos -> Mantenha, e teste cada caso
```

> [!nao] Dividir não faz sumir
>
> Quebrar uma função de 20 em quatro de 5 não diminui o total de caminhos. Diminui quantos você precisa ter na cabeça **de uma vez**. É esse o ganho.

> [!atencao] Quantas viagens
>
> Cada bifurcação pede mais uma viagem de teste. O número conta viagens. Se a estrada é confusa, é outra medida que diz.
