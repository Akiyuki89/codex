> [!definicao]
>
> O atributo `inert` **desliga** um elemento e tudo o que está dentro dele. Continua visível, mas não recebe clique, foco nem é lido pelo leitor de tela.

```html-vivo
<fieldset>
  <legend>1. Entrega</legend>
  <label>CEP <input name="cep"></label>
</fieldset>

<fieldset inert>
  <legend>2. Pagamento</legend>
  <label>Cartão <input name="cartao"></label>
  <button type="button">Pagar</button>
</fieldset>
```

```css-vivo
[inert] { opacity: 0.45; }
```

Tente clicar no segundo grupo ou chegar a ele com Tab: não dá.

## Onde usar

- **Etapas:** a próxima fica desligada até a atual terminar.
- **Menu lateral fechado:** está fora da tela, mas os links ainda receberiam foco.
- **Carregando:** evita um segundo clique enquanto o envio acontece.
- **Carrossel:** os cartões que não estão à vista.

Tire o atributo com JavaScript quando for a hora: `etapa2.inert = false`.

## inert, hidden, disabled ou aria-hidden?

| | Aparece | Clique e foco | Leitor de tela |
| --- | --- | --- | --- |
| `inert` | sim | não | não lê |
| `hidden` | não | não | não lê |
| `disabled` | sim | não | lê como desativado |
| `aria-hidden="true"` | sim | **sim** | não lê |

> [!atencao] O navegador não muda o visual
>
> Sem CSS, o conteúdo inativo parece normal, e a pessoa clica sem entender. Reduza a opacidade ou explique o motivo.

> [!sim] Com dialog, você não precisa dele
>
> Um `<dialog>` aberto como modal já deixa o resto da página inativo.

## Suporte

Funciona em todos os navegadores desde abril de 2023.
