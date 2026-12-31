> [!definicao]
>
> O **`cf`** é o programa de terminal mais novo da Cloudflare. Ele mexe em **quase todos os produtos**: DNS, cache, R2, cobrança, Workers. O **Wrangler**, mais antigo, nasceu para Workers e continua valendo nos projetos que já o usam.

> [!analogia] O controle remoto universal
>
> A televisão veio com o controle dela, e ele é ótimo. Aí chegaram o som, o ar e a luz. O **controle universal** comanda todos. Você não joga fora o da TV, mas para mexer na casa inteira pega o universal.

```animacao
controle-universal-cloudflare
```

## Instalar e entrar

```bash
npm install --global cf
cf auth login
```

Em scripts, no lugar do login, use a variável `CLOUDFLARE_API_TOKEN`. O `cf` **não reaproveita** o login do Wrangler.

> As saídas abaixo são do `cf` 1.4.0 de verdade, rodando neste computador, sem conta. Onde aparece uma resposta da API, ela vem de uma imitação local.

## Achar o comando

São mais de **2.900 comandos**. Ninguém decora. Descreva a tarefa, em inglês, e ele procura sem usar a internet:

```text procurar pelo que você quer fazer
cf cache purge                 Purge Cached Content
cf cache purge-environment     Purge Cached Content by Environment
cf cache invalidate            Invalidate Cached Content
cf ai-search purge-cache       Purge search cache.
cf builds workers purge-cache  Purge a Worker's build cache
```

Depois, `cf cache purge --help` mostra as opções.

## Ver antes de mandar

O `--dry-run` monta o pedido e **não envia**. Nem precisa de token:

```text prévia de um registro de DNS
{
  "command": "cf dns records create",
  "method": "POST",
  "url": "https://api.cloudflare.com/client/v4/zones/0123456789abcdef0123456789abcdef/dns_records",
  "pathParams": {
    "zone-id": "0123456789abcdef0123456789abcdef"
  },
  "bodyKind": "json",
  "body": {
    "type": "A",
    "name": "loja",
    "content": "203.0.113.10",
    "proxied": true
  }
}
```

É também um jeito de **aprender a API**: o método, o endereço e o corpo aparecem prontos.

## Listar e filtrar

A resposta é JSON, então o `jq` filtra. Quais registros mostram o IP do servidor?

```text imitação da API: quem está com a nuvem cinza
ftp.exemplo.com.br -> 203.0.113.30
```

As informações de página saem separadas, no canal de erros, para não estragar o JSON.

## Apagar pede confirmação

Num script, não há ninguém para responder "sim". Então ele para, sem apagar:

```text imitação da API: apagar sem confirmar
{"error":{"kind":"command","message":"This permanently deletes the resource. Continue? Aborted: 
pass --force to confirm in a non-interactive session."}}
saiu com 1
```

O `--force` pula a pergunta. Leia o `--help` antes, porque em alguns comandos ele faz mais do que isso.

## Diferenças que confundem

| | Wrangler | `cf` |
| --- | --- | --- |
| Cobre | Workers e alguns produtos | a API pública |
| Configuração | `wrangler.jsonc` | `cloudflare.config.ts` |
| Ambientes | `--env teste` | `--mode teste` |
| Você passa | muitas vezes o **nome** | o **ID** |
| Dados | às vezes o local, por padrão | o **remoto**, por padrão |

> [!nao] Atenção ao remoto
>
> No Wrangler, `d1 execute` sem opção mexe no banco **local**. No `cf`, o padrão é o banco **de verdade**. Quem troca de ferramenta por hábito pode apagar dado real. Confira antes, com `--dry-run`.

## Preciso migrar?

Não. Num projeto com Wrangler, siga com `wrangler dev` e `wrangler deploy`, e use o `cf` para o resto da conta. Os dois convivem.

Para projeto **novo**, a documentação de dezembro de 2026 recomenda o `cf`: `cf init`, `cf dev`, `cf deploy`. Quem quiser converter tem o `cf migrate`, com prévia:

```text prévia da migração
Would update 3 file(s):
├─ cloudflare.config.ts
├─ package.json
└─ package-lock.json

└─ [info] env: Wrangler environments were migrated to a `switch (ctx.mode)` statement. Select 
one with the `--mode` flag.
```

> [!atencao] Prévia, depois ação
>
> `cf cli search` para achar, `--dry-run` para conferir e só então o comando de verdade.
