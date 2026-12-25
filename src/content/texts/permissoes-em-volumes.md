```text
Error: EACCES: permission denied, open '/app/uploads/foto.png'
```

Para o kernel, dono é um **número**. O usuário `node` da imagem é o 1000. Se a pasta é do 0, o root, ele não escreve.

```bash
docker exec api id              # quem eu sou lá dentro
docker exec api ls -ln /app     # -n mostra os números
```

## Bind mount: arquivos do root na sua pasta

O container rodou como root e criou `dist/`. Agora você não consegue apagar. Rode com o **seu** número:

```bash
docker run --rm -u "$(id -u):$(id -g)" -v "$PWD":/app -w /app \
  node:24-bookworm-slim npm run build
```

## Volume: a pasta nasce do root

Crie a pasta, com o dono certo, **antes** do `USER`. O volume novo copia as permissões dela:

```dockerfile
RUN mkdir -p /app/uploads && chown node:node /app/uploads
USER node
```

O volume já existe, com o dono errado? Conserte uma vez:

```bash
docker run --rm -v uploads:/d alpine chown -R 1000:1000 /d
```

> [!nao] `chmod -R 777`
>
> "Resolve", e qualquer processo passa a poder trocar os seus arquivos. O problema era o **dono**.

> [!atencao] No Docker Desktop, some e reaparece
>
> No Windows e no macOS, a pasta compartilhada costuma ajustar os donos sozinha. Funciona no notebook e quebra no servidor Linux. Teste em um Linux antes.
