> [!definicao]
>
> Um **painel** (*dashboard*) junta os números de várias fontes num lugar só, para alguém **decidir algo**. Se ninguém muda nada depois de olhar, é decoração.

> [!analogia] A previsão do tempo
>
> O apresentador diz três coisas diferentes. “**Agora** faz 24 graus”: o termômetro mediu. “Amanhã, 70% de chance de chuva”: é **estimativa**. “Acho que vai dar praia”: é **palpite** dele. Ninguém leva guarda-chuva pelo palpite. O problema de muito painel é mostrar os três com a **mesma letra**, e duas casas decimais.

```animacao
previsao-do-tempo-trafego
```

## Comece pela pergunta

| Quem olha | Quando | Pergunta | O que mostrar |
| --- | --- | --- | --- |
| Direção | Mês | Estamos ganhando dinheiro? | Lucro após mídia, CAC, MER |
| Quem cuida da verba | Semana | Onde pôr mais e menos? | CPA e sobra por canal, contra a meta |
| Quem opera | Dia | Algo quebrou? | Gasto, pedidos, erros de medição |

São **três telas**. Uma só para todos termina com quarenta números e nenhum leitor.

## De onde vem cada número

| Número | Fonte |
| --- | --- |
| Pedidos, receita, margem, devolução | **Banco da loja** |
| Gasto, impressões, cliques | Plataforma |
| Origem do pedido | O seu registro de [UTM e click ID](/conceitos/utms) |
| Conversões da plataforma | Só para operar **dentro** dela |

Nunca some as conversões da Meta com as do Google. O [mesmo pedido](/conceitos/por-que-os-numeros-nao-batem) pode estar nas duas.

## Contas que não mentem

```js painel.mjs
const canais = [
  { nome: 'Google', gasto: 6_000, pedidos: 75, margem: 9_000, atrasoHoras: 3 },
  { nome: 'Meta', gasto: 4_000, pedidos: 25, margem: 3_000, atrasoHoras: 30 },
  { nome: 'TikTok', gasto: 500, pedidos: 0, margem: 0, atrasoHoras: 2 },
  { nome: 'E-mail', gasto: 0, pedidos: 12, margem: 1_440, atrasoHoras: 1 },
]
const cpaMaximo = 120

function linha({ nome, gasto, pedidos, margem, atrasoHoras }) {
  const cpa = pedidos === 0 ? 'sem pedido' : gasto === 0 ? 'sem mídia' : `R$ ${Math.round(gasto / pedidos)}`
  let nota = 'ok'
  if (atrasoHoras > 24) nota = `dado atrasado ${atrasoHoras} h`
  else if (pedidos === 0) nota = gasto >= cpaMaximo * 3 ? 'gastou 3x o máximo sem pedido' : 'cedo para dizer'
  else if (gasto / pedidos > cpaMaximo) nota = 'acima do máximo'
  return [nome.padEnd(7), cpa.padEnd(11), `sobra ${margem - gasto}`.padEnd(12), nota].join(' ')
}
canais.forEach((c) => console.log(linha(c)))

const soma = (campo) => canais.reduce((s, c) => s + c[campo], 0)
console.log(`total: gasto ${soma('gasto')}, sobra ${soma('margem') - soma('gasto')}`)
```

```bash
node painel.mjs
```

```text
Google  R$ 80       sobra 3000   ok
Meta    R$ 160      sobra -1000  dado atrasado 30 h
TikTok  sem pedido  sobra -500   gastou 3x o máximo sem pedido
E-mail  sem mídia   sobra 1440   ok
total: gasto 10500, sobra 2940
```

Três escolhas deste código valem para qualquer ferramenta:

- **“sem pedido”** no lugar de zero ou infinito. CPA zero pareceria o melhor canal do mundo.
- **O atraso vem antes do julgamento.** A Meta parece péssima, mas faltam 30 horas de dados.
- **O total soma as partes** e depois divide. Média de CPAs dá um número que não existe.

## Marcar a certeza

| Etiqueta | Exemplo |
| --- | --- |
| **Medido** | 100 pedidos pagos no banco |
| **Estimado** | 30 conversões modeladas pela plataforma |
| **Hipótese** | “O vídeo ajudou a busca da marca” |

Uma cor ou palavra ao lado do número já resolve. Ponha também a **hora da última atualização** e um link para a definição de cada métrica.

## Comparar com quê?

Um número sozinho não diz nada. Mostre ao lado a **meta** e o **mesmo período anterior**, com os mesmos dias da semana. Sinalize no gráfico o que aconteceu: promoção, página fora do ar, mudança de preço.

## Quando fazer

> [!sim] Planilha, no começo
>
> Cinco linhas atualizadas toda segunda valem mais do que um projeto de três meses.

> [!sim] Automático, quando a planilha já é lida
>
> Aí você sabe quais números importam.

> [!nao] Painel antes de conferir a medição
>
> Ele só deixa o erro mais bonito. Faça a [reconciliação](/conceitos/reconciliacao-de-conversoes) primeiro.

## O erro mais comum

Colocar **tudo**. Cada área pede mais um gráfico, e ninguém tira nenhum. Uma vez por trimestre, pergunte de cada bloco: “que decisão isto mudou?”. Sem resposta, remova.

> [!atencao] O painel avisa, e não espera
>
> Ninguém olha às três da manhã de sábado. Gasto fora do normal, pedidos zerados e dado parado precisam de um **alerta** que chegue a alguém.
