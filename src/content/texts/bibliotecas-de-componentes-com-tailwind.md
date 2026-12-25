> [!analogia] Três jeitos de ter um bolo
>
> **daisyUI:** o bolo pronto, e você escolhe a cobertura. **Headless UI:** a massa perfeita, sem cobertura nenhuma. **shadcn/ui:** a **receita**, escrita no seu caderno. Dali em diante, ela é sua.

| | O que entrega | Visual | Boa para |
| --- | --- | --- | --- |
| **shadcn/ui** | O código, dentro do seu projeto | Pronto e editável | React, com design próprio |
| **daisyUI** | Classes: `btn`, `card`, `modal` | Pronto, com temas | Qualquer HTML, rápido |
| **Headless UI** | Comportamento e acessibilidade | Nenhum | React e Vue |
| **Base UI**, **Radix** | Comportamento e acessibilidade | Nenhum | React |
| **Flowbite** | Componentes e JavaScript | Pronto | HTML e vários frameworks |
| **Tailwind Plus** | Modelos feitos pela equipe do Tailwind | Pronto | Pago |

## shadcn/ui

```bash
npx shadcn@latest init
npx shadcn@latest add button dialog
```

Os arquivos aparecem na sua pasta de componentes. Não é uma dependência: **você passa a cuidar deles**, e as correções da origem não chegam sozinhas.

## daisyUI

```bash
npm install --save-dev daisyui
```

```css
@import "tailwindcss";
@plugin "daisyui";
```

```html
<button class="btn btn-primary">Salvar</button>
```

> [!sim] O que vale a pena pegar pronto
>
> Janela, menu, seletor com busca, calendário e aviso flutuante. Têm foco, teclado e leitor de tela para acertar. Botão, cartão e etiqueta, faça você mesmo.

> [!nao] Três bibliotecas no mesmo projeto
>
> Cada uma tem o seu canto, a sua cor e o seu jeito de abrir menu. A pessoa percebe, mesmo sem saber dizer o quê.
