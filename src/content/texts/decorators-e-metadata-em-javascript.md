> [!definicao]
>
> Um **decorator** ("decorador") é uma **função aplicada com `@`** a uma classe ou a um membro dela. Ele recebe o método original e pode devolver outro no lugar, com algo a mais. **Metadata** são anotações que os decorators deixam na classe, para outro código consultar.

> [!analogia] O papel de presente
>
> O sorvete já está pronto. Na saída há uma mesa com embalagens: uma põe **fita**, outra põe **gelo seco**, outra só cola uma **etiqueta** "entregar até as 15h". O sorvete é o mesmo. A embalagem acrescenta algo **em volta**. E a etiqueta não muda nada no produto: serve para o entregador ler depois. Essa etiqueta é a metadata.

```animacao
mesa-de-embalagens-js
```

## Antes de tudo: ainda precisa de tradução

O navegador e o Node.js **não entendem** a arroba. O código abaixo passa primeiro pelo esbuild, que o converte em JavaScript comum:

```bash
esbuild pedido.ts --target=es2022 | node --input-type=module
```

Sem isso, o resultado é este:

```js direto.js
const igual = (metodo) => metodo

class Pedido {
  @igual total() {}
}
```

O resultado:

```text saída
SyntaxError: Invalid or unexpected token
```

## Um decorator de método

```ts pedido.ts
function logar(metodo, contexto) {
  return function (...args) {
    console.log(`→ ${contexto.name}(${args.join(', ')})`)
    const resultado = metodo.call(this, ...args)
    console.log(`← ${resultado}`)
    return resultado
  }
}

class Pedido {
  preco = 8

  @logar
  total(bolas) {
    return bolas * this.preco
  }
}

new Pedido().total(3)
```

O resultado:

```text saída
→ total(3)
← 24
```

`logar` recebeu o `total` original e devolveu **outro** no lugar, que avisa antes e depois. É uma [função de ordem superior](/conceitos/funcoes-de-ordem-superior) com uma escrita especial.

O `contexto` traz informações do que está sendo decorado: `kind` (método, campo, getter, classe), `name`, `static`, `private` e `metadata`.

## Com opções

Quando há parênteses, `@limitar(3)` **chama** uma função que devolve o decorator:

```ts limite.ts
const limitar = (maximo) => (metodo, { name }) => {
  return function (n) {
    if (n > maximo) return `${name}: no máximo ${maximo}`
    return metodo.call(this, n)
  }
}

class Balcao {
  @limitar(3)
  servir(bolas) {
    return `servindo ${bolas}`
  }
}

const b = new Balcao()
console.log(b.servir(2))
console.log(b.servir(9))
```

O resultado:

```text saída
servindo 2
servir: no máximo 3
```

Com vários, um sobre o outro, o **de baixo** embrulha primeiro. É a mesma ordem de `a(b(metodo))`.

## Metadata: deixar etiquetas

```ts etiquetas.ts
Symbol.metadata ??= Symbol('Symbol.metadata')

const rota = (caminho) => (metodo, contexto) => {
  contexto.metadata.rotas ??= {}
  contexto.metadata.rotas[caminho] = contexto.name
}

class Loja {
  @rota('/sabores') listar() {
    return ['uva', 'coco']
  }
  @rota('/fila') verFila() {
    return ['Ana']
  }
}

const { rotas } = Loja[Symbol.metadata]
console.log({ ...rotas })

const loja = new Loja()
console.log(loja[rotas['/sabores']]())
```

O resultado:

```text saída
{ '/sabores': 'listar', '/fila': 'verFila' }
[ 'uva', 'coco' ]
```

`rota` não mudou método nenhum: não devolveu nada. Só anotou. Depois, um roteador lê as anotações e descobre quem chamar. Frameworks como o Nest e o Angular trabalham com essa ideia, embora usem uma versão **mais antiga** dos decorators.

A primeira linha existe porque `Symbol.metadata` também não chegou ao Node.js.

## Duas versões com a mesma cara

| | Padrão novo | Antigo do TypeScript |
| --- | --- | --- |
| Como ligar | Nada, no TypeScript 5 em diante | `experimentalDecorators: true` |
| O que a função recebe | `(valor, contexto)` | `(alvo, nome, descritor)` |
| Decora parâmetros | Não | Sim |
| Quem usa | Lit, MobX 6, bibliotecas novas | Angular, Nest, TypeORM |

Um decorator escrito para uma versão **não funciona** na outra. Siga a documentação do framework.

> [!nao] O estado da proposta
>
> Conferido na lista do comitê TC39 em 1º de janeiro de 2027: decorators e metadata estão no **estágio 2.7**. Eles tinham chegado ao estágio 3, e voltaram um degrau em maio de 2026. A escrita pode ainda mudar em detalhes.

> [!atencao] A arroba esconde trabalho
>
> `@logar @limitar(3) @salvar` em cima de um método de uma linha faz quem lê procurar em quatro arquivos o que acontece. Para um caso só, uma função comum em volta é mais clara: `const totalComLog = logar(total)`.
