> [!definicao]
>
> `<label>` é o **nome do campo**. Ligado a ele, o texto também é clicável, e o leitor de tela o anuncia quando o campo recebe o foco.

```html-vivo
<label for="email">Seu e-mail</label>
<input type="email" id="email" name="email">

<label>
  <input type="checkbox" name="novidades"> Quero receber novidades
</label>
```

Clique nos textos: o foco vai para o campo, e a caixa é marcada. No celular, isso aumenta muito a área de toque.

Há dois jeitos de ligar, e os dois valem:

- **Por `for`:** o valor é o `id` do campo.
- **Por dentro:** o campo fica dentro do `<label>`.

> [!nao] Só um texto ao lado
>
> ```html
> Seu e-mail: <input type="email" name="email">
> ```
>
> Parece igual, mas nada liga o texto ao campo. O leitor de tela diz apenas “edição, em branco”.

## Grupos de campos

Em uma pergunta com várias opções, cada opção tem o seu rótulo. Falta o nome da **pergunta**, e ele vai no `<legend>`.

```html-vivo
<fieldset>
  <legend>Como prefere receber?</legend>
  <label><input type="radio" name="entrega" value="casa"> Em casa</label>
  <label><input type="radio" name="entrega" value="loja"> Na loja</label>
</fieldset>
```

```css-oculto
label { margin-right: 16px; }
```

O leitor de tela anuncia: “Como prefere receber? Em casa, botão de opção”.

`disabled` no `<fieldset>` desativa todos os campos de uma vez.

## Dicas e mensagens de erro

```html-vivo
<label for="cep">CEP</label>
<input id="cep" name="cep" aria-describedby="cep-ajuda" aria-invalid="true">
<p id="cep-ajuda">São 8 números, como 11010-000.</p>
```

```css-oculto
label { display: block; margin-bottom: 4px; }
input { padding: 8px; border: 2px solid #b3261e; border-radius: 6px; font: inherit; }
p { margin: 6px 0 0; color: #b3261e; }
```

O `aria-describedby` aponta para o `id` do texto de ajuda. Ele é lido depois do rótulo.

> [!atencao] Erro só com cor vermelha
>
> Quem não distingue as cores não percebe. Escreva o que está errado e como corrigir.
