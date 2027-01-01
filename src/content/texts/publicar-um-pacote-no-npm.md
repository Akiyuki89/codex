> [!definicao]
>
> **Publicar** é enviar uma cópia do seu projeto ao registro do npm. A partir daí, qualquer pessoa instala com `npm install`. O segredo está em mandar **só o necessário** e dizer claramente **por onde se entra**.

> [!analogia] Vender o pote no mercado
>
> Para pôr o sorvete da Bia no mercado, ela não manda a cozinha inteira. Manda o **pote fechado**, com **rótulo** (nome e versão) e **modo de usar**. E, antes de despachar, abre uma caixa para conferir se não foi junto o **caderno de receitas secretas**.

```animacao
pote-no-mercado-js
```

## A ficha do pacote

```json package.json
{
  "name": "@bia/dinheiro",
  "version": "1.0.0",
  "description": "Formata centavos em reais",
  "type": "module",
  "exports": "./src/index.js",
  "files": ["src"],
  "license": "MIT"
}
```

```js src/index.js
const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const emReais = (centavos) => formato.format(centavos / 100)
```

```text README.md
# @bia/dinheiro

Formata centavos em reais: `emReais(850)`.
```

| Campo | Para quê |
| --- | --- |
| `name` | Único no registro. Com `@voce/`, fica dentro do seu espaço |
| `version` | Três números; sobe a cada envio |
| `exports` | A porta de entrada; o resto fica fechado |
| `files` | O que vai na caixa |
| `license` | O que os outros podem fazer com ele |

## Abrir a caixa antes de enviar

```bash
npm pack --dry-run
```

```text saída
README.md
package.json
src/index.js
```

Mostro só os nomes. Havia também um `rascunho.txt` na pasta, e ele **não foi**, graças ao `files`. O `package.json`, o README e a licença vão sempre.

## Testar como se fosse o cliente

Gere a caixa de verdade e instale em outra pasta:

```bash
npm pack
mkdir cliente && cd cliente
npm init -y
npm install ../bia-dinheiro-1.0.0.tgz
```

```js cliente/app.js
import { emReais } from '@bia/dinheiro'

console.log(emReais(850))
```

O resultado:

```text saída
R$ 8,50
```

E quem tenta entrar por outra porta encontra o aviso:

```js cliente/porta.js
import '@bia/dinheiro/src/index.js'
```

O resultado:

```text saída
Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './src/index.js' is not defined by "exports"
```

Isso é bom: você pode mudar os arquivos de dentro sem quebrar ninguém.

## Publicar

Esta parte exige uma conta no npm e não foi executada aqui:

```bash
npm login
npm publish --access public
```

Pacotes com `@nome/` são privados por padrão, e por isso o `--access public`. Nas próximas vezes, suba o número antes: `npm version patch`, `minor` ou `major`.

> [!nao] Publicar pelo GitHub
>
> O npm aceita envios feitos direto de uma automação do GitHub, sem senha guardada, com um selo que liga o pacote ao código de origem. Chama-se *trusted publishing*, e é mais seguro do que um token no seu computador.

> [!atencao] Publicou, está publicado
>
> Você não consegue reenviar a mesma versão com outro conteúdo, e só dá para apagar em condições restritas. Saiu com defeito? Publique a correção como versão nova. Saiu com uma **senha** dentro? Troque a senha na hora: alguém já pode ter copiado.
