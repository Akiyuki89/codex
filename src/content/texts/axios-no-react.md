## O que é o Axios?

> [!definicao]
>
> O **Axios** é uma biblioteca para fazer requisições HTTP no navegador e no Node.js, baseada em Promises.

```bash
npm install axios
```

## Por que usar?

| | `fetch` | Axios |
| --- | --- | --- |
| Instalação | Não precisa | Um pacote |
| Erro em 404 e 500 | Você confere | Rejeita sozinho |
| Converter o JSON | `await resposta.json()` | Já vem em `data` |
| Configuração comum | Você escreve | `axios.create` |
| Interceptar pedidos | Você escreve | Interceptors |

O `fetch` resolve a maioria dos casos. O Axios compensa quando há muita configuração repetida.

## Configuração

Crie uma instância e use-a em todo o projeto:

```ts api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  timeout: 10_000, // desiste depois de 10 segundos
  headers: { Accept: "application/json" },
});
```

Sem `timeout`, o padrão é esperar para sempre.

## Fazendo requisições

```ts GET
const { data } = await api.get<Produto[]>("/produtos", {
  params: { categoria: "papelaria", pagina: 2 }, // ?categoria=papelaria&pagina=2
});
```

```ts POST
const { data } = await api.post<Produto>("/produtos", {
  nome: "Caderno",
  preco: 25,
});
```

```ts PUT e PATCH
await api.put("/produtos/1", { nome: "Caderno A4", preco: 30 }); // troca tudo
await api.patch("/produtos/1", { preco: 30 });                   // muda um campo
```

```ts DELETE
await api.delete("/produtos/1");
```

Use sempre `params` para a busca. Ele codifica acentos, espaços e símbolos por você.

> [!atencao] O tipo é só uma promessa
>
> `get<Produto[]>` não confere nada. Se a API devolver outra coisa, o TypeScript não percebe. Valide com o Zod quando o formato importar.

## No componente

```tsx
useEffect(() => {
  const controle = new AbortController();

  api
    .get<Produto[]>("/produtos", { signal: controle.signal })
    .then(({ data }) => setProdutos(data))
    .catch((erro) => {
      if (axios.isCancel(erro)) return; // cancelamos de propósito
      setErro("Não foi possível carregar os produtos.");
    });

  return () => controle.abort();
}, []);
```

> [!nao] CancelToken
>
> Muitos tutoriais cancelam com `axios.CancelToken`. Ele está obsoleto. O caminho atual é o `AbortController`, o mesmo do `fetch`.
