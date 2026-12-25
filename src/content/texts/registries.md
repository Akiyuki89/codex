```fluxo
docker build: cria na sua máquina
docker push: envia ao registry
docker pull: o servidor baixa
docker run: o servidor executa
```

- **Registry:** o serviço inteiro, como o Docker Hub ou o `ghcr.io`.
- **Repositório:** as versões de uma imagem, como `minha-org/api`.
- **Tag:** uma versão, como `1.4.0`.

## Publicar

```bash
echo "$TOKEN" | docker login ghcr.io -u meu-usuario --password-stdin
docker build -t ghcr.io/minha-org/api:1.4.0 .
docker push ghcr.io/minha-org/api:1.4.0
```

O nome diz **para onde** vai. Sem registry no nome, vai para o Docker Hub.

> [!nao] `docker login -p MINHA_SENHA`
>
> A senha fica no histórico do terminal. Use `--password-stdin`, com um **token**.

## Só viaja o que falta

```animacao
push-so-o-que-falta
```

Cada camada é identificada pelo próprio hash. O registry responde "essa eu já tenho", e o envio pula.

> [!dominio]
>
> Por isso a ordem do Dockerfile também deixa o **deploy** mais rápido: só o código muda, e só ele viaja.

## Um registry de teste

```bash
docker run -d --name registry -p 127.0.0.1:5000:5000 registry:3
docker tag minha-api localhost:5000/minha-api:1.0.0
docker push localhost:5000/minha-api:1.0.0
curl http://localhost:5000/v2/minha-api/tags/list
```

> [!atencao] Onde fica a credencial
>
> O `docker login` grava em `~/.docker/config.json`, codificada em base64, que **não é** criptografia. Configure um *credential helper* para guardar no cofre do sistema.
