> [!definicao]
>
> O atributo `popover` transforma qualquer elemento em um **painel que flutua sobre a página** e fecha sozinho quando a pessoa clica fora.

```html-vivo altura=230
<button type="button" popovertarget="menu">Minha conta</button>

<ul id="menu" popover>
  <li><a href="#pedidos">Meus pedidos</a></li>
  <li><a href="#dados">Meus dados</a></li>
  <li><a href="#sair">Sair</a></li>
</ul>
```

```css-vivo
#menu {
  position: fixed;
  inset: 60px auto auto 16px;    /* embaixo do botão */
  margin: 0;
  padding: 12px 20px 12px 32px;
  border: 1px solid #b9c3cf;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
}
```

O `popovertarget` do botão recebe o `id` do painel. Pronto: abre, fecha, responde ao Esc e avisa o leitor de tela se está aberto.

## Os três modos

| Valor | Fecha ao clicar fora ou com Esc | Fecha os outros | Use para |
| --- | --- | --- | --- |
| `auto` (padrão) | sim | sim | Menus e painéis |
| `hint` | sim | só outros `hint` | Dicas curtas |
| `manual` | não | não | Avisos que somem com um botão ou com o tempo |

Com `manual`, inclua um botão de fechar: `popovertargetaction="hide"`.

## popover ou dialog?

### popover

A página **continua ativa**. Para menus, dicas e avisos.

### dialog modal

A página **fica bloqueada** até a resposta. Para confirmações e formulários.

---

> [!atencao] Ele nasce no meio da tela
>
> Sem CSS, o painel aparece centralizado, porque fica em uma camada acima de tudo. Para grudá-lo no botão, o CSS tem o **anchor positioning**.

> [!nao] role de graça, só o básico
>
> O atributo não diz **o que** é o painel. Uma lista de links já se explica. Se for um menu de aplicativo, com setas do teclado, esse comportamento é por sua conta.

## Suporte

Funciona em todos os navegadores desde janeiro de 2025. O valor `hint` chegou ao último deles em dezembro de 2026.
