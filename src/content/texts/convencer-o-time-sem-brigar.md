> [!definicao]
>
> Ligar a ferramenta leva uma tarde. Fazer as pessoas **quererem** usá-la leva semanas, e depende menos de técnica do que de **ordem**: primeiro ajudar, depois avisar, e só então bloquear.

> [!analogia] O cinto de segurança
>
> No começo, o cinto era "frescura" e incomodava. Multa fez muita gente **fingir**, com o cinto só por cima do ombro. O que mudou de verdade foi outra coisa: todo mundo conheceu **alguém** que saiu andando de uma batida por causa dele. Hoje, sem o cinto, a gente se sente estranho.

```animacao
cinto-de-seguranca-sonar
```

## A ordem que funciona

**Ajudar, avisar, bloquear**

```fluxo
Ache um erro recente que a ferramenta teria apontado
Mostre isso em cinco minutos, no código do próprio time
Ligue a extensão do editor para quem quiser
Deixe a análise rodando por um mês, sem reprovar ninguém
Decidam JUNTOS quais regras ficam
Ligue o bloqueio, só para código novo
```

## Mostre o erro de maio

Nada convence como o próprio código. Este trecho imita um defeito que um time levou dois dias para achar:

```js src/fila.js
export function proximo(fila) {
  const urgente = fila.find((c) => c.urgente)
  if (urgente === undefined || urgente === null) {
    return fila[0]
  }
  if (urgente.hora = '08:00') {
    return urgente
  }
  return fila[0]
}
```

```text o que teria aparecido na tela
src/fila.js:6  javascript:S1121  MAINTAINABILITY MEDIUM
    Extract the assignment of "urgente.hora" from this expression.
```

Dois dias de busca, contra um aviso na hora de digitar.

## O que dizem, e o que há por trás

| A frase | O que costuma ser | O que fazer |
| --- | --- | --- |
| "Isso só atrapalha" | O portão reprovou por bobagem | Veja o caso. Talvez a regra não sirva |
| "Meu código é bom" | Medo de ser avaliado | Diga, e cumpra, que não é medida de pessoa |
| "Não temos tempo" | É verdade, hoje | Só código novo. Nada de mutirão |
| "Essa regra é ridícula" | Às vezes é mesmo | Deixe desligar, com motivo escrito |

## Um combinado de uma página

```text para colar no guia do time
1. O portão vale só para código novo.
2. Falso positivo se marca, com uma frase dizendo por quê.
3. Regra que incomodar três pessoas entra na pauta da semana.
4. Ninguém usa estes números para avaliar gente.
5. Emergência pode passar por cima. No dia seguinte, a gente conserta.
```

O item 5 importa. Uma regra sem saída de emergência acaba desligada na primeira emergência.

```ramos
Ainda há resistência
É uma pessoa só -> Converse a dois, e pergunte o que a irritou
É o time inteiro -> Você foi rápido demais: volte a só avisar
É a liderança com pressa -> Mostre quanto custou o último erro em produção
```

> [!nao] Deixe alguém discordar e ganhar
>
> No primeiro mês, desligue pelo menos uma regra a pedido do time. Uma ferramenta que aceita ouvir "não" deixa de ser um fiscal e vira uma ferramenta.

> [!atencao] Quem conheceu a batida
>
> Multa ensina a fingir. Uma história de verdade, no código de casa, ensina a afivelar.
