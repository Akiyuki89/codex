> [!definicao]
>
> O navegador transforma HTML e CSS em pixels passando por **etapas em ordem**: montar as árvores, **calcular** tamanhos e posições, **pintar** e **juntar** as camadas.

> [!analogia] O cartaz da loja
>
> Primeiro, a **lista** do que vai no cartaz (DOM) e as **regras** de estilo (CSSOM). Depois, com a régua, marca-se **onde** cada coisa fica (layout). Aí se **pinta** (paint). Por fim, colam-se as folhas transparentes umas sobre as outras (composição). Mudou a cor? Repinta. Mudou o **tamanho** de uma letra? Volta à régua.

```animacao
cartaz-da-loja-js
```

## As etapas

**Da rede à tela**

```fluxo
HTML e CSS | Chegam como texto
DOM e CSSOM | Duas árvores na memória
Estilo | Quais regras valem para cada elemento
Layout | Onde fica, e de que tamanho
Pintura | Cores, textos, sombras
Composição | As camadas juntas, na placa de vídeo
```

Elementos com `display: none` ficam no DOM e **não entram** no layout. Com `visibility: hidden`, entram: ocupam lugar sem aparecer.

## O CSS segura o desenho

O navegador não mostra nada enquanto o CSS do `<head>` não chega, para você não ver a página sem roupa:

```html css-lento.html
<link rel="stylesheet" href="/lento.css">
<h1>Sorveteria da Bia</h1>
```

```text saída
a primeira pintura esperou os 300 ms do CSS? true
```

## Quem segura o quê

| Recurso | Segura a leitura do HTML? | Segura o desenho? |
| --- | --- | --- |
| `<link rel="stylesheet">` | Não | Sim |
| `<script src>` comum | **Sim** | Sim, o que vem depois |
| `<script defer>`, `type="module"` | Não | Não |
| `<script async>` | Só enquanto executa | Só enquanto executa |
| Imagem | Não | Não |
| Fonte | Não | O texto pode esperar: use `font-display: swap` |

## Chegar mais cedo à tela

- CSS pequeno, e sem `@import`, que cria uma fila.
- `media="print"` no CSS de impressão: ele deixa de segurar.
- Scripts com `defer` ou `type="module"`.
- O conteúdo principal **no HTML**, e não montado depois pelo JavaScript.

> [!atencao] A página em branco do aplicativo
>
> Se o HTML só tem `<div id="app"></div>`, nada aparece até o JavaScript baixar, ser lido, executar e buscar os dados. Por isso os frameworks voltaram a **montar a página no servidor**.
