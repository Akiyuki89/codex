> [!definicao]
>
> `<dialog>` é uma **janela sobre a página**. Aberta como modal, ela prende a atenção: o resto fica inativo até a pessoa responder.

```html-vivo altura=260
<button type="button" commandfor="apagar" command="show-modal">
  Apagar receita
</button>

<dialog id="apagar" closedby="any" aria-labelledby="titulo">
  <h2 id="titulo">Apagar a receita?</h2>
  <p>Essa ação não pode ser desfeita.</p>
  <button type="button" commandfor="apagar" command="close">Cancelar</button>
</dialog>
```

```css-vivo
dialog { border: 0; border-radius: 12px; padding: 20px 24px; }
dialog::backdrop { background: rgb(10 20 30 / 0.55); }
```

```css-oculto
h2 { margin: 0; font-size: 20px; }
```

Abra e tente fechar com Esc, com o botão e clicando fora.

## O que ele faz por você

```animacao
dialogo-e-foco
```

- **Foco:** entra na janela ao abrir e **volta para o botão** ao fechar.
- **Esc:** fecha.
- **Resto da página:** não recebe clique, foco nem leitura.
- **Camada superior:** aparece acima de tudo. Adeus, `z-index: 99999`.

Fazer isso com uma `<div>` exige dezenas de linhas de JavaScript, e quase sempre falta uma parte.

## Três jeitos de abrir

| Como | Resultado |
| --- | --- |
| `command="show-modal"` no botão | Modal, sem JavaScript |
| `dialogo.showModal()` | Modal, pelo JavaScript |
| `dialogo.show()` ou `open` | Janela comum: a página continua ativa |

> [!nao] Abrir com o atributo open
>
> `<dialog open>` aparece sem fundo escurecido, sem prender o foco e sem fechar com Esc. Não é um modal.

## closedby — como pode ser fechado

- **`any`:** com Esc, com um botão ou clicando fora.
- **`closerequest`:** com Esc ou com um botão. É o padrão do modal.
- **`none`:** só pelo seu botão.

> [!atencao] Clicar fora pode perder dados
>
> Em uma janela com formulário, um clique sem querer apaga o que foi digitado. Use `any` só em avisos e imagens ampliadas.

## Formulário dentro da janela

Com `method="dialog"`, o botão fecha a janela **sem enviar** nada. O `value` dele fica em `returnValue`, para o JavaScript saber a escolha.

```html
<dialog id="confirma">
  <form method="dialog">
    <p>Salvar as alterações?</p>
    <button value="nao">Descartar</button>
    <button value="sim">Salvar</button>
  </form>
</dialog>
```

## Suporte

O `<dialog>` funciona em todos os navegadores desde março de 2022, e os comandos no botão, desde dezembro de 2025. O `closedby` completou o conjunto em dezembro de 2026, com o Safari 27.3. Onde ele não existe, a janela ainda fecha com Esc e com o botão.
