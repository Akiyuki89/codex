> [!definicao]
>
> **Delegação** é ligar **um** ouvinte no elemento pai e, quando o evento sobe até ele, descobrir em qual filho aconteceu.

> [!analogia] A recepção do prédio
>
> Um prédio com cem salas não precisa de cem campainhas na rua. Há **uma recepção**: a pessoa diz a sala, e o recepcionista encaminha. Abriu uma sala nova hoje? A recepção **já a atende**, sem obra.

```animacao
recepcao-do-predio-js
```

## Por que não um em cada

```html problema.html
<ul id="lista"><li>uva</li></ul>
<script>
  document.querySelectorAll('li').forEach((li) => {
    li.addEventListener('click', () => console.log('clicou em', li.textContent))
  })

  const novo = document.createElement('li')
  novo.textContent = 'coco'
  lista.append(novo)

  document.querySelectorAll('li').forEach((li) => li.click())
</script>
```

O resultado:

```text saída
clicou em uva
```

O coco foi clicado e **não respondeu**: nasceu depois do laço.

## Com delegação

```html delegacao.html
<ul id="lista">
  <li data-id="1"><span>uva</span> <button data-acao="comprar">+</button> <button data-acao="tirar">-</button></li>
</ul>
<script>
  const acoes = {
    comprar: (id) => console.log('comprar', id),
    tirar: (id) => console.log('tirar', id),
  }

  lista.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-acao]')
    if (!botao) return
    const { id } = botao.closest('li').dataset
    acoes[botao.dataset.acao](id)
  })

  const copia = lista.children[0].cloneNode(true)
  copia.dataset.id = '2'
  lista.append(copia)

  lista.querySelector('[data-acao=comprar]').click()
  copia.querySelector('[data-acao=tirar]').click()
  copia.querySelector('span').click()
</script>
```

O resultado:

```text saída
comprar 1
tirar 2
```

O item 2 foi criado depois, e funcionou. O clique no texto foi ignorado pelo `if`.

## Por que closest, e não target

Se dentro do botão houver um ícone, `e.target` é o **ícone**. `closest` sobe até o botão, não importa em que pedacinho clicaram.

| | Um ouvinte por item | Delegação |
| --- | --- | --- |
| Mil itens | Mil ouvintes | Um |
| Itens novos | Ligar de novo | Já funcionam |
| Itens removidos | Nada a fazer | Nada a fazer |
| Código | Perto do item | Junto, em um lugar |

Em frameworks como o React, você escreve `onClick` em cada item e a biblioteca faz a delegação por baixo.

> [!atencao] Cuidado com o pai grande demais
>
> Ligar tudo no `document` funciona, e mistura cliques da página inteira em uma função só. Escolha o pai **mais próximo** que contenha os itens.
