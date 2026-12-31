> [!definicao]
>
> O **Secrets Store** é um cofre da **conta** para chaves e senhas. O [segredo comum](/conceitos/variaveis-e-segredos-em-workers) mora dentro de **um** Worker. O do cofre é guardado uma vez, e vários Workers recebem permissão de usar.

> [!analogia] O claviculário do prédio
>
> Na portaria, um armário guarda **uma** chave de cada sala, com etiqueta. O eletricista pega a da casa de máquinas; a faxineira, a do salão. Trocou a fechadura? Troca-se **uma chave no armário**. Antes, eram oito cópias espalhadas, e ninguém sabia com quem.

```animacao
claviculario-do-predio-cloudflare
```

## O problema das cópias

Oito Workers usam a mesma chave do serviço de frete. O serviço avisa que ela vazou. Você entra em oito lugares e esquece um. Na sexta à noite, um relatório para, e ninguém lembra por quê.

## Usar

O Worker aponta para o cofre, o nome do segredo e o apelido dele no código:

```json wrangler.jsonc
{
  "name": "frete",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "secrets_store_secrets": [
    {
      "binding": "CHAVE_FRETE",
      "store_id": "cofre-de-exemplo",
      "secret_name": "servico-de-frete"
    }
  ]
}
```

```js index.js
export default {
  async fetch(pedido, env) {
    let chave;
    try {
      chave = await env.CHAVE_FRETE.get();
    } catch {
      return new Response("falta configurar o segredo\n", { status: 500 });
    }
    // aqui entraria a chamada ao serviço, com a chave no cabeçalho
    return new Response(`segredo carregado, ${chave.length} letras\n`);
  },
};
```

Repare no **`await` e no `.get()`**. O segredo comum é um texto pronto (`env.CHAVE`). O do cofre precisa ser buscado. Quem migra e esquece disso manda um objeto no cabeçalho, no lugar do texto.

## Ver funcionando

O Wrangler tem um cofre **local** para desenvolvimento. Sem o segredo criado, o Worker avisa; depois de criar, funciona:

```text simulação local: antes e depois de criar
falta configurar o segredo
segredo carregado, 16 letras
```

O comando de criar é este. Sem `--value`, ele pergunta, e o segredo não fica no histórico do terminal:

```bash
npx wrangler secrets-store secret create ID_DO_COFRE \
  --name servico-de-frete --scopes workers            # local
npx wrangler secrets-store secret create ID_DO_COFRE \
  --name servico-de-frete --scopes workers --remote   # na conta
```

> [!nao] O cofre local não é cofre
>
> Sem `--remote`, o valor fica **sem criptografia** numa pasta do projeto. Use sempre um valor de teste e deixe `.wrangler` fora do Git.

## Quem pode o quê

Aqui está a maior vantagem para uma equipe. Existem papéis separados:

| Papel | Vê o nome | Cria e troca | Liga num Worker |
| --- | --- | --- | --- |
| Secrets Store Admin | sim | sim | não |
| Secrets Store Deployer | sim | não | sim |
| Secrets Store Reporter | sim | não | não |
| Super Administrator | sim | sim | sim |

**Ninguém** vê o valor depois de salvo, nem pelo painel nem pela API. Quem publica usa sem conhecer.

## Limites

Em dezembro de 2026, no beta aberto: **um** cofre por conta, até **100** segredos, cada um com até 64 KB. Funcionava com Workers e com o AI Gateway.

## Cofre ou segredo comum?

```ramos
Quem usa a chave?
Um Worker só -> segredo comum, com wrangler secret put
Vários Workers -> Secrets Store
Outro serviço da Cloudflare -> binding, sem chave nenhuma
Um provedor que aceita OIDC -> passe temporário, sem chave fixa
```

A última linha merece atenção: AWS, Google Cloud e outros aceitam **passes temporários**. A própria documentação sugere evitar chave fixa quando dá.

## Trocar sem derrubar

**Troca de uma chave**

```fluxo
Crie a segunda chave no fornecedor
Edite o segredo no cofre
Confira nos logs se as chamadas seguem bem
Cancele a chave antiga no fornecedor
```

As duas chaves convivem por alguns minutos. Cancelar primeiro derruba todos ao mesmo tempo.

> [!atencao] Uma chave, um armário
>
> Quando a segunda cópia de um segredo aparecer, é hora do cofre.
