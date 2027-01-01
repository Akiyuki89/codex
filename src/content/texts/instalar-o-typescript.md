> [!definicao]
>
> O **TypeScript** é um pacote, baixado com o **npm**, o gerenciador que vem com o Node.js. Ele traz o comando `tsc`, o compilador. Você instala uma vez por projeto, e não uma vez por computador.

> [!analogia] Contratar o conferente para este galpão
>
> O Téo tem dois galpões. No antigo trabalha um conferente que conhece as regras de 2023. No novo, um que aprendeu as de hoje. Se houvesse **um só para os dois**, uma mudança de regra pararia o galpão antigo. Por isso cada galpão contrata o seu.

```animacao
um-conferente-por-galpao-ts
```

## Antes: o Node.js

Baixe o Node.js em `nodejs.org`, na versão marcada como LTS. Depois confira no terminal:

```bash
node --version
npm --version
```

Se aparecerem dois números de versão, está pronto.

## Os passos

**1. Crie a pasta e o arquivo do projeto.**

```bash
mkdir deposito
cd deposito
npm init -y
```

O `npm init -y` cria o `package.json`, a ficha do projeto. O `-y` responde "sim" a todas as perguntas.

**2. Instale o TypeScript.**

```bash
npm install --save-dev typescript
```

O `--save-dev` anota que ele só é usado **enquanto se programa**. Quem usa o seu site não precisa baixá-lo.

Agora o `package.json` tem esta linha nova:

```text saída
  "devDependencies": {
    "typescript": "^7.1.2"
  }
```

**3. Confira.**

```bash
npx tsc --version
```

```text saída
Version 7.1.2
```

O `npx` procura o programa **dentro do projeto** e o executa.

**4. Crie a configuração.**

```bash
npx tsc --init
```

```text saída

Created a new tsconfig.json

You can learn more at https://aka.ms/tsconfig
```

O `tsconfig.json` guarda as regras do conferente. A pasta agora tem:

```text saída
node_modules
package-lock.json
package.json
tsconfig.json
```

**5. Separe uma pasta para o código.**

```bash
mkdir src
```

É um costume: o que você escreve fica em `src`, longe dos arquivos de configuração.

## Se o programa vai rodar no Node.js

Para usar recursos como arquivos e `process`, o TypeScript precisa conhecer o Node.js. Essa descrição vem em outro pacote:

```bash
npm install --save-dev @types/node
```

E é preciso citá-lo no `tsconfig.json`, na linha `types`:

```json
"types": ["node"]
```

Sem essa linha, o conferente responde que não conhece `process`. Até a versão 5 ela não era necessária, e por isso tutoriais antigos não a mencionam.

## Atalhos no package.json

Comandos que você repete todo dia merecem um apelido, em `scripts`:

```json
"scripts": {
  "checar": "tsc --noEmit",
  "construir": "tsc"
}
```

Daí `npm run checar` confere o projeto, e `npm run construir` gera o JavaScript. Dentro de `scripts` não se escreve `npx`.

## Erros comuns na instalação

| O que aparece | O que houve | O que fazer |
| --- | --- | --- |
| `tsc: command not found` | O `tsc` está no projeto, e não no computador | Use `npx tsc` |
| `This is not the tsc command you are looking for` | O `npx` baixou um pacote antigo chamado `tsc` | Instale `typescript` no projeto e repita |
| `Cannot find name 'process'` | Faltam os tipos do Node.js | Instale `@types/node` e cite em `types` |

> [!nao] E o npm install -g?
>
> O `-g` instala para o computador inteiro. Funciona para testar, mas esconde um problema: no computador do colega a versão pode ser outra, e os erros também.

> [!atencao] Guarde a pasta certa no Git
>
> Envie `package.json`, `package-lock.json` e `tsconfig.json`. Não envie `node_modules`: ela é enorme e se refaz com `npm install`.
