> [!definicao]
>
> **Medir** é acompanhar a migração com poucos números que qualquer pessoa entende: quanto do uso já mudou de lado, o que melhorou e quando acaba, no ritmo de hoje.

> [!analogia] A dieta e a balança
>
> Quem não se pesou **no primeiro dia** passa meses discutindo se funcionou. E contar "fui à academia 40 vezes" é contar esforço. A calça que voltou a fechar é resultado. Os dois números são verdadeiros; só um interessa a quem paga.

```animacao
balanca-da-dieta-arq
```

## Quanto falta, de verdade

```js ritmo.mjs
const semanas = [0, 4, 9, 13, 18, 21, 23, 24, 24, 24]; // % do uso que já está no novo
const agora = semanas.at(-1), ritmo = (n) => (agora - semanas.at(-1 - n)) / n;
const falta = (r) => (r > 0 ? `${Math.ceil((100 - agora) / r)} semanas` : "nunca");
console.log(`no novo: ${agora}% do uso`);
console.log(`pela média desde o início (${(agora / (semanas.length - 1)).toFixed(1)} por semana): faltam ${falta(agora / (semanas.length - 1))}`);
console.log(`pelo ritmo das últimas 3 semanas (${ritmo(3).toFixed(1)} por semana): faltam ${falta(ritmo(3))}`);
console.log(`pelas últimas 2 semanas: ${falta(ritmo(2))}`);
```

O resultado:

```text saída
no novo: 24% do uso
pela média desde o início (2.7 por semana): faltam 29 semanas
pelo ritmo das últimas 3 semanas (0.3 por semana): faltam 228 semanas
pelas últimas 2 semanas: nunca
```

A média diz "sete meses". O ritmo recente diz que a obra **parou**, e ninguém tinha contado. Esse é o melhor motivo para ter o gráfico na parede.

## O que contar

| Engana | Mostra |
| --- | --- |
| Linhas de código novas | % do **uso** no novo |
| Telas prontas | Telas **desligadas** no antigo |
| Horas trabalhadas | Semanas para mudar o frete |
| "80% concluído" | Lista do que falta, com nomes |

"Pronto no novo" e "desligado no antigo" são colunas diferentes. A distância entre elas é o trabalho que ninguém quer fazer.

## Antes e depois

Escolha de três a cinco números, no começo, e não mexa mais neles:

```js antes-depois.mjs
const m = { "dias para mudar uma regra de frete": [21, 1], "erros por mil pedidos": [4.2, 0.9], "tempo do frete, p99 (ms)": [1800, 240], "custo por mês (R$)": [3100, 3900] };
for (const [nome, [antes, depois]] of Object.entries(m)) {
  const v = Math.round((depois / antes - 1) * 100);
  console.log(nome.padEnd(36), String(antes).padStart(5), "->", String(depois).padStart(5), `${v > 0 ? "+" : ""}${v}%`);
}
```

O resultado:

```text saída
dias para mudar uma regra de frete      21 ->     1 -95%
erros por mil pedidos                  4.2 ->   0.9 -79%
tempo do frete, p99 (ms)              1800 ->   240 -87%
custo por mês (R$)                    3100 ->  3900 +26%
```

O custo **subiu**, porque os dois sistemas estão ligados. Mostre isso também, com a data em que o antigo sai. Um relatório só com setas boas não convence ninguém.

## O preço de ter dois

```ramos
Quanto custa cada mês a mais?
Dois servidores e dois bancos -> Está na fatura
Cada mudança feita duas vezes -> Horas da equipe
Gente que só conhece o antigo -> Vai embora, e o conhecimento junto
A cópia entre os dois -> Mais um lugar para quebrar
```

Some e coloque ao lado do andamento. "Cada mês de atraso custa R$ 18 mil" faz a conversa sobre prioridade ficar curta.

## Uma folha por mês

**O que mostrar a quem paga**

```fluxo
Uma frase: o frete mudou de lado, e agora muda em um dia
O gráfico do uso no novo, com o ritmo
O antes e depois, com os números ruins junto
O próximo pedaço, e quando
O que está travando e quem pode ajudar
```

> [!sim] Ponha o gráfico em um lugar por onde todos passam
>
> Ele faz mais pelo projeto que dez reuniões.

> [!nao] Trocar a régua no meio
>
> Quando o número não anda, dá vontade de medir outra coisa. Se precisar mudar, mostre os dois por um tempo.

> [!atencao] Parar também é uma decisão
>
> Se o que sobrou no antigo é estável e barato, pode ficar lá, **de propósito e por escrito**. O ruim é parar sem ninguém ter decidido.
