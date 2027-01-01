> [!definicao]
>
> Um **builder** monta um objeto **em etapas**: `criar().com('codigo').com('peso').pronto()`. Com tipos que **acumulam**, o conferente se lembra de cada etapa e sabe o que já foi posto.

> [!analogia] O sanduíche no balcão
>
> Em cada estação do balcão entra um ingrediente, e a atendente **atualiza a comanda**: "pão", "pão + queijo", "pão + queijo + tomate". No caixa, a comanda diz **exatamente** o que há no sanduíche. E, se a comanda não tem "pão", o caixa não fecha.

```animacao
comanda-do-sanduiche-ts
```

## O tipo que cresce

```ts acumula.ts
class Ficha<Campos extends object = {}> {
  readonly #campos: Campos

  constructor(campos: Campos) {
    this.#campos = campos
  }

  com<Nome extends string, Valor>(nome: Nome, valor: Valor) {
    const novo = { [nome]: valor } as Record<Nome, Valor>
    return new Ficha<Campos & Record<Nome, Valor>>({ ...this.#campos, ...novo })
  }

  pronta() {
    return this.#campos
  }
}

const caixa = new Ficha({}).com('codigo', 'A1').com('peso', 4).pronta()

console.log(caixa.codigo.toUpperCase(), caixa.peso + 1)
console.log(caixa.zona)
```

O resultado:

```text saída
acumula.ts:21:19 - error TS2339: Property 'zona' does not exist on type 'Record<"codigo", string> & Record<"peso", number>'.

21 console.log(caixa.zona)
                     ~~~~
```

Ninguém declarou uma interface. `codigo` é texto, `peso` é número, e `zona` não existe porque ninguém a pôs.

Cada chamada devolve uma `Ficha` **nova**, com o tipo maior:

**O tipo depois de cada passo**

```fluxo
Ficha vazia | Nenhum campo
com codigo | codigo é texto
com peso | codigo é texto, peso é número
pronta | Um objeto com os dois
```

## Só deixar construir quando estiver completo

A segunda ideia: o método final **só aceita** ser chamado quando o obrigatório já foi informado.

```ts completo.ts
type Obrigatorio = 'de' | 'para'

class Envio<Falta extends Obrigatorio = Obrigatorio> {
  declare readonly falta: Falta
  #dados: Record<string, string> = {}

  de(lugar: string) {
    this.#dados.de = lugar
    return this as unknown as Envio<Exclude<Falta, 'de'>>
  }

  para(lugar: string) {
    this.#dados.para = lugar
    return this as unknown as Envio<Exclude<Falta, 'para'>>
  }

  despachar(this: Envio<never>) {
    return `${this.#dados.de} -> ${this.#dados.para}`
  }
}

console.log(new Envio().de('Recife').para('Natal').despachar())
```

O resultado:

```text saída
Recife -> Natal
```

Aqui o tipo guarda o que **ainda falta**. Cada passo tira um nome da lista.

E sem o destino:

```ts
new Envio().de('Recife').despachar()
```

O resultado:

```text saída
incompleto.ts:22:1 - error TS2684: The 'this' context of type 'Envio<"para">' is not assignable to method's 'this' of type 'Envio<never>'.
  Type '"para"' is not assignable to type 'never'.

22 new Envio().de('Recife').despachar()
   ~~~~~~~~~~~~~~~~~~~~~~~~
```

A mensagem diz o que falta: `"para"`. A conferência está no parâmetro `this` de `despachar`, que exige um `Envio` em que **nada** falte: `never`.

## Onde você encontra

| Ferramenta | O que acumula |
| --- | --- |
| Construtores de consulta, como Kysely e Drizzle | As colunas escolhidas |
| tRPC e Hono | As rotas registradas |
| Zod, com `.extend()` | Os campos do esquema |

Graças a isso, o resultado de uma consulta sai com o tipo exato das colunas pedidas.

## Antes de fazer o seu

```ramos
Preciso de um builder?
O objeto é conhecido -> Não: escreva o objeto
Há muitas opções -> Não: receba um objeto de opções
As partes vêm de lugares diferentes, em ordem -> Talvez
Estou escrevendo uma biblioteca de consultas -> Sim
```

> [!atencao] O preço é a mensagem de erro
>
> Quem errar no quinto passo vê um tipo com cinco camadas. Dê nomes aos tipos intermediários e teste as mensagens, e não só os acertos.
