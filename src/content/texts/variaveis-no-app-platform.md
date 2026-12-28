> [!definicao]
>
> Uma **variável de ambiente** é um **bilhete** que a plataforma entrega ao programa quando ele liga: “o banco está aqui”, “o nível de registro é este”. O código é o mesmo em todo lugar; o bilhete muda.

> [!analogia] O bilhete na porta da geladeira
>
> A diarista é a mesma em três casas. Em cada uma há um **bilhete** diferente: “aqui o sabão é o azul”. Ninguém ensina de novo a limpar. E a senha do cofre não vai no bilhete aberto, vai em um **envelope fechado**.

```animacao
bilhete-na-geladeira-digitalocean
```

## Escopo e tipo

```yaml .do/app.yaml
name: quiosque
region: nyc

envs:
  - key: AMBIENTE
    scope: RUN_AND_BUILD_TIME
    value: producao

services:
  - name: api
    github:
      repo: ana/quiosque
      branch: main
    source_dir: api
    http_port: 3000
    instance_size_slug: apps-s-1vcpu-1gb
    instance_count: 1
    envs:
      - key: DATABASE_URL
        scope: RUN_TIME
        value: ${db.DATABASE_URL}
      - key: CHAVE_DO_PAGAMENTO
        scope: RUN_TIME
        type: SECRET
        value: troque-no-painel

databases:
  - name: db
    engine: PG
    production: false
```

| Escopo | Existe quando |
| --- | --- |
| `RUN_TIME` | O programa está rodando |
| `BUILD_TIME` | A imagem está sendo construída |
| `RUN_AND_BUILD_TIME` | Nos dois momentos |

O que está em `envs` na raiz vale para todos os componentes. Se um componente repete o nome, vale o dele.

## Variáveis de ligação

Entre `${ }`, a plataforma preenche o valor certo:

| Escreva | Vira |
| --- | --- |
| `${APP_URL}` | O endereço público do app |
| `${db.DATABASE_URL}` | A ligação completa com o banco `db` |
| `${db.DATABASE_PRIVATE_URL}` | A mesma, pela rede privada |
| `${api.PRIVATE_URL}` | O endereço interno do serviço `api` |
| `${_self.COMMIT_HASH}` | O commit que está no ar |

`db` e `api` são os **nomes** que você deu no app spec. Se o banco for recriado, o valor muda sozinho.

Por padrão, `DATABASE_URL` usa o caminho **público**. Com o app ligado à mesma [VPC](/conceitos/dominios-e-rede-no-app-platform) do banco, prefira `DATABASE_PRIVATE_URL`.

## Segredos

Com `type: SECRET`, ou a opção **Encrypt** no painel, o valor é cifrado. Quando você baixa o spec, ele aparece como `EV[1:...]`. Esse texto cifrado pode ficar no arquivo, porque só a plataforma, naquele app, consegue abri-lo.

**Um segredo novo sem passar pelo Git**

```fluxo
Crie a variável no painel e marque Encrypt
Baixe o spec: doctl apps spec get
O valor já vem cifrado
Guarde esse arquivo no Git
```

Quem tem acesso ao **console** do app consegue ver o valor aberto, porque o programa precisa dele assim.

> [!sim] Falhe na partida
>
> No começo do programa, confira se as variáveis obrigatórias existem e pare com uma mensagem clara. É melhor a publicação falhar do que descobrir na primeira compra.

> [!nao] Segredo em site estático
>
> Tudo o que o navegador recebe é público. Uma chave posta em variável de build de um site em React aparece no código-fonte da página. Só o serviço, no servidor, guarda segredo.

> [!atencao] Trocar a variável reinicia tudo
>
> O programa lê o bilhete ao ligar. Por isso, mudar um valor dispara uma publicação. Não é um interruptor para mexer várias vezes ao dia.
