> [!definicao]
>
> Um **formulário** reúne campos e um envio. O evento **`submit`** avisa que a pessoa quer enviar. **`FormData`** junta os valores de todos os campos em um objeto só.

> [!analogia] O envelope
>
> Você não anota cada resposta da ficha em um papel separado. Põe a ficha **inteira no envelope**. Só há uma regra: campo **sem nome** não entra, porque ninguém saberia o que aquilo significa.

```animacao
ficha-no-envelope-js
```

## Ler tudo de uma vez

```html pedido.html
<form id="pedido">
  <input name="cliente" value="Léo">
  <select name="sabor"><option>uva</option><option selected>coco</option></select>
  <input type="number" name="bolas" value="2">
  <input type="checkbox" name="extras" value="calda" checked>
  <input type="checkbox" name="extras" value="castanha" checked>
  <input type="checkbox" name="presente">
  <input placeholder="sem name" value="fico de fora">
  <button>Pedir</button>
</form>
<script>
  pedido.addEventListener('submit', (e) => {
    e.preventDefault()
    const dados = new FormData(pedido)

    console.log(JSON.stringify(Object.fromEntries(dados)))
    console.log(dados.getAll('extras').join(' + '))
    console.log(dados.has('presente'), typeof dados.get('bolas'))
  })
</script>
```

Apertando **Enter** no primeiro campo:

```text saída
{"cliente":"Léo","sabor":"coco","bolas":"2","extras":"castanha"}
calda + castanha
false string
```

Quatro lições em três linhas:

1. Enter também envia. Quem ouve só o clique do botão perde essas pessoas.
2. Dois campos com o **mesmo nome**: `Object.fromEntries` ficou só com o último. Para todos, `getAll`.
3. Caixinha **desmarcada** não vai. Use `has`.
4. O número chegou como **texto**. Converta.

## input ou change?

```html eventos.html
<input id="nome">
<script>
  nome.addEventListener('input', () => console.log('input: ', nome.value))
  nome.addEventListener('change', () => console.log('change:', nome.value))
</script>
```

Digitando `Léo` e saindo do campo:

```text saída
input:  L
input:  Lé
input:  Léo
change: Léo
```

| Evento | Use para |
| --- | --- |
| `input` | Busca ao digitar, contador de letras |
| `change` | Caixas de escolha, `select`, conferir ao terminar |
| `submit` | Enviar |
| `reset` | Voltar aos valores do HTML |

## Evitar o pedido em dobro

```js
pedido.addEventListener('submit', async (e) => {
  e.preventDefault()
  const botao = e.submitter
  botao.disabled = true
  try {
    await enviar(new FormData(pedido))
  } finally {
    botao.disabled = false
  }
})
```

`e.submitter` é o botão usado. Leia o `FormData` antes de desligar **campos**: campo desligado não entra no envelope.

> [!atencao] button dentro de form envia
>
> Um `<button>` sem `type` é um botão de **envio**. Aquele "mostrar senha" que recarrega a página está assim. Escreva `type="button"`.
