## app-router
- Cada pasta dentro de `app` é um trecho do endereço.
- `page.tsx` cria a página, e `layout.tsx` envolve as páginas daquele trecho. Sem `page.tsx`, a rota não existe.
- Há arquivos próprios para carregamento e erros.

## server-components
- Rodam só no servidor, e o código deles não vai para o navegador.
- Não usam `useState`, `useEffect` nem APIs do navegador. Isso é papel do Client Component.
- Ponha `use client` só na parte interativa, e não na página inteira.

## estrategias-de-renderizacao
- O HTML pode nascer no build, a cada requisição ou de forma combinada na mesma rota.
- Estático é rápido, mas pode ficar desatualizado. Por requisição é atual, mas depende do servidor e do banco.
- Nunca guarde em cache compartilhado uma página personalizada.
