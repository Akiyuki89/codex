Com cache, plataformas, tags e atestados, o `docker build` vira um comando de dez linhas. O Bake guarda isso em um arquivo:

```hcl docker-bake.hcl
variable "TAG" {
  default = "dev"
}

group "default" {
  targets = ["api", "web"]
}

target "comum" {
  platforms = ["linux/amd64"]
}

target "api" {
  inherits   = ["comum"]
  context    = "."
  dockerfile = "apps/api/Dockerfile"
  tags       = ["ghcr.io/minha-org/api:${TAG}"]
}

target "web" {
  inherits   = ["comum"]
  context    = "."
  dockerfile = "apps/web/Dockerfile"
  tags       = ["ghcr.io/minha-org/web:${TAG}"]
}
```

```bash
docker buildx bake --print            # mostra, sem construir
docker buildx bake                    # api e web, em paralelo
TAG=1.4.0 docker buildx bake api --push
```

## Quando vale

> [!sim] Use
>
> Várias imagens no mesmo repositório, ou o mesmo build no notebook e no CI.

> [!nao] Não precisa
>
> Uma imagem só, com um `docker build -t x .`. Um arquivo a mais seria enfeite.

> [!sim] Já tem um Compose?
>
> O Bake lê o `compose.yaml` também. `docker buildx bake -f compose.yaml` constrói os serviços que têm `build`.
