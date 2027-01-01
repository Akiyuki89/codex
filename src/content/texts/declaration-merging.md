> [!definicao]
>
> **Junção de declarações** é o TypeScript somando duas declarações de mesmo nome. O caso principal é a `interface`: declarada duas vezes, fica com os campos das duas.

> [!analogia] A folha grampeada
>
> O formulário da transportadora tem nome, rua e peso. O Téo precisa anotar também "doca". Ele não refaz o formulário dos outros: **grampeia uma folha** com o campo novo. Dali em diante, quem abre o formulário vê tudo junto.

```animacao
folha-grampeada-ts
```

## Somando

```ts soma.ts
interface Remessa {
  cliente: string
}

interface Remessa {
  doca: number
}

const remessa: Remessa = { cliente: 'Lia', doca: 3 }
console.log(remessa)
```

O resultado:

```text saída
{ cliente: 'Lia', doca: 3 }
```

Dentro do seu próprio código, isso quase nunca é desejável: fica mais claro declarar uma vez. O recurso existe para completar tipos **que não são seus**.

## O uso de verdade: completar o que é dos outros

Um script de estatísticas pendura uma função na janela do navegador. O TypeScript não a conhece:

```ts sem.ts
window.registrarVisita('home')
```

O resultado:

```text saída
sem.ts:1:8 - error TS2339: Property 'registrarVisita' does not exist on type 'Window & typeof globalThis'.

1 window.registrarVisita('home')
         ~~~~~~~~~~~~~~~
```

A `Window` é uma interface. Então dá para grampear:

```ts com.ts
declare global {
  interface Window {
    registrarVisita(pagina: string): void
  }
}

window.registrarVisita('home')

export {}
```

O resultado:

```text saída
nenhum erro
```

`declare global` quer dizer "isto vale para o projeto todo". O `export {}` transforma o arquivo em módulo, que é onde `declare global` é permitido.

O mesmo caminho serve para acrescentar um campo ao pedido do Express ou a uma configuração de biblioteca.

## Conflito é erro

```ts conflito.ts
interface Remessa {
  peso: number
}

interface Remessa {
  peso: string
}
```

O resultado:

```text saída
conflito.ts:6:3 - error TS2717: Subsequent property declarations must have the same type.  Property 'peso' must be of type 'number', but here has type 'string'.

6   peso: string
    ~~~~

  conflito.ts:2:3 - 'peso' was also declared here.
    2   peso: number
        ~~~~
```

Grampear acrescenta. Não corrige o que já estava escrito.

Para **funções** com o mesmo nome, a regra é outra: elas se acumulam como versões diferentes da mesma função (sobrecargas), e a declaração mais nova é tentada primeiro.

## Quem se junta com quem

| Declarações | Juntam? |
| --- | --- |
| `interface` + `interface` | Sim |
| `namespace` + `namespace` | Sim |
| `class` + `interface` | Sim: a interface acrescenta campos ao tipo da classe |
| `enum` + `enum` | Sim, com valores explícitos no segundo |
| `type` + `type` | Não, é erro |
| `class` + `class` | Não, é erro |

O caso `class` + `interface` pede cuidado: a interface diz que o campo existe, mas **ninguém o cria**.

## Por que entre arquivos não mistura

Um arquivo com `import` ou `export` é um módulo, e os nomes dele são só dele. Duas interfaces `Remessa` em dois módulos são **coisas diferentes**. Sem essa regra, qualquer nome repetido no projeto viraria confusão.

**Quero acrescentar um campo a um tipo que não é meu**

```fluxo
É da página ou do JavaScript? | declare global
É de uma biblioteca? | declare module com o nome dela
É meu? | Edite a declaração original
```

> [!atencao] Um nome comum pode colidir
>
> Em um arquivo **sem** `import` nem `export`, criar `interface Event` ou `interface Request` soma campos à do navegador. Os erros que surgem são muito estranhos. Use nomes próprios e deixe o arquivo como módulo.
