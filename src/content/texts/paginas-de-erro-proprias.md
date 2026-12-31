> [!definicao]
>
> Quando o seu servidor cai, o visitante vê uma tela **da Cloudflare**, em inglês. Com **Custom Errors**, ele vê uma página **sua**, guardada na borda, que aparece mesmo com o servidor desligado.

> [!analogia] A placa de "volto já"
>
> A porta fechada e escura assusta: *a loja faliu?* A mesma porta com uma placa escrita à mão, "**volto às 14h, qualquer coisa ligue**", acalma. O problema é igual, e a sensação é outra.

```animacao
placa-de-volto-ja-cloudflare
```

## Duas ferramentas

| | Error Pages | Custom Error Rules |
| --- | --- | --- |
| Escolhe por | Tipo de erro da Cloudflare | Filtro: código, caminho, nome |
| Vale para erro da sua origem | Só no Enterprise | Sim, de `400` para cima |
| Pode trocar o código | Não | Sim |
| Quem vence se as duas valem | | **Esta** |

As duas pedem plano pago, em dezembro de 2026: **Pro** com 25 regras, **Business** com 50 e **Enterprise** com 300. No Free, a tela é a padrão. Sem plano pago, a página pode ser feita com um [Worker](/conceitos/o-que-e-um-worker).

## O que escrever nela

Uma boa página de erro responde a três perguntas de quem está do outro lado: *foi culpa minha? perdi alguma coisa? o que faço agora?*

```html erro.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <title>Voltamos já</title>
    <style>
      body { font: 18px/1.6 system-ui; max-width: 34rem; margin: 15vh auto; padding: 0 1rem; }
      small { color: #666; }
    </style>
  </head>
  <body>
    <h1>O site está fora do ar por alguns minutos</h1>
    <p>O problema é nosso, e já estamos cuidando dele. Seu pedido não foi cobrado.</p>
    <p>Precisa de ajuda agora? Ligue para (11) 5555-0100.</p>
    <small>Código para o suporte: ::RAY_ID::</small>
  </body>
</html>
```

O trecho `::RAY_ID::` é trocado pela Cloudflare pelo [número daquele pedido](/conceitos/ray-id). Existem também `::CLIENT_IP::` e `::GEO::`. Só prometa "não foi cobrado" se for verdade.

## Cuidando do tamanho

Você informa um **endereço**, e a Cloudflare busca a página, junta CSS, scripts e imagens em um arquivo só e guarda. O resultado não pode passar de cerca de **1,5 MB**. Imagens entram convertidas em texto, o que as deixa um terço maiores:

```js tamanho.mjs
import { statSync } from "node:fs";
const pagina = statSync("erro.html").size;
const emTexto = (bytes) => Math.ceil(bytes / 3) * 4;   // base64

for (const [nome, foto] of [["sem foto", 0], ["foto de 200 KB", 200_000], ["foto de 1,2 MB", 1_200_000]]) {
  const total = pagina + emTexto(foto);
  console.log(nome.padEnd(16), (total / 1e6).toFixed(2), "MB", total < 1_500_000 ? "cabe" : "não cabe");
}
```

O resultado:

```text saída
sem foto         0.00 MB cabe
foto de 200 KB   0.27 MB cabe
foto de 1,2 MB   1.60 MB não cabe
```

Prefira a primeira linha. Quem está vendo um erro já esperou demais.

## Criando

**Pelo tipo de erro.** Em **Error Pages**, escolha a linha, por exemplo **500 class errors**, e informe o endereço da sua página. Para essa família, a página precisa conter o marcador `::CLOUDFLARE_ERROR_500S_BOX::`, que vira a caixa com os detalhes técnicos. Os códigos `500`, `501`, `503` e `505` ficam de fora dessa ferramenta.

**Por regra.** Em **Rules**, crie uma **Custom Error Rule** com um filtro e o conteúdo:

```text filtros comuns
http.response.code in {500 502 503 504}
http.response.code eq 404 and starts_with(http.request.uri.path, "/produtos/")
http.response.code ge 520 and http.response.code le 526
```

A API pode receber outro formato no lugar de HTML. Um aplicativo que espera JSON quebra se receber uma página:

```json erro-da-api.json
{ "erro": "servico_indisponivel", "mensagem": "Tente de novo em alguns minutos." }
```

## Não esconda o erro

A regra permite trocar o código que o visitante recebe. **Não troque para 200.** Um buscador que recebe "200, tudo certo" com um aviso de manutenção guarda o aviso no lugar da sua página. Um `503` diz a ele: volte depois.

```ramos
Que código deixar
O que aconteceu?
Servidor fora do ar -> mantenha o 5xx
Manutenção planejada -> 503
Página que não existe -> 404
Bloqueio de segurança -> 403
```

> [!nao] Apagar a página achando que ainda está ligada ao endereço
>
> A borda guardou uma **cópia**. Se você corrigir o telefone na página original, a cópia continua com o antigo até você mandar buscar de novo. Anote isso no roteiro de quem mantém o site.

> [!atencao] Guarde o endereço original sem depender da origem
>
> Hospede a página de erro longe do servidor principal. Se um dia precisar atualizar a cópia no meio de uma queda, ela ainda estará acessível.
