> [!definicao]
>
> O **Netlify Forms** recebe os envios de um formulário HTML e guarda no painel. Você não escreve back-end.

> [!analogia] A caixa de sugestões da portaria
>
> O síndico não fica no hall esperando recado. Há uma **caixa com uma fenda**. As pessoas deixam o papel, e ele abre a caixa quando quer. Só é preciso que a caixa **esteja lá**, à vista.

```animacao
caixa-de-sugestoes-netlify
```

## Passo a passo

1. No projeto, abra **Forms** e escolha **Enable form detection**.
2. Escreva o formulário:

```html index.html
<form name="contato" method="POST" data-netlify="true">
  <label>Nome <input name="nome" required /></label>
  <label>Mensagem <textarea name="mensagem" required></textarea></label>
  <button>Enviar</button>
</form>
```

3. Publique de novo. A detecção acontece **durante o deploy**.
4. Envie um teste e abra **Forms** no painel.

O `name` do formulário é o nome que aparece no painel. Dois formulários, dois nomes.

## Em React ou Vue

A Netlify lê o **HTML publicado**, e em um app de página única o formulário só nasce depois, pelo JavaScript. Ela não o vê. A saída é deixar uma cópia escondida no `index.html`:

```html index.html
<form name="contato" data-netlify="true" hidden>
  <input name="nome" />
  <textarea name="mensagem"></textarea>
</form>
```

E enviar pelo componente, com o nome do formulário junto:

```js src/enviar.js
export function enviar(evento) {
  evento.preventDefault();
  const dados = new FormData(evento.target);
  dados.set("form-name", "contato");

  return fetch("/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(dados),
  });
}
```

## Receber por e-mail

No painel, em notificações de formulário, cadastre o e-mail que deve ser avisado a cada envio.

> [!sim] Agradeça
>
> O atributo `action="/obrigado"` leva a pessoa a uma página sua depois do envio.

> [!nao] Pedir senha ou cartão nesse formulário
>
> As respostas ficam legíveis no painel para todo o time. É caixa de sugestões, não cofre.

> [!atencao] Robô também escreve
>
> Formulário público recebe propaganda. A Netlify filtra uma parte, e um campo-isca (*honeypot*) pega outra: um campo escondido que só robô preenche.
