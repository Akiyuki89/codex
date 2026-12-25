## Onde o HTML é montado?

### CSR — no navegador

O servidor manda uma página quase vazia e o JavaScript. O React monta tudo no aparelho da pessoa.

### SSR — no servidor

O servidor manda o HTML já com o conteúdo. Depois, o React assume e o torna interativo.

---

Com CSR, a ordem é esta:

```fluxo
HTML vazio: tela em branco
JavaScript: baixa e executa
Dados: a página busca
Conteúdo: aparece
```

Com SSR, o conteúdo chega antes:

```fluxo
Servidor: busca e monta o HTML
Conteúdo: aparece
JavaScript: baixa e executa
Hidratação: os botões funcionam
```

> [!definicao]
>
> **Hidratação** é quando o React, no navegador, reconhece o HTML que veio do servidor e liga os eventos nele, sem montar tudo de novo.

## Comparando

| | CSR | SSR |
| --- | --- | --- |
| Primeira imagem | Depois do JavaScript | Já no HTML |
| Trocar de página | Rápido | Também rápido, depois da hidratação |
| Buscadores e prévias de link | Dependem de executar JavaScript | Leem o HTML direto |
| Servidor | Basta hospedar arquivos | Precisa de um servidor rodando |
| Complexidade | Menor | Maior |

> [!atencao] Três mitos
>
> - **“SSR é menos interativo.”** Depois da hidratação, a página funciona igual a uma CSR.
> - **“O Google não lê CSR.”** Ele executa JavaScript, mas com atraso. Outros buscadores e as redes sociais, muitas vezes, não executam.
> - **“SSR dispensa JavaScript.”** O texto aparece sem ele, mas os botões não funcionam.

## As outras opções

- **SSG:** o HTML é montado no **build**, uma vez só. Ótimo para blog e documentação.
- **Streaming:** o servidor manda o HTML em partes, conforme cada `<Suspense>` fica pronto.
- **Server Components:** componentes que rodam **só** no servidor e não enviam JavaScript.

Um framework como o Next.js mistura tudo isso, página a página. Hoje, a escolha raramente é “um ou outro”.

## O erro de hidratação

O HTML do servidor e a primeira renderização no navegador precisam ser **iguais**.

> [!nao] Causas comuns
>
> - `new Date().toLocaleString()`: o fuso muda entre os dois.
> - `Math.random()` e `crypto.randomUUID()`. Para identificadores, use `useId`.
> - `typeof window !== "undefined"` decidindo o que mostrar.
> - Um `<div>` dentro de um `<p>`: o navegador corrige o HTML e o deixa diferente.

## Qual escolher?

> [!sim] CSR
>
> Painéis e sistemas internos, atrás de login.

> [!sim] SSR ou SSG
>
> Loja, notícia, blog: o que precisa ser encontrado, compartilhado e abrir rápido no celular.
