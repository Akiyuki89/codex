```bash
docker run -d --name web -p 127.0.0.1:8080:80 nginx:alpine
```

Abra `http://localhost:8080`. Você tem um servidor web, sem instalar nenhum.

```animacao
passos-do-docker-run
```

## Lendo o comando

```text
docker run  -d --name web -p 127.0.0.1:8080:80   nginx:alpine   [comando]
            └── opções do Docker ──────────────┘  └─ imagem ─┘  └ roda dentro
```

A ordem importa. O que vem **depois** da imagem é entregue ao programa de dentro.

- **`-d`:** roda em segundo plano e devolve o terminal.
- **`--name web`:** um nome seu. Sem ele, o Docker inventa um, como `quirky_turing`.
- **`-p 8080:80`:** porta da sua máquina, dois pontos, porta do container.
- **`-e NOME=valor`:** uma variável de ambiente.
- **`--rm`:** apaga o container quando ele terminar.
- **`-it`:** liga o seu teclado e um terminal.

## Entrar em um Linux descartável

```bash
docker run --rm -it alpine sh
```

Você está em outro sistema. Crie arquivos, instale coisas, quebre tudo. Ao sair com `exit`, ele some.

## Usar uma ferramenta sem instalar

```bash
docker run --rm -v "$PWD":/app -w /app node:24-alpine node --version
```

## O container dura o tempo do processo

```bash
docker run --name ola alpine echo "oi"
docker ps        # não aparece
docker ps -a     # aparece: Exited (0)
```

O `echo` terminou, então o container parou. Não é erro.

> [!atencao] "Meu container sobe e morre na hora"
>
> Quase sempre o processo principal terminou ou foi para segundo plano. Um container precisa de **um processo em primeiro plano**. Veja o motivo com `docker logs NOME`.
