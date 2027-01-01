> [!definicao]
>
> Um **quality gate** é uma lista de **condições**. Cada uma compara uma medida com um limite: "cobertura do código novo **menor que 80** reprova". Não há média nem nota final: ou **todas** passam, ou o portão fecha.

> [!analogia] A lista de embarque
>
> Passagem, documento, mala dentro do peso. Você pode ter a passagem mais cara do avião: **sem documento, não embarca**. Ninguém soma pontos. E a balança não reclama de **cem gramas** numa bolsinha, porque a regra foi feita para malas.

```animacao
lista-de-embarque-sonar
```

## As de fábrica

```bash
curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/qualitygates/show" \
  --data-urlencode "name=Sonar way" |
  jq -r '.conditions[] | "\(.metric) \(.op) \(.error)"'
```

```text as condições do Sonar way nesta versão
new_violations GT 0
new_coverage LT 80
new_duplicated_lines_density GT 3
new_security_hotspots_reviewed LT 100
```

`GT` é "maior que", e `LT`, "menor que". A condição descreve quando **reprova**, e não quando aprova. É fácil ler ao contrário.

## Veja uma reprovar

Depois da primeira versão, entra este arquivo:

```js src/novo.js
export function desconto(cliente) {
  if (cliente.antigo === cliente.antigo) {
    return 0.1
  }
  return 0
}
```

```text o veredito e o motivo
quality gate: ERROR
  new_violations = 2, limite 0
```

A cobertura desse código também é zero, e ela **não** apareceu como culpada. É a tolerância.

## A tolerância para mudanças pequenas

Com menos de **20 linhas novas**, cobertura e duplicação são ignoradas. Exigir 80% de uma mudança de três linhas reprovaria correções urgentes. O ajuste fica no projeto, em **Quality Gate**, e dá para desligar.

## Escolha condições que valem a pena

| Condição | Boa ideia? |
| --- | --- |
| Problemas novos maior que 0 | Sim: simples e clara |
| Cobertura nova menor que 80 | Sim |
| Cobertura **total** menor que 80 | Não em projeto antigo: reprova para sempre |
| Dívida total maior que 10 dias | Não: quem entrega hoje não a criou |
| Comentários menor que 20% | Não: ganha-se com comentário inútil |

```ramos
O portão reprovou, e parece injusto
É por código antigo -> A condição não devia olhar o total
É por arquivo gerado -> Exclua o arquivo
É um falso positivo -> Marque, com o motivo, e analise de novo
É justo, e estamos com pressa -> Entregue sabendo, por escrito, e conserte amanhã
```

> [!nao] Quatro condições, e não quinze
>
> Cada condição a mais é um motivo a mais para alguém não entender por que reprovou. Se ninguém sabe de cor, são muitas.

> [!atencao] Sem documento, não embarca
>
> Uma lista curta, e todas precisam passar. Não existe compensar uma com a outra.
