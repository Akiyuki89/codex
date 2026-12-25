> [!definicao]
>
> Uma **camada** é o conjunto de arquivos que uma instrução do Dockerfile adicionou, mudou ou apagou. A **imagem** é a pilha dessas camadas, mais uma configuração.

> [!analogia]
>
> São folhas transparentes empilhadas. Você olha de cima e vê o desenho completo, mas cada folha continua separada, e a de baixo pode servir para outro desenho.

## Quem cria camada

- **Criam arquivos:** `FROM`, `RUN`, `COPY`, `ADD` e `WORKDIR`, quando a pasta não existe.
- **Mudam só a configuração:** `CMD`, `ENTRYPOINT`, `ENV`, `EXPOSE`, `USER`, `LABEL`.

## A ordem muda tudo

No build, o Docker reaproveita as camadas que não mudaram. Mas, quando uma muda, **todas as de baixo dela no arquivo** são refeitas.

```animacao
cache-de-camadas
```

> [!nao] Código antes das dependências
>
> ```dockerfile
> COPY . .
> RUN npm ci
> ```
>
> Mudou uma vírgula em qualquer arquivo? Lá vem o `npm ci` inteiro.

> [!sim] Dependências antes do código
>
> ```dockerfile
> COPY package.json package-lock.json ./
> RUN npm ci
> COPY . .
> ```
>
> O `npm ci` só roda de novo quando o `package-lock.json` muda.

> [!dominio]
>
> Do que **muda menos** para o que **muda mais**.

## Camadas são divididas

Dez imagens feitas sobre `node:24-bookworm-slim` guardam essa base **uma vez** no disco. E, no `push` e no `pull`, só viajam as camadas que faltam do outro lado.

## Apagar não emagrece

```dockerfile
RUN curl -fsSLO https://exemplo.com/pacote.tar.gz
RUN tar xzf pacote.tar.gz
RUN rm pacote.tar.gz
```

O `rm` só **esconde** o arquivo. Ele continua na primeira camada, e a imagem continua do mesmo tamanho. Baixe, use e apague na **mesma** instrução:

```dockerfile
RUN curl -fsSL https://exemplo.com/pacote.tar.gz | tar xz
```

> [!atencao] Vale também para senhas
>
> Uma senha copiada e apagada depois continua lá, e qualquer pessoa com a imagem consegue tirar. Veja em [Segredos no build](/conceitos/segredos-no-build).
