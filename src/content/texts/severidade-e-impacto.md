> [!definicao]
>
> A **severidade** diz quão grave é um problema. No modo novo, o MQR, ela vem junto do **impacto**: qual qualidade é afetada e com que força. Um mesmo problema pode ser **alto** em confiabilidade e **baixo** em manutenibilidade.

> [!analogia] A triagem do pronto-socorro
>
> Na porta, a enfermeira não pergunta quem chegou primeiro. Ela olha e dá uma **pulseira**: vermelha entra agora, verde espera. A cor fala do **risco**, e não de quem reclama mais alto. E o mesmo tombo pode ser vermelho para a **cabeça** e verde para o **joelho**.

```animacao
pulseira-da-triagem-sonar
```

## As duas escalas

| Modo MQR | Modo padrão | Leitura |
| --- | --- | --- |
| Blocker | Blocker | Pare e corrija |
| High | Critical | Corrija antes de entregar |
| Medium | Major | Corrija nesta semana |
| Low | Minor | Quando passar por ali |
| Info | Info | Bom saber |

As linhas se parecem, mas não são uma tradução exata: cada regra recebeu os impactos de novo.

## O mesmo arquivo, por gravidade

```js src/misto.js
export function confere(ordem) {
  var achou = false
  const sobra = 1
  if (ordem.total === ordem.total) {
    achou = true
  }
  return achou
}
```

```text cada problema com o seu impacto
linha 2  MAINTAINABILITY HIGH  Replace "var" with "let" or "const", which are scoped to the block that declares them.
linha 3  MAINTAINABILITY LOW  Remove the declaration of the unused 'sobra' variable.
linha 4  RELIABILITY MEDIUM  Correct one of the identical sub-expressions on both sides of operator "==="
linha 4  RELIABILITY MEDIUM  Use 'Number.isNaN()' to check for 'NaN' value
```

## Mudar a gravidade

Ela nasce na regra, mas a sua realidade pode ser outra:

| Onde mudar | Vale para | Use quando |
| --- | --- | --- |
| No perfil | Todos os projetos dele | Para o time, aquela regra sempre pesa diferente |
| Na issue | Só aquela ocorrência | Este caso é diferente dos outros |

Mudar em uma issue pede a permissão **Administer Issues**, e fica registrado no histórico dela.

```ramos
Por onde começar uma lista de 300?
Filtre por código novo -> Costuma sobrar pouco
Filtre por Blocker e High -> O que realmente machuca
Filtre por Security -> Separe uma hora só para isso
Sobraram 250 Low -> Deixe para quando mexer no arquivo
```

> [!nao] Gravidade não é prioridade
>
> Um problema **alto** em uma tela que ninguém usa pode esperar. Um **médio** no fechamento de caixa não pode. A ferramenta sabe a gravidade. A **prioridade** depende de quem usa aquilo, e isso só você sabe.

> [!atencao] A cor da pulseira
>
> A cor fala do risco. O mesmo tombo tem uma cor para a cabeça e outra para o joelho. Quem decide a ordem da fila é quem conhece a sala de espera.
