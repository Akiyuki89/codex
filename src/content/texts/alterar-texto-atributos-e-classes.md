> [!definicao]
>
> Com o elemento na mão, você pode trocar o seu **texto**, os seus **atributos** (`href`, `disabled`), as suas **classes** e, em casos especiais, o seu **estilo** direto.

> [!analogia] O boneco da vitrine
>
> Você pode trocar a **plaquinha** do boneco (texto), ligar a **luz** da base (atributo) ou vestir o **uniforme de inverno** (classe). O uniforme já está pronto no armário, que é o CSS. Vestir é mais rápido do que costurar cada peça no corpo dele.

```animacao
boneco-da-vitrine-js
```

## As quatro mudanças

```html mudar.html
<a id="link" href="/antigo" class="botao">Comprar</a>
<script>
  const a = document.querySelector('#link')

  a.textContent = 'Comprar agora'
  a.href = '/carrinho'
  a.setAttribute('aria-label', 'Comprar sorvete de uva')
  a.classList.add('destaque')
  a.classList.remove('botao')

  console.log(a.outerHTML)
</script>
```

O resultado:

```text saída
<a id="link" href="/carrinho" class="destaque" aria-label="Comprar sorvete de uva">Comprar agora</a>
```

## classList

```html classes.html
<div class="menu"></div>
<script>
  const menu = document.querySelector('.menu')

  console.log(menu.classList.toggle('aberto'), menu.className)
  console.log(menu.classList.toggle('aberto'), menu.className)
  console.log(menu.classList.toggle('escuro', 2 > 1), menu.classList.contains('escuro'))
</script>
```

O resultado:

```text saída
true menu aberto
false menu
true true
```

`toggle` liga se está desligado, e desliga se está ligado. Com um segundo argumento, ele obedece: verdadeiro liga, falso desliga.

## Classe ou estilo direto?

```html estilo.html
<p id="p">uva</p>
<script>
  const p = document.querySelector('#p')
  p.style.backgroundColor = 'purple'
  p.style.setProperty('--tamanho', '20px')
  console.log(p.getAttribute('style'))
</script>
```

O resultado:

```text saída
background-color: purple; --tamanho: 20px;
```

O estilo direto ganha de quase todo o CSS e fica espalhado no JavaScript. Prefira a classe. Use `style` para valores **calculados**: a posição do mouse, a largura de uma barra de progresso.

No JavaScript, `background-color` vira `backgroundColor`: o traço seria lido como uma conta de menos.

## Propriedade e atributo não são a mesma coisa

```html prop.html
<input id="nome" value="Léo" disabled>
<script>
  const i = document.querySelector('#nome')
  i.value = 'Ana'

  console.log('agora:', i.value, '| no HTML:', i.getAttribute('value'))

  i.setAttribute('disabled', 'false')
  console.log('desligado?', i.disabled)
  i.disabled = false
  console.log('desligado?', i.disabled)
</script>
```

O resultado:

```text saída
agora: Ana | no HTML: Léo
desligado? true
desligado? false
```

O atributo é o **valor inicial**; a propriedade é o **estado atual**. E atributos de ligar e desligar valem só por existir: até `disabled="false"` desliga. Para esses, use a propriedade.

> [!atencao] className apaga tudo
>
> `el.className = 'novo'` troca **todas** as classes, e leva embora as que outro código tinha posto. Para acrescentar uma, `classList.add`.
