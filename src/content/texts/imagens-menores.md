## Primeiro, descubra o peso

```bash
docker image ls minha-api
docker history minha-api
docker run --rm -it -v /var/run/docker.sock:/var/run/docker.sock wagoodman/dive minha-api
```

O `dive` abre a imagem camada por camada e mostra os arquivos de cada uma.

## Onde cortar, do maior ganho para o menor

```animacao
imagem-emagrece
```

1. **Multi-stage:** compilador e código-fonte ficam para trás.
2. **Base `slim`:** a `node:24` completa passa de 1 GB, e a `slim` fica na casa dos 300 MB.
3. **Só dependências de produção:** `npm ci --omit=dev`.
4. **`.dockerignore`:** `.git`, testes e imagens de exemplo não entram.
5. **Limpeza na mesma instrução:** a lista do `apt` não fica.

> [!nao] Limpar depois
>
> ```dockerfile
> RUN apt-get install -y build-essential
> RUN apt-get purge -y build-essential
> ```
>
> A segunda linha **aumenta** a imagem. A primeira camada continua lá.

> [!dominio]
>
> O tamanho total pesa no **primeiro** download. Nos seguintes, só pesa a camada que mudou. Uma imagem de 400 MB bem ordenada pode publicar mais rápido do que uma de 150 MB que muda inteira.

> [!atencao] Não troque segurança por 20 MB
>
> Migrar para Alpine e passar dois dias atrás de um pacote que não compila não é otimização. Pare quando o ganho ficar pequeno.
