> [!definicao]
>
> Toda métrica é um **retrato** de algo que importa. No dia em que o retrato vira a meta, é ele que as pessoas arrumam. Essa observação tem nome: **lei de Goodhart**. Aqui você vê as armadilhas mais comuns e como sair delas.

> [!analogia] O termômetro na janela
>
> O chefe exigiu que a sala ficasse a 22 graus, e olhava o **termômetro**. O ar-condicionado estava quebrado. Alguém pendurou o termômetro na **saída do frigobar**: 22 graus cravados, todo dia. O número ficou perfeito, e a sala continuou um forno.

```animacao
termometro-no-frigobar-sonar
```

## Veja a cobertura mentir

Uma função com um erro: o sinal está trocado.

```js src/multa.js
export function multa(dias) {
  if (dias > 0) {
    return dias * -5
  }
  return 0
}
```

E o teste de quem precisava "bater os 80%" até as seis da tarde:

```js multa.test.js
import test from 'node:test'
import { multa } from './src/multa.js'

test('multa', () => {
  multa(3)
  multa(0)
})
```

```text o painel
coverage = 100.0
violations = 0
reliability_rating = 1.0
```

Tudo verde, e a oficina está **devolvendo** dinheiro a quem atrasa. Faltou uma coisa no teste: conferir.

## As armadilhas mais comuns

| A meta | O que passa a acontecer | O que fazer no lugar |
| --- | --- | --- |
| 100% de cobertura | Testes que não conferem nada | 80% no novo, e leia os testes na revisão |
| Zero problemas | Tudo marcado como "falso positivo" | Veja também quantos foram marcados, e por quê |
| Função com no máximo 10 linhas | Dez funções chamadas `parte1`, `parte2` | Complexidade cognitiva, e bom senso |
| Duplicação zero | Uma função com oito parâmetros que serve a todos e a ninguém | Aceite a repetição que é só coincidência |
| Ranking de times | Gente escolhendo só projeto fácil | Cada projeto contra ele mesmo |

## Nunca por pessoa

O SonarQube sabe quem escreveu cada linha, e por isso dá para contar problemas por pessoa. **Não faça isso.** Quem mexe no código mais antigo aparece como o pior do time, quando está fazendo o trabalho que ninguém quis. Em um mês, ninguém mais toca naquela parte.

## Como medir sem estragar

**Antes de virar meta**

```fluxo
Escreva o que você quer de verdade: menos erro em produção, mudança mais rápida
Escolha um número que acompanhe isso
Escolha outro que denuncie a trapaça
Olhe a direção, e não o valor
A cada seis meses, pergunte se o número ainda serve
```

Exemplo de par: **cobertura** e **erros que chegaram ao cliente**. Se a primeira sobe e a segunda não cai, os testes estão visitando sem conferir.

```ramos
Pediram para chegar a 100%. O que dizer?
"Para termos menos erros" -> Proponha medir os erros
"Porque o outro time tem" -> Mostre um teste sem conferência
"É uma exigência de contrato" -> Cumpra, e revise os testes com cuidado
```

> [!nao] Meta não é palavrão
>
> Um limite simples, igual para todos e só no código novo, ajuda muito. O problema começa quando ele vale bônus, bronca ou comparação entre pessoas.

> [!atencao] Confira a sala
>
> Termômetro na porta do frigobar marca 22 graus. Antes de comemorar o número, pergunte se a sala esfriou.
