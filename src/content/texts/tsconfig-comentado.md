> [!definicao]
>
> O **tsconfig.json** é o arquivo que diz ao conferente **o que** olhar e **com que rigor**. Aqui está um modelo comentado para copiar, com o motivo de cada linha.

> [!analogia] O painel do caminhão
>
> Cheio de botões, assusta. Mas eles vêm em **grupos**: luz, freio, temperatura, rádio. Para sair da garagem, você usa **quatro** ou cinco. O resto fica como veio de fábrica, e a fábrica hoje escolhe bem.

```animacao
botoes-do-painel-ts
```

## O modelo

```json tsconfig.json
{
  "compilerOptions": {
    // PROTEÇÃO
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,

    // MÓDULOS
    "module": "nodenext",
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "resolveJsonModule": true,

    // AMBIENTE
    "target": "es2024",
    "lib": ["es2024"],
    "types": ["node"],

    // SAÍDA
    "rootDir": "src",
    "outDir": "dist",
    "sourceMap": true,

    // VELOCIDADE
    "skipLibCheck": true,
    "incremental": true
  },
  "include": ["src"]
}
```

O resultado:

```text saída
taxa.js
taxa.js.map
```

Comentários são permitidos nesse arquivo, embora termine em `.json`.

## Proteção

| Opção | Evita |
| --- | --- |
| `strict` | O pacote principal. Já vem ligado desde o 6; escrever deixa claro para quem usa versões antigas |
| `noUncheckedIndexedAccess` | `lista[9]` fingir que existe |
| `exactOptionalPropertyTypes` | `undefined` escrito em campo opcional |
| `noImplicitOverride` | Substituir um método sem querer |
| `noFallthroughCasesInSwitch` | Esquecer o `break` |

Com o [typescript-eslint](/conceitos/typescript-eslint), deixe `noUnusedLocals` para ele: um aviso enquanto se digita incomoda menos que um erro de compilação.

## Módulos

| Opção | Para |
| --- | --- |
| `module` | `nodenext` para o Node, `esnext` com `moduleResolution: bundler` para empacotadores |
| `verbatimModuleSyntax` | Exigir `import type` |
| `moduleDetection: force` | Tratar todo arquivo como módulo |
| `resolveJsonModule` | Importar `.json` com tipo. No 7, já vem ligado com `nodenext` e `bundler` |

## Ambiente

`target` é a versão do JavaScript que **sai**. `lib` é o que o conferente acredita que **existe** ao rodar. `types` são os pacotes de nomes globais. Desde o TypeScript 6, `types` começa **vazio**, e `process` só existe se você pedir `node`.

## Ajustes por projeto

**Página com Vite:** quem gera o JavaScript é o Vite, e o `tsc` só confere.

```json tsconfig.pagina.json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "target": "es2024",
    "lib": ["es2024", "dom", "dom.iterable"],
    "types": [],
    "jsx": "react-jsx",
    "verbatimModuleSyntax": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

Em um projeto real, ponha `"vite/client"` em `types`.

**Node rodando `.ts` direto:**

```json tsconfig.direto.json
{
  "compilerOptions": {
    "module": "nodenext",
    "lib": ["es2025"],
    "types": ["node"],
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

**Biblioteca para publicar:**

```json tsconfig.biblioteca.json
{
  "compilerOptions": {
    "module": "nodenext",
    "target": "es2022",
    "lib": ["es2022"],
    "types": [],
    "rootDir": "src",
    "outDir": "dist",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "isolatedDeclarations": true,
    "stripInternal": true
  },
  "include": ["src"]
}
```

```bash
for p in pagina direto biblioteca; do npx tsc -p tsconfig.$p.json --noEmit && echo "$p: certo"; done
```

```text saída
pagina: certo
direto: certo
src/taxa.ts(1,39): error TS9013: Expression type can't be inferred with --isolatedDeclarations.
```

Repare na biblioteca: a opção `isolatedDeclarations` cobrou o tipo de retorno da nossa função exportada. Era um arquivo de uma linha, e a regra já trabalhou.

## O que sumiu

Estas linhas, comuns em tutoriais antigos, **dão erro** no TypeScript 7:

| Linha antiga | Agora |
| --- | --- |
| `"target": "es5"` | O mínimo é mais novo. Use o Babel se precisar |
| `"moduleResolution": "node"` | `bundler` ou `nodenext` |
| `"baseUrl": "."` | Escreva `paths` com `./` |
| `"esModuleInterop": false` | Sempre ligado |
| `"outFile"` | Use um empacotador |
| `"downlevelIteration"` | Não é mais necessária |

E estas ficaram desnecessárias: `"strict": true`, `"esModuleInterop": true`, `"forceConsistentCasingInFileNames": true`. Não atrapalham.

## Ver o resultado final

```bash
npx tsc --showConfig
```

Ele mostra a configuração depois de juntar tudo, inclusive o que veio de `extends`. É o primeiro comando a rodar quando uma opção "não funciona".

> [!atencao] Não copie um tsconfig de quarenta linhas
>
> Cada opção deve ter um motivo que alguém da equipe saiba dizer. Comece com `npx tsc --init`, tire o que não entende e acrescente quando precisar.
