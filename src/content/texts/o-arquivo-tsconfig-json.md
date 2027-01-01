> [!definicao]
>
> O **tsconfig.json** é um arquivo de texto, na raiz do projeto, com as regras do compilador: quais arquivos ler, com que rigor conferir e onde pôr o resultado. Ao rodar `npx tsc`, ele é procurado na pasta atual e, se não estiver ali, nas de cima.

> [!analogia] O quadro de regras na parede
>
> Ao lado da porta do galpão há um **quadro**: "conferir só o corredor A", "não aceitar caixa sem peso", "as conferidas vão para a prateleira da direita". Qualquer conferente que chegue lê o quadro e trabalha do mesmo jeito. Sem o quadro, cada um inventaria o seu.

```animacao
quadro-de-regras-ts
```

## Um tsconfig pequeno e completo

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true
  },
  "include": ["src"]
}
```

| Linha | O que pede |
| --- | --- |
| `target` | Até que ano de JavaScript o resultado pode usar |
| `module` | Qual sistema de módulos será usado |
| `rootDir` | Onde começa o seu código |
| `outDir` | Em que pasta pôr o JavaScript gerado |
| `strict` | Conferir com rigor |
| `include` | Quais arquivos ler |

## Ele em ação

Com um arquivo em `src`:

```ts src/principal.ts
const cidade: string = 'Recife'

console.log('Destino:', cidade)
```

```bash
npx tsc
```

Não aparece nada: no terminal, silêncio é sucesso. O resultado foi para `dist`:

```text saída
dist:
principal.js

src:
principal.ts
Destino: Recife
```

## Não cite o arquivo junto com o tsconfig

Este é um erro comum. Se existe um `tsconfig.json`, o comando com nome de arquivo é recusado:

```bash
npx tsc src/principal.ts
```

```text saída
error TS5112: tsconfig.json is present but will not be loaded if files are specified on commandline. Use '--ignoreConfig' to skip this error.
```

Até a versão 5, ele aceitava e **ignorava o quadro em silêncio**. Agora ele prefere avisar. O certo é `npx tsc`, sem mais nada.

## Aproveitar uma configuração

Um segundo arquivo pode herdar do primeiro e mudar só uma parte. É comum para testes:

```json tsconfig.teste.json
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "noEmit": true },
  "include": ["src", "testes"]
}
```

Para usá-lo, aponte com `-p`: `npx tsc -p tsconfig.teste.json`.

Na dúvida sobre o que vale no fim das contas, peça a configuração final:

```bash
npx tsc -p tsconfig.teste.json --showConfig
```

```text saída
{
    "compilerOptions": {
        "module": "nodenext",
        "noEmit": true,
        "outDir": "./dist",
        "rootDir": "./src",
        "strict": true,
        "target": "es2024",
        "moduleResolution": "nodenext",
        "moduleDetection": "force"
    },
    "files": [
        "./src/principal.ts"
    ],
    "include": [
        "src",
        "testes"
    ],
    "exclude": [
        "./dist"
    ]
}
```

## Comentários são permitidos

Em JSON comum, não existe comentário. No `tsconfig.json`, existe: `//` funciona, e a vírgula depois do último item também. O arquivo criado por `npx tsc --init` vem cheio deles, explicando cada linha.

## O que ele não faz

| Assunto | Onde se resolve |
| --- | --- |
| Instalar bibliotecas | `package.json` |
| Juntar tudo em um arquivo só | Vite, esbuild e similares |
| Padrão de espaços e aspas | Prettier |

> [!atencao] Copiar o tsconfig da internet
>
> Muitos têm trinta linhas, escritas para outro projeto e outra época. Comece com o que o `npx tsc --init` gera ou com o exemplo acima. Acrescente uma opção quando souber **qual problema** ela resolve.
