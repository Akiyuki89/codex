> [!definicao]
>
> O **índice de dívida técnica** divide o tempo para consertar os problemas pelo tempo que levaria para **escrever o projeto do zero**. Dez dias de dívida em um sistema gigante é pouco. Em um script, é mais do que refazer.

> [!analogia] Mil reais de dívida
>
> Dever **mil reais** é pouco ou muito? Para quem ganha vinte mil por mês, é um jantar. Para quem ganha mil e quinhentos, é o mês inteiro. Ninguém julga uma dívida sem perguntar **da renda**. No código, a renda é o tamanho.

```animacao
divida-e-renda-sonar
```

## A conta

```text
                 tempo para corrigir os problemas
índice  =  --------------------------------------------
            linhas de código  x  30 minutos por linha
```

Os 30 minutos são o valor padrão, e o administrador pode mudar. Parece muito para uma linha, mas inclui pensar, testar, revisar e corrigir.

## Refaça com números de verdade

```js src/ordem.js
export function resumo(ordem, cliente, tipo) {
  var texto = ''
  if (tipo == 'curto') {
    texto = ordem.numero + ' ' + cliente.nome
  } else {
    if (tipo == 'longo') {
      texto = ordem.numero + ' ' + cliente.nome + ' ' + ordem.total
    }
  }
  var sobra = 1
  return texto
}
```

```text o que o servidor mediu
sqale_index = 20
ncloc = 12
sqale_debt_ratio = 5.6
sqale_rating = 2.0
```

```text a conta feita à mão
20 min / (12 linhas x 30 min) = 5.6%
```

`sqale_index` está em minutos. `ncloc` é a quantidade de linhas com código, sem as em branco e sem comentários.

## Dois projetos, a mesma dívida

| | Script de relatório | Sistema da oficina |
| --- | --- | --- |
| Linhas | 200 | 40.000 |
| Dívida | 20 horas | 20 horas |
| Custo de escrever | 100 horas | 20.000 horas |
| Índice | 20% | 0,1% |
| Nota | C | A |

O número absoluto responde "quanto tempo?". O índice responde "é grave?". Use os dois.

## Cuidados

```ramos
Comparando projetos pelo índice
Mesma linguagem e mesmas regras -> A comparação vale
Regras diferentes em cada um -> Não compare: a régua é outra
Um deles tem muito código gerado -> Exclua o gerado e meça de novo
Quer saber se o time melhorou -> Compare o projeto com ele mesmo, antes e depois
```

> [!nao] O índice cai sozinho
>
> Se o projeto dobrar de tamanho com código limpo, o índice cai pela metade sem ninguém pagar nada. É bom sinal, mas não quer dizer que o canto problemático melhorou. Ele continua lá, do mesmo tamanho.

> [!atencao] Pergunte da renda
>
> A mesma dívida é um jantar para um projeto e o salário do outro. Divida pelo tamanho antes de se assustar.
