> [!definicao]
>
> Um **contêiner de dependências** é um objeto que sabe **criar as peças** do sistema e entregá-las a quem precisa. **Tipado**, ele também sabe **o tipo** de cada uma e recusa pedidos por peças que não existem.

> [!analogia] O almoxarife
>
> O almoxarife tem um caderno de **receitas**: "relógio: pegue na caixa 3. Recibo: monte com **um relógio** e **uma caneta**". Você pede o recibo. Ele vê o que falta, busca, monta e entrega pronto. E guarda, para o próximo que pedir. Se pedir algo que não está no caderno, ele diz **na hora**.

```animacao
caderno-do-almoxarife-ts
```

## A montagem à mão

Antes do contêiner, veja o que ele substitui:

```ts amao.ts
const relogio = { hora: () => 14 }
const registro = { anotar: (texto: string) => console.log(`[${relogio.hora()}h] ${texto}`) }
const despacho = { enviar: (codigo: string) => registro.anotar(`enviou ${codigo}`) }

despacho.enviar('A1')
```

O resultado:

```text saída
[14h] enviou A1
```

Três linhas, sem ferramenta nenhuma e com todos os tipos. Até umas vinte peças, **isso é o melhor**.

## O contêiner

```ts conteiner.ts
class Conteiner<Pecas extends object = {}> {
  #receitas = new Map<PropertyKey, (pecas: never) => unknown>()
  #prontas = new Map<PropertyKey, unknown>()

  registrar<Nome extends string, Peca>(nome: Nome, receita: (pecas: Pecas) => Peca) {
    this.#receitas.set(nome, receita)
    return this as unknown as Conteiner<Pecas & Record<Nome, Peca>>
  }

  pegar<Nome extends keyof Pecas>(nome: Nome): Pecas[Nome] {
    if (!this.#prontas.has(nome)) {
      const receita = this.#receitas.get(nome)
      if (!receita) throw new Error(`sem receita para ${String(nome)}`)
      this.#prontas.set(nome, receita(this.#todas() as never))
    }
    return this.#prontas.get(nome) as Pecas[Nome]
  }

  #todas() {
    return new Proxy({}, { get: (_, nome) => this.pegar(nome as keyof Pecas) })
  }
}

const galpao = new Conteiner()
  .registrar('relogio', () => {
    console.log('criando o relógio')
    return { hora: () => 14 }
  })
  .registrar('registro', ({ relogio }) => ({
    anotar: (texto: string) => console.log(`[${relogio.hora()}h] ${texto}`),
  }))
  .registrar('despacho', ({ registro }) => ({
    enviar: (codigo: string) => registro.anotar(`enviou ${codigo}`),
  }))

const despacho = galpao.pegar('despacho')
despacho.enviar('A1')
galpao.pegar('registro').anotar('fim do dia')
```

O resultado:

```text saída
criando o relógio
[14h] enviou A1
[14h] fim do dia
```

Três coisas aconteceram:

- **Só criou o que foi pedido**, e na ordem certa: despacho, registro, relógio.
- **Criou uma vez só.** "criando o relógio" apareceu uma vez, para dois usos.
- **Cada receita conhece as anteriores**, com tipo: `relogio.hora()` foi conferido.

## Os pedidos errados

```ts
galpao.pegar('despaxo')
```

O resultado:

```text saída
errado.ts:36:14 - error TS2345: Argument of type '"despaxo"' is not assignable to parameter of type '"despacho" | "registro" | "relogio"'.

36 galpao.pegar('despaxo')
                ~~~~~~~~~
```

E uma receita que pedisse uma peça ainda **não registrada** também não compilaria. A ordem de registro vira a ordem permitida, e círculos ficam impossíveis.

## Comparando os caminhos

| | À mão | Contêiner tipado | Contêiner com decoradores |
| --- | --- | --- | --- |
| Erro de peça faltando | Ao compilar | Ao compilar | Ao **rodar** |
| Precisa de opções especiais | Não | Não | `experimentalDecorators` e metadados |
| Vê-se a montagem inteira | Sim, em um arquivo | Sim | Espalhada pelas classes |
| Exemplos | Este artigo | Awilix, typed-inject | NestJS, InversifyJS |

**Quando mudar**

```fluxo
Poucas peças | Monte à mão
O arquivo de montagem passou de cem linhas | Divida por assunto
Peças com vida por pedido ou por usuário | Um contêiner começa a ajudar
O framework já traz um | Use o dele
```

> [!atencao] Não passe o contêiner para dentro das classes
>
> Uma classe que recebe o contêiner e pede o que quer esconde do que depende. Entregue as **peças** a ela, e não o almoxarife.
