> [!definicao]
>
> **npm** é o programa que baixa bibliotecas feitas por outras pessoas. **`package.json`** é a ficha do seu projeto: nome, comandos e a **lista do que ele precisa**. As peças baixadas ficam na pasta **`node_modules`**.

> [!analogia] A lista de compras da receita
>
> O caderno da Bia não guarda ovos nem leite: guarda a **lista**. Quem quiser repetir a receita leva a lista ao mercado e volta com tudo. O `package.json` é a lista, o npm é o mercado e `node_modules` é a **geladeira cheia**. Ninguém manda a geladeira pelo correio.

```animacao
lista-e-geladeira-js
```

## Começar um projeto

```bash
npm init -y > /dev/null
npm pkg set type=module
cat package.json
```

```text saída
{
  "name": "loja",
  "version": "1.0.0",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "type": "module"
}
```

Removi daqui alguns campos vazios que ele cria. O `npm init` faz perguntas; o `-y` responde "sim" a todas.

## Instalar uma biblioteca

```bash
npm install zod
npm install --save-dev vitest
```

Depois disso, três coisas mudam na pasta:

```arvore
loja/
├── package.json # a lista, com o nome e a versão
├── package-lock.json # a versão exata de cada peça
└── node_modules/ # as peças, às vezes milhares de arquivos
```

E, no seu código, o nome solto funciona: `import { z } from 'zod'`.

## Duas listas

| | `dependencies` | `devDependencies` |
| --- | --- | --- |
| Precisa dela | O programa funcionando | Quem escreve o programa |
| Exemplos | React, zod | Vitest, ESLint, TypeScript |
| Instalar | `npm install x` | `npm install -D x` |
| Em produção | Vai junto | Fica fora com `npm install --omit=dev` |

## Comandos do dia a dia

| Comando | Faz |
| --- | --- |
| `npm install` | Baixa tudo o que está na lista |
| `npm install x` | Acrescenta `x` |
| `npm uninstall x` | Tira `x` |
| `npm ls` | Mostra o que está instalado |
| `npm outdated` | Mostra o que tem versão nova |
| `npm view x` | Mostra a ficha de `x` sem instalar |

## Antes de instalar

Cada biblioteca é código de outra pessoa rodando no **seu** computador. Confira o nome letra por letra, porque há pacotes falsos com nomes parecidos. Olhe a data da última versão, a quantidade de usuários e o repositório. E pergunte: dez linhas suas resolveriam?

> [!nao] pnpm, Yarn e Bun
>
> São outros programas que leem o mesmo `package.json`. Cada um tem o seu arquivo de lock. Escolha **um** por projeto: dois juntos deixam versões diferentes em cada máquina.

> [!atencao] node_modules fora do Git
>
> Ponha `node_modules/` no arquivo `.gitignore` **antes** do primeiro commit. E, se algo estranho acontecer, apagar a pasta e rodar `npm install` de novo resolve muitos casos.
