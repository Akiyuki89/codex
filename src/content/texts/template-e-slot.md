> [!definicao]
>
> `<template>` é um **molde**: o HTML está lá, mas não aparece, não baixa imagens e não roda scripts até o JavaScript fazer uma cópia. `<slot>` é a **vaga** onde um componente recebe conteúdo.

## template

```html
<ul id="lista"></ul>

<template id="molde">
  <li><strong></strong> <span></span></li>
</template>

<script>
  const molde = document.querySelector("#molde");
  for (const { nome, preco } of [{ nome: "Pão", preco: "R$ 1" }]) {
    const copia = molde.content.cloneNode(true);
    copia.querySelector("strong").textContent = nome;
    copia.querySelector("span").textContent = preco;
    document.querySelector("#lista").append(copia);
  }
</script>
```

Compare com montar o HTML juntando textos: aqui, `textContent` impede que um nome malicioso vire uma tag.

## A sua própria tag

Um **custom element** é um elemento com o seu nome e o seu comportamento. O nome precisa ter um **hífen**, para nunca bater com uma tag oficial.

```html
<ola-mundo nome="Ana"></ola-mundo>

<script>
  customElements.define("ola-mundo", class extends HTMLElement {
    connectedCallback() {
      this.textContent = `Olá, ${this.getAttribute("nome")}!`;
    }
  });
</script>
```

O `connectedCallback` roda quando o elemento entra na página.

## As três peças dos web components

### Custom elements

Criam a **tag** e o comportamento.

### Template e slot

Definem o **molde** e as vagas para o conteúdo.

### Shadow DOM

**Isola** o interior, para o CSS da página não entrar.

---

O `<slot>` só funciona dentro de um Shadow DOM. Você vê os dois juntos no [próximo tópico](/conceitos/shadow-dom-declarativo).

> [!atencao] Precisa disso com React ou Vue?
>
> Dentro de um projeto só, os componentes do framework bastam. Web components brilham quando a mesma peça precisa funcionar **em qualquer site**, com ou sem framework, como em um design system.
