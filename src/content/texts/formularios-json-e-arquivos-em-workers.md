> [!definicao]
>
> Um formulário, uma API e um envio de foto chegam ao Worker em **formatos diferentes**. O cabeçalho **`content-type`** diz qual é. O seu trabalho é ler do jeito certo e **conferir tudo** antes de guardar.

> [!analogia] O balcão dos Correios
>
> Carta vai numa janela, caixa em outra, e quem traz um cachorro recebe um "não" gentil. A atendente **pesa antes** de aceitar e olha a etiqueta. Se está escrito "livros" e a caixa faz tique-taque, a etiqueta não basta.

```animacao
balcao-de-encomendas-cloudflare
```

## Um Worker, três tipos de corpo

```js index.js
const erro = (status, mensagem) => Response.json({ erro: mensagem }, { status });
const LIMITE = 200_000;                                   // 200 KB

export default {
  async fetch(request) {
    const tipo = (request.headers.get("content-type") ?? "").split(";")[0];
    if (Number(request.headers.get("content-length")) > LIMITE) return erro(413, "grande demais");

    if (tipo === "application/json") {
      let dados;
      try { dados = await request.json(); } catch { return erro(400, "isso não é JSON"); }
      return cadastrar(dados);
    }
    if (tipo === "application/x-www-form-urlencoded") {
      return cadastrar(Object.fromEntries(await request.formData()));
    }
    if (tipo === "multipart/form-data") {
      const foto = (await request.formData()).get("foto");
      if (!(foto instanceof File)) return erro(400, "mande o campo foto");
      const real = await descobrirTipo(foto);
      if (!real) return erro(415, `${foto.name} diz ser ${foto.type}, mas não é imagem`);
      return Response.json({ arquivo: foto.name, bytes: foto.size, tipo: real });
    }
    return erro(415, "formato não aceito");
  },
};

function cadastrar({ nome, idade }) {
  const problemas = [];
  if (typeof nome !== "string" || nome.trim().length < 2) problemas.push("nome curto");
  const n = Number(idade);
  if (!Number.isInteger(n) || n < 0 || n > 130) problemas.push("idade inválida");
  return problemas.length ? erro(422, problemas.join(", ")) : Response.json({ nome: nome.trim(), idade: n }, { status: 201 });
}

async function descobrirTipo(arquivo) {                   // olha os primeiros bytes
  const b = new Uint8Array(await arquivo.slice(0, 4).arrayBuffer());
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}
```

```text sete entregas no balcão
{"nome":"Ana","idade":31} (201)
{"erro":"isso não é JSON"} (400)
{"nome":"Rui","idade":40} (201)
{"erro":"nome curto, idade inválida"} (422)
{"arquivo":"flor.png","bytes":23,"tipo":"image/png"} (200)
{"erro":"foto.png diz ser image/png, mas não é imagem"} (415)
{"erro":"grande demais"} (413)
```

O penúltimo se chamava `foto.png`, e o `curl` informou `image/png`. **Os primeiros bytes** contaram a verdade.

## Qual leitura usar

| `content-type` | Vem de | Leia com |
| --- | --- | --- |
| `application/json` | Uma API ou o seu JavaScript | `request.json()` |
| `application/x-www-form-urlencoded` | Um formulário HTML comum | `request.formData()` |
| `multipart/form-data` | Um formulário com arquivo | `request.formData()` |
| `image/jpeg`, `application/pdf`... | O arquivo puro no corpo | `request.body` |

## Os códigos certos

| Código | Quando |
| --- | --- |
| **400** | O formato está quebrado |
| **413** | Grande demais |
| **415** | Um tipo que você não aceita |
| **422** | O formato está certo, e os valores não fazem sentido |

Junte **todos** os problemas numa resposta só. Ninguém gosta de corrigir um campo, enviar e descobrir o próximo.

## Arquivos grandes

`formData()` lê o corpo **inteiro na memória**, e o isolate tem 128 MB para todos os pedidos daquele momento. Para arquivos de verdade:

```ramos
Como receber o arquivo?
Pense no tamanho
Até alguns MB -> formData, como no exemplo
Dezenas de MB -> mande o arquivo puro e passe request.body direto ao R2
Centenas de MB ou mais -> dê uma URL assinada, e o navegador envia direto ao R2
```

O limite do pedido depende do **plano do domínio**: em dezembro de 2026, 100 MB no Free e no Pro, 200 MB no Business. Veja [enviar e baixar no R2](/conceitos/enviar-e-baixar-no-r2) e [URL assinada](/conceitos/url-assinada-no-r2).

## Proteja o formulário

- Ponha o [Turnstile](/conceitos/turnstile) contra robôs.
- Limite os envios por pessoa.
- Nunca use o nome do arquivo recebido como nome no armazenamento. Crie um: `crypto.randomUUID()`.
- Ao mostrar o texto de volta numa página, [escape o HTML](/conceitos/cross-site-scripting-xss).

> [!nao] O `content-length` pode faltar
>
> Quem envia aos pedaços não informa o tamanho, e a conferência do início passa. Para um limite rígido, conte os bytes enquanto lê, ou use o middleware `bodyLimit` do [Hono](/conceitos/hono-em-workers).

> [!atencao] A validação da página não vale aqui
>
> O `required` e o `maxlength` do HTML ajudam a pessoa honesta. Com um comando no terminal, qualquer um pula a sua página e fala direto com o Worker. A conferência **que protege** é sempre a do servidor.
