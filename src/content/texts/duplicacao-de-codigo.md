> [!definicao]
>
> **Duplicação** é o mesmo bloco de código em mais de um lugar. O SonarQube mostra a **porcentagem** de linhas repetidas e aponta os pares. O perigo não está em repetir: está em **esquecer** uma das cópias quando a regra mudar.

> [!analogia] A tabela de preços em cinco paredes
>
> A oficina colou a mesma tabela de preços em **cinco paredes**. O óleo subiu, e trocaram quatro. Durante meses, o preço dependia de **qual parede** o atendente olhava. Ninguém errou a conta. Erraram de parede.

```animacao
cinco-tabelas-sonar
```

## Como ele reconhece uma cópia

Para a maioria das linguagens, uma duplicação é um trecho com pelo menos **100 pedaços** (palavras, sinais, números) iguais em sequência, espalhados por **10 linhas** ou mais. Em Java, são 10 **instruções** seguidas. Espaços e quebras de linha não contam.

## Veja

Duas funções, em dois arquivos, com um nome diferente e o mesmo corpo:

```js src/mesa.js
export function orcamentoMesa(pedido) {
  const madeira = pedido.largura * pedido.comprimento * pedido.precoDaMadeira
  const ferragens = pedido.gavetas * 90 + pedido.puxadores * 15
  const horas = pedido.horasDeCorte + pedido.horasDeMontagem + pedido.horasDePintura
  const trabalho = horas * pedido.precoDaHora
  const entrega = pedido.distancia > 10 ? 50 : 20
  const subtotal = madeira + ferragens + trabalho + entrega
  const desconto = pedido.clienteAntigo ? subtotal * 0.1 : 0
  const imposto = (subtotal - desconto) * 0.06
  const total = subtotal - desconto + imposto
  const arredondado = Math.round(total * 100) / 100
  const prazo = Math.ceil(horas / 8) + 2
  return { total: arredondado, prazo, desconto, imposto }
}
```

```text o arquivo armario.js é uma cópia com outro nome
duplicated_lines_density = 74.3
duplicated_lines = 26
duplicated_blocks = 2
duplicated_files = 2
```

## Tire a cópia

O que é igual fica em um lugar:

```js src/orcamento.js
export function orcamento(pedido) {
  // ...o corpo que estava nos dois arquivos
}
```

Cada tipo de móvel passa a chamar essa função. A regra do imposto muda uma vez só.

## Quando deixar repetido

```ramos
Dois trechos iguais. Junto?
Se a regra mudar em um, TEM que mudar no outro -> Junte
São iguais por acaso, e vão seguir caminhos diferentes -> Deixe separados
Só há duas cópias curtas -> Espere a terceira
É código gerado, ou dados de teste -> Tire da conta da duplicação
```

O desconto da mesa e a multa por atraso podem ser 10% os dois. Se você juntar em `dezPorCento()`, o dia em que um mudar vai dar trabalho.

Para tirar arquivos só desta conta, sem tirá-los da análise, existe `sonar.cpd.exclusions`. Veja [excluir arquivos](/conceitos/excluir-arquivos-da-analise).

> [!nao] O gate padrão
>
> A condição de fábrica aceita até **3%** de duplicação no código novo. Se um projeto legítimo estoura sempre, olhe **o que** está repetido antes de subir o limite. Costuma ser arquivo gerado.

> [!atencao] As cinco paredes
>
> Copiar é barato no dia. Caro é lembrar das cinco paredes quando o preço mudar. Uma tabela só, e todo mundo olha para ela.
