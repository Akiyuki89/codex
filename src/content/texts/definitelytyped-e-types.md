> [!definicao]
>
> **DefinitelyTyped** é um grande repositório público com arquivos `.d.ts` de bibliotecas feitas em JavaScript. Cada um é publicado no npm com o prefixo **`@types/`**: os tipos do `node` estão em `@types/node`.

> [!analogia] A biblioteca de manuais traduzidos
>
> Voluntários do mundo todo escrevem manuais para produtos que vieram sem. Ficam em uma sala só, em ordem. Você comprou uma balança sem manual? Procure "balança" na sala. O manual **não foi feito pelo fabricante**, mas foi lido e corrigido por muita gente.

```animacao
sala-dos-manuais-ts
```

## Instalar

```bash
npm install lodash
npm install --save-dev @types/lodash
```

O primeiro é a biblioteca, que vai para o servidor. O segundo é só para a conferência, e por isso fica entre as dependências de desenvolvimento.

Pacotes com escopo trocam a barra por dois sublinhados: `@babel/core` vira `@types/babel__core`.

## Com import, é automático

Aqui há um pacote de exemplo `balanca`, sem tipos, e o seu `@types/balanca`:

```ts usa.ts
import { pesar } from 'balanca'

const peso = pesar('A1')
//    ^?
console.log(peso)
```

O resultado:

```text saída
const peso: number
4
```

O conferente não achou tipos no pacote e foi olhar em `@types`. Você não configurou nada.

## Nomes globais precisam de aviso

`process`, no Node, e `describe`, nos testes, não são importados. Existem soltos. Mesmo com `@types/node` instalado:

```ts global.ts
console.log(typeof process.pid)
```

O resultado:

```text saída
global.ts:1:20 - error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig.

1 console.log(typeof process.pid)
                     ~~~~~~~
```

```json
{
  "compilerOptions": {
    "types": ["node"]
  }
}
```

O resultado:

```text saída
number
```

Isso **mudou no TypeScript 6**. Até a versão 5, todos os pacotes `@types` instalados entravam sozinhos. Agora a lista começa **vazia**, e você diz o que quer. Ganha-se velocidade, e um nome global de teste não aparece mais no meio do código do servidor. Se um projeto antigo ganhou dezenas de erros `Cannot find name` ao atualizar, é isto.

## As versões

| Parte do número | O que quer dizer |
| --- | --- |
| `@types/balanca` **4.17**.x | Descreve a `balanca` 4.17 |
| O último número | Correções só nos tipos |

Mantenha os dois primeiros números iguais aos da biblioteca. Em `@types/node`, acompanhe a versão do **seu** Node: com os tipos do 26 e um servidor no 22, o conferente aprova funções que lá não existem.

## Precisa de @types?

```ramos
O editor mostra os tipos da biblioteca?
Sim, e não há @types instalado -> Ela traz os próprios
Não, e existe @types no npm -> Instale
Não, e não existe -> Escreva um .d.ts pequeno
Sim, mas há um @types instalado também -> Talvez seja resto: confira se dá para remover
```

Na página do npm, um selo **TS** ao lado do nome indica tipos próprios, e um selo **DT** indica que existem em DefinitelyTyped.

> [!nao] Dá para contribuir
>
> Achou um tipo errado? O repositório aceita correções. Cada pacote tem uma lista de responsáveis, e mudanças pequenas costumam ser revisadas em poucos dias.

> [!atencao] Não instale @types por garantia
>
> Alguns pacotes `@types` são avisos vazios, que dizem "a biblioteca já traz os tipos". Um `@types` velho ao lado de uma biblioteca nova só confunde quem for ler o projeto.
