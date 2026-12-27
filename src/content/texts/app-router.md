> [!definicao]
>
> O **App Router** é o jeito atual de o Next.js organizar páginas. **Rota** é um endereço do site, como `/cardapio`. No App Router, você cria uma rota criando uma **pasta** dentro de `app/`.

> [!analogia] As gavetas etiquetadas
>
> Num arquivo de escritório, você não consulta um índice: lê a etiqueta. Gaveta “Clientes”, pasta “Ana”, folha “Contrato”. O caminho até o papel **é** o endereço dele. Em `app/`, a gaveta é a pasta, e a folha que se pode ler é o `page.tsx`.

```animacao
gavetas-etiquetadas-nextjs
```

## Da pasta ao endereço

```arvore
app/
├── page.tsx  # /
├── cardapio/
│   ├── page.tsx  # /cardapio
│   └── bebidas/
│       └── page.tsx  # /cardapio/bebidas
└── estoque/
    └── planilha.ts  # nenhum endereço
```

Cada nível do caminho se chama **segmento**. Em `/cardapio/bebidas`, os segmentos são `cardapio` e `bebidas`.

A pasta `estoque` não tem `page.tsx`. Por isso, `/estoque` responde 404.

## Crie a sua primeira rota

Dois arquivos bastam. O nome da função é livre, mas ela precisa ser o **`export default`**:

```tsx app/cardapio/page.tsx
export default function CardapioPage() {
  return <h1>Cardápio</h1>;
}
```

```tsx app/cardapio/bebidas/page.tsx
export default function BebidasPage() {
  return <h1>Bebidas</h1>;
}
```

Peça as três e veja o código de resposta:

```bash
for rota in /cardapio /cardapio/bebidas /estoque; do
  curl -s -o /dev/null -w "$rota %{http_code}\n" "http://localhost:3000$rota"
done
```

```text
/cardapio 200
/cardapio/bebidas 200
/estoque 404
```

## O que mais mora numa pasta

A pasta de uma rota aceita outros arquivos com nome reservado. Eles se encaixam **em volta** da página, sempre nesta ordem:

**De fora para dentro**

```fluxo
layout.tsx: a moldura
template.tsx: a moldura que recomeça a cada visita
error.tsx: a rede que segura as quedas
loading.tsx: o aviso de espera
not-found.tsx: o aviso de não existe
page.tsx: o conteúdo
```

Só o `page.tsx` é obrigatório para a rota existir. E há um arquivo obrigatório no site inteiro: o `app/layout.tsx`.

## App Router ou Pages Router?

| | App Router | Pages Router |
| --- | --- | --- |
| Pasta | `app/` | `pages/` |
| Arquivo da rota | `cardapio/page.tsx` | `cardapio.tsx` |
| Buscar dados | No próprio componente | `getServerSideProps`, `getStaticProps` |
| [Server Components](/conceitos/server-components) | Sim, é o padrão | Não |
| Situação | Recebe as novidades | Mantido, para projetos existentes |

Projeto novo: App Router. Projeto antigo pode ter **os dois ao mesmo tempo** e migrar aos poucos. Veja [como migrar](/conceitos/pages-router-para-app-router).

> [!sim] Pense no endereço primeiro
>
> Escreva a lista de endereços do site num papel. Ela já é o desenho das pastas.

> [!nao] Pasta com maiúscula, espaço ou acento
>
> `app/Cardápio/` vira um endereço difícil de digitar e de compartilhar. Use letras minúsculas, sem acento, com hífen: `app/pratos-do-dia/`.

> [!atencao] Nem toda pasta aparece no endereço
>
> Nomes com sinais têm função especial: `[id]` é [um valor que varia](/conceitos/rotas-dinamicas-no-nextjs), `(grupo)` e `_privada` [não aparecem](/conceitos/grupos-de-rotas-no-nextjs), e `@vaga` é uma [rota paralela](/conceitos/rotas-paralelas).
