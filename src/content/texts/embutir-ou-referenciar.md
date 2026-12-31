> [!definicao]
>
> **Embutir** é colocar uma ficha **dentro** da outra. **Referenciar** é guardar só o `_id` da outra e buscar quando precisar.

> [!analogia] Remédio na mochila ou na farmácia
>
> O remédio que você toma todo dia vai **na mochila**. O que talvez precise um dia fica na farmácia, e você guarda o endereço. Carregar a farmácia inteira não dá. Ir até lá de manhã e de noite também não.

```animacao
remedio-na-mochila-mongodb
```

## Os dois jeitos

```js mongosh
db.pedidos.insertOne({
  _id: 1001,
  entrega: { rua: "Rua das Flores, 10", cidade: "Santos" },
  clienteId: 7
}).acknowledged
db.clientes.insertOne({ _id: 7, nome: "Bia", email: "bia@exemplo.com" }).acknowledged

const pedido = db.pedidos.findOne({ _id: 1001 })
pedido.entrega.cidade
db.clientes.findOne({ _id: pedido.clienteId }).nome
```

O resultado:

```text resposta
Santos
Bia
```

- `entrega` está **embutida**: veio junto, sem outra busca.
- `clienteId` é uma **referência**: precisou de uma segunda busca.

## As cinco perguntas

| Pergunta | Se sim |
| --- | --- |
| A tela sempre mostra os dois juntos? | Embutir |
| A lista pode crescer sem parar? | Referenciar |
| O dado é usado por muitas outras fichas? | Referenciar |
| Ele muda toda hora, e o outro não? | Referenciar |
| Os dois precisam mudar no mesmo instante? | Embutir |

## Exemplos prontos

```ramos
O que vai com o quê?
Endereço de entrega do pedido -> Embutir, é uma foto daquele dia
Itens do pedido -> Embutir, são poucos e lidos juntos
Comentários de um post popular -> Referenciar, crescem sem teto
Autor do post -> Referenciar, com o nome copiado junto
Preferências da pessoa -> Embutir
Produtos de uma categoria -> Referenciar, cada produto aponta para ela
```

## O meio-termo

Guarde a referência **e** os campos que a tela mostra:

```js exemplo
{ _id: 1001, cliente: { _id: 7, nome: "Bia" }, total: 65 }
```

A lista de pedidos mostra "Bia" sem outra busca. Quem quer o e-mail segue o `_id`. É o padrão da [referência estendida](/conceitos/padrao-referencia-estendida).

> [!nao] Referência não tem garantia
>
> O banco aceita `clienteId: 999` mesmo que o cliente 999 não exista. E apagar o cliente não apaga os pedidos. Quem cuida disso é a sua aplicação.

> [!atencao] Embutir vale para sempre?
>
> Não. Uma lista que era pequena pode crescer com o sistema. Tudo bem mudar depois: veja [migrar o formato sem parar](/conceitos/migrar-formato-sem-parar).
