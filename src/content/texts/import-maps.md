> [!definicao]
>
> No navegador, `import x from './x.js'` funciona porque diz o **caminho**. Já `import x from 'sabores'` é um **nome solto**, e ele não sabe onde procurar. O **import map** é a lista que liga cada nome a um endereço.

> [!analogia] A agenda de telefones
>
> Você diz ao telefone "ligar para a **Ana**". Ele só consegue porque há uma **agenda**: Ana, tal número. Sem agenda, teria de ditar o número toda vez. Se a Ana troca de número, você muda **em um lugar só**.

```animacao
agenda-de-telefones-js
```

## Sem o mapa

```js biblioteca/sabores.js
export const listar = () => ['uva', 'coco']
```

```html sem.html
<script type="module">
  import { listar } from 'sabores'
  console.log(listar())
</script>
```

O resultado:

```text saída
[erro] Uncaught TypeError: Failed to resolve module specifier "sabores". Relative references must start with either "/", "./", or "../".
```

## Com o mapa

```html com.html
<script type="importmap">
  {
    "imports": {
      "sabores": "./biblioteca/sabores.js",
      "@bia/": "./biblioteca/"
    }
  }
</script>

<script type="module">
  import { listar } from 'sabores'
  import { listar as outra } from '@bia/sabores.js'

  console.log(listar(), listar === outra)
</script>
```

O resultado:

```text saída
[uva, coco] true
```

O segundo nome termina em **barra**: vale para tudo que houver dentro daquela pasta.

## Apontar para uma biblioteca da internet

```html
<script type="importmap">
  { "imports": { "three": "https://cdn.exemplo.com/three@0.180.0/three.module.js" } }
</script>
```

Escreva sempre a **versão**. Sem ela, a página recebe a mais nova no dia em que sair, e pode quebrar sem você mexer em nada.

## Mapa ou bundler?

| | Import map | Bundler |
| --- | --- | --- |
| Instalar algo | Não | Sim |
| Junta e encolhe os arquivos | Não | Sim |
| Aceita TypeScript e JSX | Não | Sim |
| Bom para | Páginas pequenas, protótipos, aulas | Aplicações |

Com cinquenta arquivos, o navegador precisa descobrir e buscar todos, e a abertura fica lenta. Aí o bundler compensa.

> [!nao] O Node.js tem o seu
>
> No Node.js o import map não existe. Lá, os nomes soltos são procurados na pasta `node_modules`, e apelidos próprios vão no campo `imports` do `package.json`, sempre começando com `#`.

> [!atencao] A ordem importa
>
> O mapa precisa aparecer **antes** de qualquer módulo que use os nomes. E o conteúdo é JSON de verdade: aspas duplas, sem comentário e sem vírgula no fim. Uma vírgula sobrando invalida a lista inteira.
