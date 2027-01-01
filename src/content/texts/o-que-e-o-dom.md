> [!definicao]
>
> **DOM** (*Document Object Model*) é a página **transformada em objetos**. O navegador lê o texto do HTML e cria um objeto para cada etiqueta, pendurados uns nos outros como uma árvore. O JavaScript mexe nesses objetos, e a tela acompanha.

> [!analogia] A planta e a casa
>
> O HTML é a **planta** no papel. O navegador constrói a **casa**. Quando você pinta uma parede, pinta a casa, e não o papel. Se demolir e construir de novo a partir da planta (recarregar a página), a tinta some.

```animacao
planta-e-casa-js
```

## Ver acontecer

```html pagina.html
<h1 id="titulo">Sorveteria</h1>
<ul>
  <li>uva</li>
  <li>coco</li>
</ul>

<script>
  const titulo = document.getElementById('titulo')
  console.log(titulo.textContent)

  titulo.textContent = 'Sorveteria da Bia'
  console.log(titulo.textContent)
  console.log(document.querySelectorAll('li').length, 'sabores')
</script>
```

O resultado:

```text saída
Sorveteria
Sorveteria da Bia
2 sabores
```

O título mudou na tela. O arquivo `pagina.html` continua dizendo só "Sorveteria".

## A árvore

```arvore
document
└── html
    ├── head
    └── body
        ├── h1 # "Sorveteria da Bia"
        └── ul
            ├── li # "uva"
            └── li # "coco"
```

Quem está dentro é **filho**. Quem contém é **pai**. Os dois `li` são **irmãos**.

## O navegador conserta o que você escreveu

```html torto.html
<p>um
<p>dois
<script>
  console.log(document.body.firstElementChild.outerHTML.replace('\n', ''))
  console.log(document.querySelectorAll('p').length)
  console.log(document.head !== null)
</script>
```

O resultado:

```text saída
<p>um</p>
2
true
```

Faltou fechar os parágrafos, e nem havia `<head>`. O DOM saiu completo assim mesmo. Por isso a aba **Elements** do navegador, que mostra o DOM, pode ser diferente do seu arquivo.

## Três coisas parecidas

| | É |
| --- | --- |
| HTML | O texto que chegou pela rede |
| DOM | Os objetos criados a partir dele |
| Tela | O desenho feito a partir do DOM e do CSS |

> [!nao] Não é só HTML
>
> O DOM é uma combinação entre navegadores, e não faz parte da linguagem. No Node.js não existe `document`. Lá, o JavaScript é o mesmo, e a casa não foi construída.

> [!atencao] O script correu antes da casa
>
> Se o `<script>` está no topo e procura um elemento mais abaixo, recebe `null`: aquela parte ainda não foi construída. Use `defer` ou `type="module"` no script.
