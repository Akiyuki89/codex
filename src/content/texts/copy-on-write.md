```animacao
copia-na-escrita
```

- **Ler:** procura de cima para baixo e usa o primeiro que achar.
- **Alterar:** **copia** o arquivo para cima e muda a cópia. É o *copy-on-write*.
- **Apagar:** põe uma marca dizendo "não existe". O original continua na imagem.

```bash
docker diff api
```

```text Resultado
C /app
A /app/uploads/foto.png
D /app/README.md
```

`A` é adicionado, `C` é alterado e `D` é apagado.

## O custo

A primeira mudança em um arquivo de 2 GB copia os 2 GB. Por isso, banco de dados na camada gravável é lento, além de perigoso.

## Quem cuida disso

É o *storage driver*. Em instalações novas do Docker 29 em diante, as imagens ficam no **containerd image store**. Quem atualizou de uma versão antiga continua com o `overlay2`. No dia a dia, você não percebe a diferença.

```bash
docker info --format '{{.Driver}}'   # overlayfs (containerd) ou overlay2
docker ps -s                         # quanto cada container gravou
```

> [!nao] `docker commit` para salvar o trabalho
>
> Ele transforma a camada em uma imagem, e ninguém nunca mais vai saber o que há nela. O que presta vai para o **Dockerfile**.
