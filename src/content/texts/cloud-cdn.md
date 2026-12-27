> [!definicao]
>
> A **Cloud CDN** guarda cópias das respostas nos pontos do Google espalhados pelo mundo. O visitante recebe do ponto **mais próximo**, e o seu servidor nem fica sabendo.

> [!analogia] A banca de jornal
>
> O jornal é impresso em um lugar só. Mas ninguém viaja até a gráfica: compra na **banca da esquina**. De manhã, a banca recebe a pilha. E, quando sai a edição do dia seguinte, a velha **perde a validade**.

```animacao
banca-da-esquina
```

## Ligar

A CDN é uma opção do balanceador:

```hcl cdn.tf
resource "google_compute_backend_bucket" "site" {
  name        = "loja-site"
  bucket_name = google_storage_bucket.estaticos.name
  enable_cdn  = true

  cdn_policy {
    cache_mode        = "CACHE_ALL_STATIC"
    default_ttl       = 3600  # quando a origem não diz nada
    max_ttl           = 86400 # o teto, mesmo que a origem peça mais
    client_ttl        = 3600  # o que o navegador guarda
    negative_caching  = true  # guarda 404 por pouco tempo
    serve_while_stale = 86400 # origem caiu? Entrega a cópia velha

    cache_key_policy {
      # só este parâmetro muda a resposta; utm_source não
      query_string_whitelist = ["v"]
    }
  }
}
```

## Três modos

| Modo | O que guarda |
| --- | --- |
| `CACHE_ALL_STATIC`, o padrão | Arquivos estáticos, e o que a origem mandar guardar |
| `USE_ORIGIN_HEADERS` | Só o que a origem mandar, com `Cache-Control` |
| `FORCE_CACHE_ALL` | **Tudo**, sem perguntar |

> [!nao] FORCE_CACHE_ALL em uma API
>
> A página "meus pedidos" da Ana é guardada, e o próximo visitante vê os pedidos dela. É um vazamento de dados, e acontece com gente experiente. Esse modo só serve para um bucket de arquivos públicos.

## A chave do cache

A CDN reconhece uma cópia pelo endereço completo. `foto.jpg?utm_source=insta` e `foto.jpg?utm_source=zap` seriam **duas** cópias da mesma foto. Diga quais parâmetros importam, e o acerto sobe.

## Trocar um arquivo

O melhor jeito é **não** limpar nada: publique `app.9f3c2.js` com validade de um ano e mude o nome a cada versão. O HTML, que aponta para ele, fica com validade curta.

Para uma emergência:

```bash
gcloud compute url-maps invalidate-cdn-cache loja --path="/produtos/*" --async
```

> [!atencao] Limpar não é botão de publicar
>
> Há limite de pedidos por minuto, e o navegador de quem já visitou continua com a cópia dele. Quem depende de limpar o cache a cada publicação vai ter cliente vendo a versão velha.

## Está funcionando?

```bash
curl -sI https://loja.example/app.9f3c2.js | grep -iE 'age|cache'
```

O cabeçalho `Age` mostra há quantos segundos a cópia está ali. Sempre zero ou ausente? Não está guardando. Os motivos comuns são resposta com `Set-Cookie`, `Cache-Control: private` ou falta de validade.

## Conteúdo restrito

| Ferramenta | Para |
| --- | --- |
| **URL assinada** da CDN | Um arquivo, por um tempo |
| **Cookie assinado** | Uma área inteira, como um curso em vídeo |
| **Media CDN** | Vídeo e downloads enormes, com a rede do YouTube |

> [!dominio]
>
> Além de rapidez, a CDN é **economia e proteção**. A saída por ela custa menos do que direto do bucket. E, em um pico, um milhão de pessoas pedindo a mesma foto viram poucos pedidos à origem: a CDN junta os que chegam ao mesmo tempo e busca **uma vez só**.
