> [!definicao]
>
> Uma **variável** (`vars`) é uma configuração que **pode ser vista**: a moeda, o endereço de uma API. Um **segredo** (*secret*) é o que **abre alguma coisa**: a chave do pagamento, a senha do e-mail. No código os dois aparecem em `env`; a diferença é onde ficam guardados.

> [!analogia] O quadro e o cofre da escola
>
> O horário das aulas está no **quadro do corredor**. A chave do laboratório está no **cofre da secretaria**, com um caderno de quem pegou. Os dois são "informação da escola", e ninguém prega a chave no quadro.

```animacao
quadro-e-cofre-cloudflare
```

## Qual vai para onde

| Valor | Lugar | Por quê |
| --- | --- | --- |
| `MOEDA = "BRL"` | `vars` | Qualquer um pode saber |
| O endereço da API de frete | `vars` | Não abre nada |
| A chave da API de frete | **secret** | Quem tem, gasta no seu nome |
| A senha de um banco externo | **secret** | Abre tudo |
| A chave pública do Turnstile | `vars` | Já aparece na página |
| A chave **secreta** do Turnstile | **secret** | Só o servidor usa |

O teste é uma pergunta: **se isso aparecer num grupo de mensagens, eu preciso trocar?** Se sim, é segredo.

## No computador

```json wrangler.jsonc
{
  "name": "frete",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "TRANSPORTADORA": "https://frete.exemplo.com.br", "NIVEL": "info" },
  "secrets": { "required": ["CHAVE_FRETE"] }
}
```

```text .dev.vars
CHAVE_FRETE="chave-de-mentira-123"
NIVEL="debug"
```

```js index.js
export default {
  async fetch(request, env) {
    return Response.json({
      transportadora: env.TRANSPORTADORA,
      nivel: env.NIVEL,
      temChave: Boolean(env.CHAVE_FRETE),                  // nunca devolva o valor
      final: env.CHAVE_FRETE?.slice(-3),
      peloProcess: process.env.TRANSPORTADORA === env.TRANSPORTADORA,
    });
  },
};
```

```text o que o Worker enxerga
{"transportadora":"https://frete.exemplo.com.br","nivel":"debug","temChave":true,"final":"123","peloProcess":true}
-- sem o arquivo --
{"transportadora":"https://frete.exemplo.com.br","nivel":"info","temChave":false,"peloProcess":true}
▲ [WARNING] Missing required secrets: CHAVE_FRETE. Add them to .dev.vars, .env, or set as environment variables.
```

O arquivo local **trocou** o `NIVEL` de `info` para `debug`, só no seu computador. E, sem o arquivo, o Wrangler avisa que falta um segredo que você **declarou como obrigatório**.

O `.dev.vars` tem de estar no [`.gitignore`](/conceitos/gitignore). Deixe no repositório um `.dev.vars.exemplo` com os nomes e sem os valores.

## Na Cloudflare

Pela documentação de dezembro de 2026:

**Guardar um segredo**

```fluxo
npx wrangler secret put CHAVE_FRETE
Cole o valor quando ele pedir; não aparece na tela
O Wrangler cria uma versão nova e publica
npx wrangler secret list confirma o nome, e nunca o valor
```

Depois de gravado, **ninguém lê de volta**: nem você, nem o painel. Se perdeu, gere outro no serviço de origem.

| Comando | Faz |
| --- | --- |
| `wrangler secret put NOME` | Grava e publica |
| `wrangler secret delete NOME` | Apaga e publica |
| `wrangler secret bulk arquivo.json` | Grava vários |
| `wrangler versions secret put NOME` | Grava **sem** publicar |

Não escreva o valor na linha de comando. Ele ficaria no histórico do terminal.

## Trocar sem parar o site

**Uma troca de chave sem queda**

```fluxo
Crie a chave nova no serviço, sem apagar a antiga
Grave a nova com wrangler secret put
Teste uma operação de verdade
Apague a antiga no serviço
```

```ramos
O segredo não chega ao código
Veja onde você está rodando
No computador -> está no .dev.vars? O nome é idêntico?
No ar -> aparece em wrangler secret list?
Num ambiente de testes -> cada ambiente tem os seus; use --env
Há .dev.vars e .env juntos -> o Wrangler lê só o .dev.vars
```

## Quando há muitos Workers

Dez Workers usando a mesma chave significam dez lugares para trocar. O [Secrets Store](/conceitos/secrets-store), em beta em dezembro de 2026, guarda um valor na **conta** e o empresta a vários Workers. E, para chamar AWS, Google ou provedores de IA, existem credenciais federadas, que dispensam a chave fixa.

> [!nao] `process.env` também funciona
>
> Com data de compatibilidade a partir de abril de 2025 e o modo Node ligado, `process.env.NOME` devolve o mesmo valor. Ajuda bibliotecas que esperam isso. No seu código, prefira `env`.

> [!atencao] Vazou, troque
>
> Apagar o commit não resolve, porque o histórico já pode ter sido copiado por um robô em segundos. A única correção é **gerar outra chave** e invalidar a antiga no serviço de origem.
