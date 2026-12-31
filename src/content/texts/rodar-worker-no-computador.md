> [!definicao]
>
> O **`wrangler dev`** roda o seu Worker **no computador**, com o mesmo motor de produção (o `workerd`). Os bancos e filas são **imitados** por um programa chamado **Miniflare**, que guarda tudo numa pasta do projeto. Sem conta e sem custo.

> [!analogia] O simulador de voo
>
> O painel é igual, os botões são os mesmos, e o piloto treina pouso com chuva quantas vezes quiser. Se errar, reinicia. O que o simulador não dá é **o cheiro de queimado**: por isso ainda há o primeiro voo com instrutor.

```animacao
simulador-de-voo-cloudflare
```

## Um Worker com dados

```js index.js
export default {
  async fetch(request, env) {
    const chave = new URL(request.url).pathname.slice(1);
    if (request.method === "PUT") {
      await env.RECADOS.put(chave, await request.text());
      return new Response("guardado\n", { status: 201 });
    }
    const valor = await env.RECADOS.get(chave);
    return valor === null ? new Response("não achei\n", { status: 404 }) : new Response(valor + "\n");
  },
};
```

```json wrangler.jsonc
{
  "name": "recados",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "RECADOS" }]
}
```

Repare que o KV está **sem número de identificação**. No computador ele não precisa: o Miniflare cria um vazio.

```text guardar, ler, desligar e ligar de novo
guardado
comprar café
não achei
-- desliguei e liguei --
comprar café
```

O recado continuou lá depois de desligar. Os dados moram na pasta **`.wrangler`**, dentro do projeto.

## O que é igual e o que não é

| | Igual ao de produção | Diferente |
| --- | --- | --- |
| Motor de JavaScript | Sim | |
| Regras da linguagem e das APIs | Sim | |
| Data de compatibilidade | Sim | |
| KV, D1, R2, filas | | São imitações com os seus dados de teste |
| Demora para o KV espalhar uma mudança | | Aqui é na hora |
| Limite de tempo de processamento | | Não é cobrado igual |
| Rede, cidade e latência | | Tudo está na sua mesa |
| Cache na frente do Worker, WAF e regras do domínio | | Não existem aqui |

## Atalhos que ajudam

| Preciso | Faça |
| --- | --- |
| Outra porta | `npx wrangler dev --port 8788` |
| Começar com os dados limpos | Pare e apague a pasta `.wrangler/state` |
| Ver o que está guardado | Abra `/cdn-cgi/local/explorer` no endereço local |
| Disparar uma tarefa com horário | `curl` em `/cdn-cgi/local/scheduled` |
| Rodar dois Workers juntos | `-c a/wrangler.jsonc -c b/wrangler.jsonc` |
| Mostrar para alguém de fora | Um [Quick Tunnel](/conceitos/publicar-localhost-com-tunnel) |

O **Local Explorer** é uma página que mostra as chaves do KV, as tabelas do D1 e os arquivos do R2 do seu computador.

## Usar um recurso de verdade

Alguns produtos não têm imitação, como os modelos do [Workers AI](/conceitos/workers-ai). Outras vezes você quer ler dados que já existem. Marque só aquele recurso com `remote`:

```json trecho do wrangler.jsonc
{
  "kv_namespaces": [
    { "binding": "RECADOS", "id": "NUMERO-DO-KV-DE-TESTES", "remote": true }
  ]
}
```

O código continua rodando na sua máquina, e aquele binding fala com a Cloudflare. Isso pede login.

```ramos
Imitação ou recurso real?
Pense no que pode dar errado
Escrevendo a primeira versão -> imitação
Testando gravação e exclusão -> imitação, sempre
Preciso ler um conteúdo que só existe lá -> real, num recurso de testes
É um modelo de IA -> real, porque não há imitação
```

> [!nao] Projetos com Vite
>
> Se o seu site já usa o Vite, o *Cloudflare Vite plugin* faz o mesmo papel do `wrangler dev`: roda o Worker no `workerd` e recarrega a tela na hora. A linha de comando passa a ser `npx vite dev`.

> [!atencao] `remote` escreve de verdade
>
> Com `"remote": true` apontando para o banco de produção, o seu teste de "apagar tudo" **apaga tudo**. Crie um recurso só para testes, com outro número, e nunca deixe o de produção no arquivo que você usa para desenvolver.
