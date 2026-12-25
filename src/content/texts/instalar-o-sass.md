> [!analogia] O tradutor de plantão
>
> Compilar uma vez é mandar um texto para o tradutor. O `--watch` é deixá-lo sentado ao seu lado: cada linha que você muda já sai traduzida.

## 1. Instalar

Com o Node.js instalado, dentro da pasta do projeto:

```bash
npm install --save-dev sass
npx sass --version
```

> [!atencao] Global ou no projeto?
>
> `npm install -g sass` também funciona, mas cada pessoa do time acaba com uma versão diferente. No `package.json`, todos usam a mesma.

## 2. Compilar

```bash
npx sass estilos.scss estilos.css       # um arquivo
npx sass src/styles:dist/css            # uma pasta inteira
npx sass --watch src/styles:dist/css    # recompila quando algo muda
```

No HTML, ligue sempre o **CSS gerado**, nunca o `.scss`:

```html
<link rel="stylesheet" href="dist/css/main.css">
```

## 3. Guardar os comandos

```json package.json
{
  "scripts": {
    "css": "sass src/styles:dist/css",
    "css:watch": "sass --watch src/styles:dist/css",
    "css:prod": "sass --style=compressed --no-source-map src/styles:dist/css"
  }
}
```

## Opções que você vai usar

| Opção | Para quê |
| --- | --- |
| `--watch` | Recompila a cada mudança |
| `--style=compressed` | CSS minificado, para produção |
| `--no-source-map` | Não cria o arquivo `.css.map` |
| `--load-path=pasta` | Outra pasta onde procurar os arquivos do `@use` |
| `--quiet-deps` | Esconde avisos que vêm de bibliotecas |
| `--fatal-deprecation=import` | Transforma um aviso de recurso antigo em erro |

> [!dominio] Source map
>
> O `.css.map` liga cada regra do CSS à linha do `.scss`. É ele que faz o DevTools mostrar `_botao.scss:12` em vez de uma linha perdida do arquivo gerado.
