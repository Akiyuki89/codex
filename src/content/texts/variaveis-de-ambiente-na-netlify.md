> [!definicao]
>
> As **variáveis de ambiente** da Netlify guardam valores fora do código. O build e as funções leem esses valores.

> [!analogia] O bilhete na lancheira
>
> A mãe põe um **bilhete na lancheira** antes de a criança sair. Mudou de ideia no meio da manhã? O bilhete novo só vai **na próxima** saída.

```animacao
bilhete-na-lancheira-netlify
```

## Pelo painel

1. No projeto, abra a configuração e procure **Environment variables**.
2. Adicione a chave e o valor.
3. Escolha: o mesmo valor para tudo, ou um para cada **contexto**.
4. **Publique de novo.** O deploy antigo continua com o valor antigo.

## Pelo terminal

```bash
netlify env:set WEB_URL https://recados.exemplo.com
netlify env:set DATABASE_URL "postgres://..." --context production
netlify env:import .env
netlify env:list
```

O `env:import` lê um arquivo `.env` inteiro. Confira antes se ele não tem valores de teste.

## Usar no código

```js netlify/functions/exemplo.mjs
export default async () => {
  const banco = process.env.DATABASE_URL;
  return Response.json({ configurado: Boolean(banco) });
};
```

Repare que a resposta diz **se existe**, e não o valor. É o jeito seguro de conferir.

## Onde cada valor chega

| Definida em | No build | Na função | No navegador |
| --- | --- | --- | --- |
| Painel ou CLI | Sim | Sim | Só com prefixo `VITE_` |
| `netlify.toml` | Sim | **Não** | Só com prefixo `VITE_` |
| `.env` no seu computador | Só local | Só local | Só local |

> [!sim] Um banco para cada contexto
>
> Preview com banco de teste. Assim, um pull request não apaga pedido de cliente.

> [!nao] Pôr `VITE_` na frente de uma chave secreta para "fazer funcionar"
>
> Funciona, e a chave fica pública.

> [!atencao] A Netlify procura segredos no resultado
>
> Se um valor marcado como secreto aparece nos arquivos publicados, o build pode ser interrompido. Se isso acontecer, o aviso está certo: tire o segredo do front.
