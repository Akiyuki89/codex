> [!definicao]
>
> Uma **dependência** é algo de que o seu código precisa: um banco de dados, o relógio, a rede. **Injetar** é **receber** isso pronto, por parâmetro, em vez de buscar lá dentro.

> [!analogia] A tomada
>
> Uma furadeira não tem uma usina elétrica embutida. Ela tem um **plugue**: funciona na tomada de casa, no gerador da obra, na bancada de teste. Quem decide é quem liga. Código com a dependência embutida é a furadeira com usina.

```animacao
plugue-na-tomada-js
```

## Com a usina embutida

```js
function saudacao() {
  const hora = new Date().getHours()
  return hora < 12 ? 'Bom dia' : 'Boa tarde'
}
```

Como testar o "Bom dia" às três da tarde? Não dá, a menos que você mude o relógio do computador.

## Com plugue

```js relogio.js
function saudacao(agora = () => new Date()) {
  return agora().getHours() < 12 ? 'Bom dia' : 'Boa tarde'
}

console.log(saudacao(() => new Date(2027, 0, 10, 8)))
console.log(saudacao(() => new Date(2027, 0, 10, 15)))
```

O resultado:

```text saída
Bom dia
Boa tarde
```

Quem não quer pensar nisso chama `saudacao()`, e o **valor padrão** usa o relógio de verdade.

## Em uma classe

```js pedidos.js
class ServicoDePedidos {
  constructor({ banco, avisar }) {
    this.banco = banco
    this.avisar = avisar
  }
  async criar(sabor) {
    const pedido = await this.banco.salvar({ sabor })
    await this.avisar(`Pedido ${pedido.id} recebido`)
    return pedido
  }
}

// de mentira, para testar
const salvos = []
const avisos = []
const servico = new ServicoDePedidos({
  banco: { salvar: async (p) => (salvos.push(p), { id: salvos.length, ...p }) },
  avisar: async (texto) => avisos.push(texto),
})

console.log(await servico.criar('uva'))
console.log(avisos)
```

```text saída
{ id: 1, sabor: 'uva' }
[ 'Pedido 1 recebido' ]
```

Nenhum banco e nenhum e-mail de verdade, e mesmo assim a regra foi testada inteira.

## Onde tudo se junta

Alguém precisa criar as peças de verdade. Isso fica em **um** arquivo, na entrada:

```js
// main.js
const banco = await conectar(process.env.BANCO)
const avisar = criarEmail(process.env.EMAIL)

const pedidos = new ServicoDePedidos({ banco, avisar })
iniciarServidor({ pedidos })
```

Lendo esse arquivo, você vê o programa inteiro montado.

| Injete | Não precisa |
| --- | --- |
| Banco, rede, arquivos | Funções puras, como `somar` |
| Relógio e sorteio | `Math.max`, `JSON.parse` |
| O que tem mais de uma versão | Detalhes que nunca mudam |

> [!atencao] Não precisa de framework
>
> Containers de injeção fazem sentido em sistemas enormes ou em ferramentas que já os trazem, como o NestJS. Em JavaScript, um parâmetro resolve a maioria dos casos, e o editor consegue seguir.
