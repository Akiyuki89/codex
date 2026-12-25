```animacao
mesma-imagem-ate-producao
```

> [!nao] Um build por ambiente
>
> `docker build -f Dockerfile.prod`. Entre um build e outro, uma dependência mudou. O que foi testado em homologação **não é** o que está em produção.

> [!sim] Um build, vários ambientes
>
> O mesmo digest passa por todos. Só as variáveis mudam.

## Dar uma tag nova sem reconstruir

```bash
docker buildx imagetools create \
  -t ghcr.io/minha-org/api:1.4.0 \
  ghcr.io/minha-org/api:sha-9f2c1ab
```

Ele cria outro nome no registry para o **mesmo digest**, sem baixar nada.

## Entre registries

Se produção usa outra conta, copie a imagem em vez de refazer:

```bash
docker buildx imagetools create \
  -t registry-prod.exemplo.com/api:1.4.0 \
  registry-homolog.exemplo.com/api@sha256:9f2c…
```

## Voltar atrás

```fluxo
Pegar o digest da versão anterior
Apontar o deploy para ele
Esperar ficar saudável
Só então investigar
```

> [!atencao] A imagem volta, o banco não
>
> Se a versão nova mudou uma tabela, a antiga pode não funcionar com ela. Veja [Migrations em containers](/conceitos/migrations-em-containers).
