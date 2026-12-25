> [!definicao]
>
> **Tailwind CSS** é um framework de classes utilitárias. Em vez de inventar um nome e escrever o CSS em outro arquivo, você combina classes prontas no próprio HTML.

> [!analogia] Blocos de montar
>
> O Bootstrap entrega a casinha pronta: você escolhe a cor da porta. O Tailwind entrega a **caixa de blocos**: cada peça é simples, e a casa sai do jeito que você quiser.

```animacao
tw-blocos
```

## O mesmo botão, dos dois jeitos

```html-vivo tailwind
<button class="rounded-md bg-emerald-700 px-5 py-2 font-semibold text-white
  hover:bg-emerald-800">
  Salvar
</button>
```

Em CSS comum, seria assim:

```css
.botao-salvar {
  border-radius: 0.375rem;
  background: #007a55;
  padding: 0.5rem 1.25rem;
  font-weight: 600;
  color: white;
}
.botao-salvar:hover { background: #006045; }
```

## O que você ganha

- **Não inventa nomes.** Acabou o `.caixa-interna-2`.
- **Não troca de arquivo.** O visual está onde o elemento está.
- **Apaga sem medo.** Removeu o HTML, o estilo foi junto.
- **Mantém o padrão.** Espaços e cores vêm de uma escala, e não de valores soltos.

## O que ele cobra

- O HTML fica **cheio de classes**.
- É preciso decorar os nomes. O [plugin do editor](/conceitos/editor-e-prettier-no-tailwind) ajuda muito.
- **Precisa saber CSS.** `flex` e `grid` são os mesmos conceitos, com nomes curtos.

> [!atencao] Cuidado com tutoriais antigos
>
> Viu `tailwind.config.js`, `npx tailwindcss init`, `purge` ou `@tailwind base`? É da versão 3 ou anterior. Aqui, tudo está na 4. Veja [Migrar para a versão 4](/conceitos/migrar-para-o-tailwind-4).
