> [!definicao]
>
> **Comprimir** é escrever a resposta de um jeito mais curto antes de enviar. O navegador **desfaz** sozinho. Em JSON e HTML, cheios de repetição, o tamanho cai bastante. Custa um pouco de processador de cada lado.

> [!analogia] O casaco no saco a vácuo
>
> Dobrado, o casaco ocupa meia mala. No **saco a vácuo**, vira uma folha. Na chegada, você abre, e ele volta ao normal. Vale para casaco, que é cheio de ar. **Uma pedra** no saco a vácuo continua do mesmo tamanho, e você perdeu tempo fechando.

```animacao
casaco-a-vacuo-express
```

## Ligar

```bash
npm install compression
npm install --save-dev @types/compression
```

```ts app.ts
import compression from 'compression'
import express from 'express'

const app = express()

app.use(compression({
  filter: (req, res) => {
    if (req.path === '/eventos') return false // resposta ao vivo
    return compression.filter(req, res)
  },
}))

const livros = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  titulo: `Livro número ${i + 1}`,
  disponivel: true,
}))

app.get('/livros', (req, res) => {
  res.json(livros)
})

app.listen(3000)
```

O `Accept-Encoding` diz o que o cliente sabe abrir. Veja quantos bytes viajam em cada caso:

```bash
for formato in identity gzip br; do
  curl -s -o /dev/null -w "$formato: %{size_download} bytes\n" \
    -H "Accept-Encoding: $formato" http://localhost:3000/livros
done
```

```text Resposta
identity: 28785 bytes
gzip: 2487 bytes
br: 970 bytes
```

```bash
curl -s -o /dev/null -D - http://localhost:3000/livros -H 'Accept-Encoding: gzip, br'
```

```http Cabeçalhos
HTTP/1.1 200 OK
Vary: Accept-Encoding
Content-Encoding: br
Transfer-Encoding: chunked
```

- **`br`** é o Brotli, em geral um pouco menor que o **`gzip`**.
- **`Vary: Accept-Encoding`** avisa os caches do caminho: guarde uma cópia **por formato**.

O exemplo é muito repetitivo, e por isso encolhe tanto. Um JSON comum costuma cair para uma fração do tamanho, e não para tão pouco.

## O que vale comprimir

| Conteúdo | Vale? |
| --- | --- |
| JSON, HTML, CSS, JavaScript, SVG | Sim |
| JPEG, PNG, WebP, vídeo, ZIP | Não. Já estão comprimidos |
| Respostas de poucos bytes | Não. O pacote ignora as menores que 1 KB |

O pacote já faz essa escolha pelo `Content-Type`.

## Quem deve comprimir

Se há um **[Nginx](/conceitos/deploy-do-express) ou uma CDN** na frente, deixe com eles. Fazem isso melhor, e o Node fica livre para o que só ele sabe. Comprimir nos dois lugares é trabalho dobrado, sem ganho.

Para os arquivos do site, melhor ainda é comprimir **uma vez**, no build, e servir o arquivo pronto.

Use o middleware quando o Express fala **direto** com o navegador.

## Respostas ao vivo

Para comprimir bem, o programa junta um pedaço grande antes de enviar. Em [SSE](/conceitos/sse-no-express), isso quer dizer que o aviso **fica preso**. O `filter` do exemplo deixa a rota de fora. A outra saída é chamar `res.flush()`, que o pacote acrescenta à resposta, depois de cada evento.

> [!nao] Aumentar o nível até o máximo
>
> O nível mais alto ganha poucos bytes e gasta muito processador, que é o que [falta ao Node](/conceitos/desempenho-no-express). O padrão já é um bom equilíbrio.

> [!atencao] Segredos e compressão
>
> Comprimir na mesma página um segredo fixo e um texto que o visitante controla permite, em teoria, descobrir o segredo pelo **tamanho**. Tokens de formulário que mudam a cada pedido evitam isso.
