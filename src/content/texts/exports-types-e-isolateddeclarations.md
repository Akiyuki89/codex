> [!definicao]
>
> O campo **`exports`** do `package.json` é a lista de **portas** de um pacote: por onde se entra e o que se encontra. **`isolatedDeclarations`** é uma opção que obriga a escrever o tipo do que sai por essas portas, para que a ficha `.d.ts` possa ser gerada **lendo um arquivo só**.

> [!analogia] A portaria e o balcão de fichas
>
> O prédio tem **portas numeradas**. Por elas se entra; pela janela, não. E, no balcão, cada funcionário imprime a ficha do **próprio setor**. Se a ficha diz "ver com o setor ao lado", ele precisa esperar o outro. Se cada setor escreve a ficha **completa**, todos imprimem ao mesmo tempo.

```animacao
portas-e-fichas-ts
```

## Duas portas

```json
{
  "name": "medidas",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "./volume": {
      "types": "./dist/volume.d.ts",
      "default": "./dist/volume.js"
    }
  }
}
```

```ts portas.ts
import { emGramas } from 'medidas'
import { emLitros } from 'medidas/volume'

console.log(emGramas(2), emLitros(500))
```

O resultado:

```text saída
2000 0.5
```

## Pela janela, não

```ts janela.ts
import { segredo } from 'medidas/dist/interno.js'

console.log(segredo)
```

O resultado:

```text saída
janela.ts:1:25 - error TS2307: Cannot find module 'medidas/dist/interno.js' or its corresponding type declarations.

1 import { segredo } from 'medidas/dist/interno.js'
                          ~~~~~~~~~~~~~~~~~~~~~~~~~
```

O arquivo existe, mas não está na lista. O Node recusa do mesmo jeito. Isso dá liberdade ao autor: o que não tem porta pode mudar sem quebrar ninguém.

## A ordem importa

Dentro de cada porta, as condições são lidas **de cima para baixo**, e vence a primeira que servir. Ponha **`types` sempre no alto**.

| Condição | Quem usa |
| --- | --- |
| `types` | O TypeScript |
| `import` | Quem escreveu `import` |
| `require` | Quem escreveu `require` |
| `node`, `browser` | Ambientes específicos |
| `default` | Todos os outros. Vem no fim |

Um campo `"types"` solto, na raiz do `package.json`, ainda é lido quando **não há** `exports`.

## isolatedDeclarations

Para escrever o `.d.ts` de uma função sem tipo de retorno, é preciso **descobrir** o tipo, e isso pode levar a outros arquivos. Com a opção ligada, o que é exportado precisa vir escrito:

```ts calculo.ts
import { emGramas } from 'medidas'

export function pesar(kg: number) {
  return emGramas(kg)
}

export const TAXA = 4

function interna(x: number) {
  return x * 2
}
```

```bash
npx tsc --declaration --isolatedDeclarations --outDir saida calculo.ts
```

```text saída
calculo.ts:4:10 - error TS9013: Expression type can't be inferred with --isolatedDeclarations.

4   return emGramas(kg)
           ~~~~~~~~~~~~

  calculo.ts:3:17 - Add a return type to the function declaration.
    3 export function pesar(kg: number) {
                      ~~~~~

  calculo.ts:4:10 - Add satisfies and a type assertion to this expression (satisfies T as T) to make the type explicit.
    4   return emGramas(kg)
               ~~~~~~~~~~~~
```

Só `pesar` foi acusada. `TAXA` tem um valor que já diz o tipo, e `interna` não é exportada. O conserto é anotar `: number`.

| | Sem a opção | Com a opção |
| --- | --- | --- |
| Quem gera o `.d.ts` | Só o `tsc`, com o projeto todo | Qualquer ferramenta, um arquivo por vez |
| Velocidade em projetos grandes | Um depende do outro | Todos ao mesmo tempo |
| Trabalho para quem escreve | Nenhum | Anotar o que é exportado |

Ferramentas como o oxc e o SWC usam isso para gerar fichas sem chamar o `tsc`.

## Preciso disso?

```ramos
Vale ligar isolatedDeclarations?
Aplicativo comum -> Não
Biblioteca pequena -> Opcional
Monorepo com muitos pacotes e build lento -> Sim
Quero que a parte pública seja sempre explícita -> Sim
```

> [!atencao] exports muda a vida de quem já usava
>
> Ao acrescentar `exports` a um pacote antigo, todas as importações "pela janela" param de funcionar. Trate como uma mudança grande de versão.
