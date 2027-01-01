> [!definicao]
>
> O **ESLint** lê o seu código à procura de **hábitos perigosos**. O **typescript-eslint** ensina o ESLint a entender TypeScript e a usar os **tipos** para achar problemas que o `tsc` não considera erro.

> [!analogia] O fiscal e o conselheiro
>
> O conferente diz: "esta caixa **não cabe** aí". O conselheiro diz: "cabe, mas você a deixou **sem avisar ninguém**, e isso vai dar problema". Os dois olham a mesma cena. Um aponta o **impossível**, o outro, o **imprudente**.

```animacao
fiscal-e-conselheiro-ts
```

## Um código que o tsc aprova

```ts src/despacho.ts
async function salvar(codigo: string) {
  await Promise.resolve()
  if (codigo === 'X') throw new Error('disco cheio')
}

export function despachar(dados: any) {
  salvar('X')
  return dados.peso * 2
}

export function avisar(codigos: string[]) {
  codigos.forEach(async (codigo) => {
    await salvar(codigo)
  })
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "module": "esnext",
    "types": []
  },
  "include": ["src"]
}
```

O resultado:

```text saída
o tsc não viu nada
```

Há pelo menos três problemas ali.

## Instalar e configurar

```bash
npm install --save-dev eslint typescript@6 typescript-eslint
```

O `@6` é importante por enquanto: o motivo está no fim deste artigo.

```js eslint.config.js
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['eslint.config.js', 'dist'] },
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true },
    },
  },
)
```

O `projectService` liga o linter aos **tipos**, pelo mesmo tsconfig do editor.

```bash
npx eslint src
```

```text saída
src/despacho.ts
   6:34  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
   7:3  error  Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator  @typescript-eslint/no-floating-promises
   8:16  error  Unsafe member access .peso on an `any` value  @typescript-eslint/no-unsafe-member-access
  12:19  error  Promise returned in function argument where a void return was expected  @typescript-eslint/no-misused-promises
✖ 4 problems (4 errors, 0 warnings)
```

- **A promessa esquecida.** `salvar('X')` falharia, e ninguém saberia. Falta `await`.
- **O `any`**, que passou pela função inteira sem conferência.
- **A função `async` no `forEach`.** O `forEach` não espera ninguém: as falhas se perdem.

## Os conjuntos de regras

| Conjunto | Usa tipos? | Para |
| --- | --- | --- |
| `recommended` | Não | Começar, sem configuração extra |
| `recommendedTypeChecked` | Sim | A maioria dos projetos |
| `strictTypeChecked` | Sim | Equipes que já dominam o TypeScript |
| `stylisticTypeChecked` | Sim | Padronizar a escrita |

Os que usam tipos são mais **lentos**, porque precisam entender o projeto inteiro. Muita gente roda o rápido no editor e o completo no servidor de testes.

## As regras que mais salvam

| Regra | Pega |
| --- | --- |
| `no-floating-promises` | Promessa sem `await` nem `catch` |
| `no-misused-promises` | Função `async` onde ninguém espera |
| `no-unsafe-*` | `any` se espalhando |
| `switch-exhaustiveness-check` | Caso esquecido em uma união |
| `no-unnecessary-condition` | `if` que é sempre verdadeiro |

As duas últimas ficam fora do conjunto recomendado e precisam ser ligadas à parte.

## Com o TypeScript 7

O typescript-eslint conversa com o compilador por **dentro**, e o TypeScript 7 trocou essa parte toda. Veja que versão ele aceita:

```text saída
8.79.0 pede typescript >=4.8.4 <6.1.0
```

Ou seja: por enquanto, **até a versão 6**. A saída oficial é ter as duas: a 6, com o nome `typescript`, para as ferramentas, e a 7, com outro nome, para conferir depressa:

```json
{
  "devDependencies": {
    "typescript": "npm:@typescript/typescript6@^6.0.0",
    "typescript-7": "npm:typescript@^7.0.0"
  }
}
```

A execução acima foi feita assim, com a versão 6 atendendo o linter e a 7 no `tsc`. Confira a página do typescript-eslint antes de montar o seu: isso deve mudar.

## Não brigue por estilo

Espaços, aspas e quebras de linha são trabalho de um **formatador**, como o Prettier. Deixe o linter para problemas de verdade. As discussões acabam, e as listas de avisos ficam curtas o bastante para serem lidas.

> [!atencao] Muitas regras, nenhuma leitura
>
> Se o comando mostra quinhentos avisos, ninguém olha. Comece com poucas regras como **erro**, conserte tudo e só então acrescente a próxima.
