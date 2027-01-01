> [!definicao]
>
> **`matchMedia`** faz no JavaScript a pergunta que o CSS faz com `@media`: "a tela tem menos de 600 pixels?", "a pessoa prefere tema escuro?". E avisa se a resposta **mudar**.

> [!analogia] Olhar pela janela
>
> O CSS é a **persiana automática**: escureceu, ela fecha sozinha. Às vezes você precisa saber que escureceu por outro motivo: **trocar o cardápio** para o da noite. O `matchMedia` é olhar pela janela e pedir "me avise quando escurecer".

```animacao
persiana-automatica-js
```

## Perguntar e ser avisado

```html tela.html
<script>
  const pequena = matchMedia('(max-width: 600px)')
  const mostrar = () => console.log(innerWidth, pequena.matches ? 'menu de celular' : 'menu aberto')

  mostrar()
  pequena.addEventListener('change', mostrar)
</script>
```

A janela foi de 800 para 700, 500, 400 e 900:

```text saída
800 menu aberto
500 menu de celular
900 menu aberto
```

Foram quatro mudanças de tamanho e **dois** avisos: só quando a resposta **virou**. Com o evento `resize`, seriam dezenas.

## As preferências da pessoa

```html preferencias.html
<script>
  const quer = (p) => matchMedia(`(${p})`).matches
  console.log('escuro?          ', quer('prefers-color-scheme: dark'))
  console.log('menos movimento? ', quer('prefers-reduced-motion: reduce'))
  console.log('mouse de verdade?', quer('hover: hover') && quer('pointer: fine'))
</script>
```

Em um navegador configurado com tema escuro e movimento reduzido:

```text saída
escuro?           true
menos movimento?  true
mouse de verdade? true
```

## Tema com três opções

```js
function aplicarTema(escolha) {          // 'claro', 'escuro' ou 'sistema'
  const escuro = escolha === 'escuro' ||
    (escolha === 'sistema' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro'
  localStorage.setItem('tema', escolha)
}
```

Guarde a **escolha**, e não o resultado. Quem escolheu "sistema" quer que o site mude junto com o aparelho. E rode isso em um script pequeno no `<head>`, para a página não **piscar** branca antes de escurecer.

| Muda | Onde resolver |
| --- | --- |
| Cores, tamanhos, colunas | CSS |
| Que componente montar | `matchMedia` |
| Carregar o vídeo grande ou o pequeno | `matchMedia` |

> [!atencao] Tela pequena não é celular
>
> Uma janela estreita em um computador também é pequena, e um tablet deitado é largo. Pergunte pelo que você precisa de fato: **espaço** (`max-width`) ou **tipo de ponteiro** (`pointer: coarse`).
