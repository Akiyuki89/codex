> [!analogia] Roupa pronta ou costureira
>
> **Bootstrap** é a loja: entrou, vestiu, saiu. Mas outras pessoas têm a mesma camisa. **Tailwind** é a mesa de costura, com tecidos já cortados em medidas padrão: demora mais, e fica do seu jeito.

## Lado a lado

| | Entrega | Precisa de JavaScript próprio | Situação no fim de 2026 |
| --- | --- | --- | --- |
| **Tailwind** | Classes utilitárias | Não | Versão 4.3, muito ativo |
| **Bootstrap** | Componentes e alguns utilitários | Sim, em menus e modais | Versão 5.3, ativo |
| **Bulma** | Componentes, só com CSS | Não vem nenhum | Versão 1.0, sem novidades desde abril de 2025 |
| **Foundation** | Componentes e grade | Sim | Versão 6.9, de setembro de 2024 |
| **Materialize** | Componentes no estilo Material Design | Sim | O original parou em 2018. A comunidade mantém outro pacote, `@materializecss/materialize` |

## Um botão em cada um

```html
<!-- Bootstrap: o visual vem com o nome -->
<button class="btn btn-primary">Salvar</button>

<!-- Bulma -->
<button class="button is-primary">Salvar</button>

<!-- Tailwind: o visual está escrito -->
<button class="rounded-md bg-blue-600 px-4 py-2 text-white">Salvar</button>
```

## Como escolher

```ramos
O seu projeto
Painel interno, sem designer → Bootstrap ou Bulma
Produto com identidade própria → Tailwind
Quer peças prontas e editáveis → Tailwind com shadcn/ui
Página simples, sem build → CSS puro
```

> [!nao] Dois frameworks na mesma página
>
> Bootstrap e Tailwind têm classes com o mesmo nome, como `container` e `collapse`, e dois resets diferentes. Se precisar conviver durante uma migração, use um [prefixo](/conceitos/tailwind-em-time) no Tailwind.

> [!sim] "Com Tailwind tudo fica igual?"
>
> Fica igual quando todo mundo usa a cor e o canto padrão. Defina [o seu tema](/conceitos/tema-no-tailwind) no primeiro dia.
