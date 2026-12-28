> [!definicao]
>
> O **Container Registry** (DOCR) guarda as suas **imagens de contêiner** em um lugar privado. Você envia (*push*) do seu computador ou do CI, e o servidor busca (*pull*) na hora de rodar.

> [!analogia] A estante da biblioteca
>
> Cada livro tem um lugar e uma **edição**. Quem quer ler pede “o tal, 3ª edição”, e recebe exatamente aquela. Se todos os livros tivessem só a etiqueta “a mais nova”, duas pessoas poderiam sair com livros diferentes achando que são iguais.

```animacao
estante-de-edicoes-digitalocean
```

## Planos

Preços por mês, em 27/12/2026.

| Plano | Repositórios | Espaço | Preço |
| --- | --- | --- | --- |
| Starter | 1 | 500 MiB | Gratuito |
| Basic | 5 | 5 GiB | US$ 5 |
| Professional | Sem limite, em até 10 registries | 100 GiB | US$ 20 |

Nos pagos, cada GiB a mais custa US$ 0,02. O **repositório** é o lugar de um programa, como `quiosque-api`, com todas as versões dele.

## Criar e enviar

```bash
doctl registry create quiosque --subscription-tier basic --region nyc3
doctl registry login
docker build --platform linux/amd64 -t registry.digitalocean.com/quiosque/api:3f9c2a1 .
docker push registry.digitalocean.com/quiosque/api:3f9c2a1
```

```hcl registry.tf
resource "digitalocean_container_registry" "quiosque" {
  name                   = "quiosque"
  subscription_tier_slug = "basic"
  region                 = "nyc3"
}
```

O nome precisa ser único em toda a DigitalOcean, e não só na sua conta. A região não muda depois.

## Ligar a quem usa

| Quem | Como |
| --- | --- |
| [DOKS](/conceitos/doks) | `doctl kubernetes cluster registry add quiosque` |
| [App Platform](/conceitos/deploy-no-app-platform) | Escolha a imagem como origem do componente |
| Droplet | `doctl registry login --read-only` dentro dele |
| CI | Um [token](/conceitos/tokens-da-digitalocean) só com acesso ao registry |

## A etiqueta certa

- `api:3f9c2a1`: o commit que gerou a imagem. Nunca muda.
- `api:1.4.0`: a versão que as pessoas entendem.
- `api:latest`: “a última que alguém enviou”. Ruim para produção, porque ninguém sabe qual é.

## Limpar

Apagar uma etiqueta não devolve o espaço: as camadas continuam lá. Quem as remove é a **coleta de lixo** (*garbage collection*).

```bash
doctl registry repository list-v2
doctl registry repository delete-tag api 3f9c2a1
doctl registry garbage-collection start --include-untagged-manifests
```

Durante a coleta, o registry fica **só para leitura**: não aceita envios. Uma versão automática, sem essa pausa, está em prévia pública (27/12/2026).

> [!sim] Rode a limpeza em horário calmo
>
> Agende uma vez por semana, de madrugada, guardando as dez últimas versões. A fatura para de crescer sozinha.

> [!nao] Senha dentro da imagem
>
> Quem baixa a imagem lê tudo o que há nela, inclusive o que foi apagado em uma camada seguinte. Segredo entra na hora de rodar, por variável.

> [!atencao] Imagem do Mac no servidor
>
> Um computador com chip Apple gera imagem ARM. Os Droplets e nós comuns são AMD64, e o erro é `exec format error`. O `--platform linux/amd64` do exemplo evita isso.
