> [!definicao]
>
> O painel **Elements** mostra o **DOM como está agora** e, ao lado, todas as regras de **CSS** que valem para o elemento escolhido. Dá para mudar tudo e ver o efeito na hora.

> [!analogia] O provador de roupas
>
> No provador, você troca a cor, aperta a cintura, experimenta outro número. **Nada é definitivo.** Gostou? Anota o tamanho e vai ao balcão pedir. Saiu sem anotar, perdeu.

```animacao
provador-de-roupas-js
```

## Chegar ao elemento

| Jeito | Ação |
| --- | --- |
| Pela página | Botão direito → **Inspecionar** |
| Pelo seletor | Ctrl + Shift + C e aponte |
| Pela busca | Ctrl + F dentro do painel; aceita seletores CSS |

No Console, **`$0`** é o elemento selecionado: `$0.classList`, `$0.dataset`.

## As abas ao lado

| Aba | Responde |
| --- | --- |
| *Styles* | Que regras existem, de que arquivo, e quais perderam |
| *Computed* | Qual é o valor final, e qual regra venceu |
| *Layout* | Linhas do Grid e do Flexbox desenhadas na tela |
| *Event Listeners* | Quem ouve cliques neste elemento |
| *Accessibility* | O que um leitor de tela vai dizer |

Uma regra **riscada** perdeu para outra. Um triângulo de aviso indica que ela não faz efeito: `width` em um elemento `inline`, por exemplo.

## O que o painel calcula

O mesmo valor da aba *Computed* pode ser lido pelo código:

```html cor.html
<style>
  p { color: red; }
  .aviso { color: blue; }
  #total { color: green; }
</style>
<p class="aviso" id="total">R$ 16</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
  p.removeAttribute('id')
  console.log(getComputedStyle(p).color)
</script>
```

O resultado:

```text saída
rgb(0, 128, 0)
rgb(0, 0, 255)
```

Primeiro venceu o `id`; sem ele, a classe. O painel mostraria as outras riscadas.

## Estados difíceis de ver

O menu some quando você tira o mouse para inspecionar? Na aba *Styles*, clique em **`:hov`** e force `:hover` ou `:focus`. Se ele some ao perder o foco, procure por *Emulate a focused page*.

> [!atencao] O DOM não é o arquivo HTML
>
> O que você vê em Elements é o resultado **depois** do JavaScript. Para ver o que o servidor mandou, use Ctrl + U. Se os dois diferem, foi um script, e é uma boa pista quando o buscador não acha o seu texto.
