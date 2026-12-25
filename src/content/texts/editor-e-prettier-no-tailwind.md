> [!analogia] O corretor do teclado
>
> Ninguém decora o dicionário. O corretor sugere, mostra o significado e avisa do erro. Com a extensão, você para de decorar classes e começa a **reconhecê-las**.

## A extensão

**Tailwind CSS IntelliSense**, para VS Code e editores compatíveis:

- **sugere** enquanto você digita, com a cor ao lado;
- **mostra o CSS** ao passar o mouse;
- **avisa** quando duas classes brigam, como `p-2 p-4`.

### Sugestões dentro de funções

Usa `clsx` ou `cva`? Diga à extensão:

```json .vscode/settings.json
{
  "tailwindCSS.classFunctions": ["clsx", "cn", "cva"],
  "files.associations": { "*.css": "tailwindcss" }
}
```

A segunda linha tira os avisos falsos em `@theme` e `@utility`.

## A ordem das classes

```bash
npm install --save-dev prettier prettier-plugin-tailwindcss
```

```json .prettierrc
{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/index.css",
  "tailwindFunctions": ["clsx", "cn", "cva"]
}
```

```html
<!-- antes de salvar -->
<p class="text-white p-4 hover:bg-sky-700 bg-sky-600 flex">

<!-- depois -->
<p class="flex bg-sky-600 p-4 text-white hover:bg-sky-700">
```

> [!dominio] A ordem no HTML não muda o resultado
>
> Quem decide é a ordem no **CSS gerado**. O plugin existe para todos escreverem igual: a comparação no Git fica limpa, e o olho acha o que procura.
