> [!definicao]
>
> Um **pipeline** é uma fila de apps do mesmo projeto. O código entra no começo, e só chega à produção por **promoção**.

> [!analogia] O ensaio com figurino
>
> A peça estreia com o **mesmo** cenário e as mesmas roupas do último ensaio. Costurar roupa nova na noite da estreia é pedir para algo rasgar.

```animacao
ensaio-com-figurino-heroku
```

## Montar

Crie dois apps e junte:

```bash
heroku create recados-ensaio
heroku pipelines:create recados -a recados-api --stage production
heroku pipelines:add recados -a recados-ensaio --stage staging
```

Ligue o GitHub só no **ensaio**. Assim, juntar na `main` publica no ensaio, e a produção espera por você.

## Promover

```bash
heroku pipelines:promote -a recados-ensaio
```

O Heroku copia o **mesmo pacote**. A [release phase](/conceitos/release-phase) roda de novo, agora com o banco de produção.

## O front é diferente

`VITE_API_URL` é escrita no JavaScript durante o build. Promover leva o endereço do **ensaio** para a produção. Duas saídas: ler o endereço ao ligar, ou construir o front uma vez em cada etapa.

## Review apps

1. No pipeline, conecte o repositório do GitHub em **Settings**.
2. Crie o arquivo na raiz:

```json app.json
{
  "name": "recados-api",
  "addons": ["heroku-postgresql:essential-0"],
  "env": {
    "WEB_URL": { "value": "https://recados.exemplo.com" }
  },
  "scripts": {
    "postdeploy": "node popular.js"
  }
}
```

3. Clique em **Enable Review Apps** e escolha criar sozinho a cada pull request e apagar quando ficar parado.

O `postdeploy` roda uma vez, quando o app nasce. É o lugar de criar dados de teste.

> [!sim] Banco de review sempre novo
>
> Cada review app cria o seu. Nunca aponte para o de produção.

> [!nao] Deixar vinte review apps abertos
>
> Cada um tem dyno e banco, cobrados como qualquer app. Marque a opção de destruir os parados.

> [!atencao] Promover leva código, e não variável
>
> Uma config var nova precisa ser criada na produção **antes** da promoção.
