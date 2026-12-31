> [!definicao]
>
> O **Procfile** é um arquivo de texto que diz ao Heroku quais programas o seu projeto tem e como ligar cada um.

> [!analogia] A escala do restaurante
>
> Na parede da cozinha: "**salão**: Ana. **cozinha**: Beto. **limpeza antes de abrir**: Caio." Cada um sabe o seu papel. O cliente só conversa com quem está no salão.

```animacao
escala-do-restaurante-heroku
```

## O arquivo

```text Procfile
web: node index.js
worker: node fila.js
release: node migrar.js
```

| Nome | Papel |
| --- | --- |
| `web` | Atende a internet. Precisa escutar em `process.env.PORT` |
| `worker` | Trabalha nos fundos: fila, e-mail, relatório. O nome é livre |
| `release` | Roda uma vez a cada versão, antes de ir ao ar. Veja [release phase](/conceitos/release-phase) |

## E se não houver Procfile?

Em Node, o Heroku usa o `npm start`. Para um app com um processo só, dá na mesma. Escreva o Procfile assim que tiver um segundo.

## Tipo de processo × quantidade

O Procfile diz **o que existe**. O `ps:scale` diz **quantos ligar**:

```bash
heroku ps:scale web=1 worker=1
```

Um `worker` novo no Procfile começa com zero dynos. Se a sua fila não anda depois do deploy, é isso.

## Teste em casa

```bash
heroku local
heroku local web
```

O `heroku local` lê o Procfile e o `.env`, e usa a porta 5006 se você não escolher outra.

## Erros de digitação que custam uma hora

| Escreveu | O que acontece |
| --- | --- |
| `Procfile.txt` | Ignorado |
| `procfile` | Ignorado: Linux diferencia maiúscula |
| Arquivo dentro de `api/` com a raiz publicada | Ignorado |
| `web node index.js` | Falta o dois-pontos |

> [!sim] Um processo, um trabalho
>
> API e fila em dynos separados: se a fila trava, a API continua respondendo.

> [!nao] `web: npm run dev`
>
> O modo de desenvolvimento reinicia ao mudar arquivos e gasta memória à toa.

> [!atencao] A ideia saiu daqui para o mundo
>
> Dokku, App Platform e outras ferramentas também leem Procfile. O arquivo pode ir junto se você mudar de casa.
