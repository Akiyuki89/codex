> [!definicao]
>
> Uma **dependência** é uma peça de que o seu código precisa: um banco, um relógio, um serviço de e-mail. **Injeção de dependência** é **receber** essa peça de quem chama, em vez de criá-la por dentro.

> [!analogia] Ferramenta entregue na porta
>
> Um montador que fabrica a própria chave de fenda só sabe usar aquela. Outro chega e recebe **na porta** a caixa de ferramentas do dia. Em treino, as chaves são de plástico. No serviço, de aço. O trabalho dele é o mesmo, e ele nem precisa saber de onde elas vieram.

```animacao
ferramenta-na-porta-ts
```

## Criar por dentro

```ts dentro.ts
class Recibo {
  emitir(codigo: string) {
    const agora = new Date()
    return `${codigo} às ${agora.getHours()}h`
  }
}

console.log(typeof new Recibo().emitir('A1'))
```

O resultado:

```text saída
string
```

Como testar? O resultado muda a cada hora. A classe criou o próprio relógio, e ninguém consegue ajustá-lo.

## Receber de fora

```ts fora.ts
interface Relogio {
  agora(): Date
}

interface Aviso {
  enviar(texto: string): void
}

class Recibo {
  readonly #relogio: Relogio
  readonly #aviso: Aviso

  constructor(relogio: Relogio, aviso: Aviso) {
    this.#relogio = relogio
    this.#aviso = aviso
  }

  emitir(codigo: string) {
    const texto = `${codigo} às ${this.#relogio.agora().getUTCHours()}h`
    this.#aviso.enviar(texto)
    return texto
  }
}

const enviados: string[] = []

const recibo = new Recibo(
  { agora: () => new Date('2027-01-05T14:00:00Z') },
  { enviar: (texto) => enviados.push(texto) },
)

recibo.emitir('A1')
console.log(enviados)
```

O resultado:

```text saída
[ 'A1 às 14h' ]
```

O relógio parou às 14h, e o aviso foi para uma lista em vez de um e-mail. O teste dá sempre o mesmo resultado.

## Com função, mais curto

Sem classe, a ideia é igual: uma função que recebe as peças e devolve outra, pronta para uso.

```ts funcao.ts
type Pecas = {
  agora: () => Date
  avisar: (texto: string) => void
}

function criarEmissor({ agora, avisar }: Pecas) {
  return (codigo: string) => avisar(`${codigo} às ${agora().getUTCHours()}h`)
}

const emitir = criarEmissor({
  agora: () => new Date('2027-01-05T09:00:00Z'),
  avisar: console.log,
})

emitir('B2')
```

O resultado:

```text saída
B2 às 9h
```

## Onde tudo é montado

Se ninguém cria as próprias peças, alguém precisa criá-las. Isso fica em **um lugar só**, perto do começo do programa:

**A montagem**

```fluxo
principal.ts cria as peças reais | Banco, relógio, e-mail
Entrega a quem precisa | Pelo construtor
O programa roda | Ninguém mais usa new em peça de fora
Nos testes, outra montagem | Com peças de mentira
```

Abrindo esse arquivo, você vê do que o sistema inteiro depende.

## Como receber

| Forma | Quando |
| --- | --- |
| Construtor | A peça é usada em vários métodos |
| Parâmetro da função | A peça é usada em uma só |
| Valor padrão: `relogio = relogioReal` | Quase sempre é a mesma, e só o teste troca |

## E os frameworks?

NestJS e Angular têm um **contêiner**: um registro que monta as peças sozinho. Eles precisam de um cuidado: como as **interfaces somem** no JavaScript, o contêiner não consegue usá-las como nome. Por isso lá se pede por uma **classe** ou por um símbolo.

> [!atencao] Não injete o que não varia
>
> Passar `Math` ou uma função de cálculo pelo construtor só aumenta a lista. Injete o que fala com o mundo de fora: rede, disco, hora, sorte.
