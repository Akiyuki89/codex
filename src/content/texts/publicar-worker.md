> [!definicao]
>
> Publicar um Worker é rodar **`npx wrangler deploy`**. O Wrangler junta o código num pacote, envia, e a Cloudflare **troca a versão em toda a rede**. Cada envio fica guardado, então dá para voltar ao anterior com um comando.

> [!analogia] O jornal da manhã
>
> A gráfica monta a edição, confere uma prova impressa e só então libera os caminhões. Cada edição ganha **um número** e vai para o arquivo. Se saiu um erro grave, eles reimprimem a edição de ontem. A notícia já lida, ninguém "deslê".

```animacao
edicao-numerada-cloudflare
```

## Do ensaio ao ar

Este é o projeto:

```js index.js
export default {
  async fetch(request, env) {
    return new Response(`Horta do Bairro, versão ${env.VERSAO}\n`);
  },
};
```

```json wrangler.jsonc
{
  "name": "horta",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "VERSAO": "2" },
  "observability": { "enabled": true }
}
```

Primeiro o ensaio. Este comando roda **sem conta** e mostra o que seria enviado:

```text a prova da gráfica
Total Upload: 0.21 KiB / gzip: 0.18 KiB
Your Worker has access to the following bindings:
Binding               Resource
env.VERSAO ("2")      Environment Variable

--dry-run: exiting now.
README.md
index.js
index.js.map
```

O `--outdir` deixa o pacote montado numa pasta, para você olhar. Daqui em diante, os comandos precisam de uma conta e vêm da documentação de dezembro de 2026; não foram executados.

**A primeira publicação**

```fluxo
npx wrangler login, uma vez por computador
npx wrangler whoami, para conferir a conta
npx wrangler deploy
Escolha o nome do seu endereço workers.dev, na primeira vez
Abra o endereço que apareceu e teste
```

O endereço tem o formato `https://horta.seu-nome.workers.dev`. Para usar o seu domínio, veja [domínios e rotas](/conceitos/dominios-e-rotas-de-workers).

## Versão e publicação

| Palavra | O que é |
| --- | --- |
| **Versão** (*version*) | Uma fotografia do código e da configuração |
| **Publicação** (*deployment*) | Qual versão está atendendo as pessoas |

O `wrangler deploy` faz as duas coisas de uma vez. Dá para separar:

| Quero | Comando |
| --- | --- |
| Enviar e testar, sem trocar o que está no ar | `npx wrangler versions upload` |
| Pôr no ar uma versão enviada | `npx wrangler versions deploy` |
| Mandar 10% das pessoas para a nova | O mesmo comando, dividindo as porcentagens |
| Voltar | `npx wrangler rollback` |
| Ver o histórico | `npx wrangler deployments list` |

As versões ficam guardadas por **30 dias**, e as 100 mais recentes, por mais tempo. A divisão por porcentagem está em [publicação gradual](/conceitos/versoes-e-publicacao-gradual-em-workers).

## Antes de publicar

```ramos
Está pronto?
Responda na ordem
O ensaio deu algum aviso? -> resolva primeiro
Os segredos existem lá? -> npx wrangler secret list
Mudou a tabela do banco? -> rode a migração antes, compatível com a versão antiga
Alguém pode ver um teste incompleto? -> use versions upload
```

## Depois de publicar

1. Abra o endereço e faça o caminho principal da pessoa: entrar, comprar, sair.
2. Deixe `npx wrangler tail` aberto por alguns minutos e olhe os erros.
3. Se algo quebrou, **volte primeiro** e investigue depois.

## O que o rollback não desfaz

Voltar troca o **código e a configuração**. O que a versão ruim escreveu no [D1](/conceitos/d1-sql-na-borda), no [KV](/conceitos/workers-kv) ou no [R2](/conceitos/r2-da-cloudflare) **continua lá**. Por isso as mudanças de banco devem aceitar as duas versões por algum tempo.

> [!nao] O `workers.dev` continua ligado
>
> Mesmo com domínio próprio, o endereço `workers.dev` segue respondendo e não passa pelas regras do seu domínio. Em produção, desligue com `"workers_dev": false` no arquivo de configuração.

> [!atencao] Publique de um lugar só
>
> Se cada pessoa publica do próprio computador, um dia alguém envia o código **de ontem** por cima do de hoje. Assim que houver duas pessoas, publique [pelo Git](/conceitos/deploy-pelo-git-na-cloudflare), a partir de uma branch só.
