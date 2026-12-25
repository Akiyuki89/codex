Quando dois elementos se sobrepõem, vence o que vem **depois no HTML**. O `z-index` muda isso: o maior fica mais perto de quem olha.

```css-vivo
.a { z-index: 2; }
.b { z-index: 1; }
.c { z-index: 3; }
```

```html-oculto
<style>.p{position:relative;height:150px}.p div{position:absolute;width:120px;height:80px;border-radius:10px;color:#fff;padding:8px;box-sizing:border-box;font-weight:700}.a{background:#0f766e;left:0;top:0}.b{background:#7c3aed;left:70px;top:30px}.c{background:#ea580c;left:140px;top:60px}</style>
<div class="p"><div class="a">a: 2</div><div class="b">b: 1</div><div class="c">c: 3</div></div>
```

> [!atencao] Não teve efeito?
>
> `z-index` só vale em elementos com `position` diferente de `static` e em itens de Flexbox ou Grid.

## Contexto de empilhamento — o motivo do 9999

> [!definicao]
>
> **Contexto de empilhamento** é um grupo fechado: o `z-index` dos filhos só vale **dentro dele**. De fora, o grupo conta como uma peça só.

```animacao
contexto-de-empilhamento
```

> [!analogia]
>
> São pastas empilhadas em uma mesa. A folha de cima da pasta de baixo continua abaixo de toda a pasta de cima, não importa o número escrito nela.

```css-vivo
.grupo-a { position: relative; z-index: 1; }
.grupo-a .filho { z-index: 9999; }      /* só vale dentro do grupo A */
.grupo-b { position: relative; z-index: 2; }
```

```html-oculto
<style>.g{padding:12px;border-radius:10px;width:190px;box-sizing:border-box;height:90px}.grupo-a{background:#99f6e4}.grupo-b{background:#ddd6fe;margin:-30px 0 0 90px}.filho{position:absolute;left:60px;top:44px;background:#0f766e;color:#fff;padding:8px 14px;border-radius:8px}</style>
<div class="g grupo-a">Grupo A: 1<div class="filho">z-index: 9999</div></div><div class="g grupo-b" style="padding-top:44px">Grupo B: 2</div>
```

## O que cria um contexto

- `position` (relative ou absolute) com um `z-index` definido
- `position: fixed` ou `sticky`
- `opacity` menor que 1
- `transform`, `filter`, `clip-path` ou `mask`
- Item de Flexbox ou Grid com `z-index`
- `isolation: isolate`, que serve só para isso

> [!sim] Como não se perder
>
> - Use poucos valores, guardados em variáveis: `--z-menu: 10`, `--z-aviso: 20`
> - Ponha `isolation: isolate` no componente, para as camadas dele não vazarem
> - Para modais e menus, use `<dialog>` e `popover`: eles vão para uma camada acima de tudo
