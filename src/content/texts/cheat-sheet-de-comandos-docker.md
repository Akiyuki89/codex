Uma página para deixar aberta ao lado do terminal. Procure pelo que você **quer fazer** e troque os nomes em maiúsculas pelos seus.

## Rotina

```bash
docker compose up -d --build        # subir com o código novo
docker compose ps                   # está tudo de pé?
docker compose logs -f --tail 50 API
docker compose exec API sh          # entrar
docker compose down                 # derrubar, sem perder os dados
```

## Emergência

| Aconteceu | Faça |
| --- | --- |
| Caiu e não sei por quê | `docker logs --tail 50 NOME` |
| Quero saber de que morreu | `docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' NOME` |
| Morre antes de eu entrar | `docker run --rm -it --entrypoint sh IMAGEM` |
| Porta já em uso | `docker ps --filter publish=8080` |
| Nome já em uso | `docker rm NOME` |
| Disco cheio | `docker system df`, e depois a seção Limpar |
| Log gigante | `sudo du -sh /var/lib/docker/containers/*` |
| A versão nova quebrou | Suba de novo com a `TAG` anterior |
| Suspeita de invasão | `docker network disconnect REDE NOME` e `docker pause NOME` |
| Vazou uma senha na imagem | **Troque a senha agora.** Apagar a imagem não basta |

## Códigos de saída

| Código | Quer dizer |
| --- | --- |
| `0` | Terminou bem |
| `1` | Erro da aplicação |
| `125` | Erro do Docker: opção ou nome |
| `126` | Sem permissão para executar |
| `127` | Comando não existe |
| `137` | Morto à força: memória ou `kill` |
| `143` | Encerrado pelo `stop` |

## Criar e rodar

| Quero | Comando |
| --- | --- |
| Rodar em segundo plano | `docker run -d --name NOME IMAGEM` |
| Abrir uma porta só para mim | `docker run -p 127.0.0.1:8080:80 IMAGEM` |
| Um Linux descartável | `docker run --rm -it alpine sh` |
| Passar uma variável | `docker run -e CHAVE=VALOR IMAGEM` |
| Passar um arquivo de variáveis | `docker run --env-file ARQUIVO IMAGEM` |
| Guardar dados | `docker run -v VOLUME:/PASTA IMAGEM` |
| Usar a minha pasta | `docker run -v "$PWD":/app -w /app IMAGEM` |
| Com o meu usuário | `docker run -u "$(id -u):$(id -g)" IMAGEM` |
| Voltar sozinho se cair | `docker run --restart unless-stopped IMAGEM` |
| Limitar memória e CPU | `docker run --memory 512m --memory-swap 512m --cpus 1 IMAGEM` |
| Limitar processos | `docker run --pids-limit 200 IMAGEM` |
| Cuidar de sinais e zumbis | `docker run --init IMAGEM` |
| Outra arquitetura | `docker run --platform linux/amd64 IMAGEM` |
| Forçar a imagem mais nova | `docker run --pull always IMAGEM` |

## Cuidar dos que existem

| Quero | Comando |
| --- | --- |
| Ver os que estão no ar | `docker ps` |
| Ver todos | `docker ps -a` |
| Parar | `docker stop NOME` |
| Iniciar de novo | `docker start NOME` |
| Reiniciar | `docker restart NOME` |
| Matar na hora | `docker kill NOME` |
| Congelar e descongelar | `docker pause NOME` e `docker unpause NOME` |
| Renomear | `docker rename ANTIGO NOVO` |
| Mudar limites sem recriar | `docker update --memory 512m --memory-swap 512m NOME` |
| Remover | `docker rm NOME` |

## Investigar

| Quero | Comando |
| --- | --- |
| Acompanhar os logs | `docker logs -f --tail 100 NOME` |
| Logs dos últimos 15 minutos | `docker logs --since 15m NOME` |
| Procurar nos logs | `docker logs NOME 2>&1 \| grep TEXTO` |
| Entrar | `docker exec -it NOME sh` |
| Ver consumo | `docker stats --no-stream` |
| Ver processos | `docker top NOME` |
| Ver portas | `docker port NOME` |
| Ver configuração | `docker inspect NOME` |
| Ver o estado de saúde | `docker inspect -f '{{json .State.Health}}' NOME` |
| Ver o que mudou nos arquivos | `docker diff NOME` |
| Copiar um arquivo para fora | `docker cp NOME:/CAMINHO .` |
| Ver o que acontece no Docker | `docker events` |
| Ver se a CPU está freada | `docker exec NOME cat /sys/fs/cgroup/cpu.stat` |

## Imagens

| Quero | Comando |
| --- | --- |
| Construir | `docker build -t NOME:TAG .` |
| Construir com outro Dockerfile | `docker build -f CAMINHO -t NOME:TAG .` |
| Parar em um estágio | `docker build --target ESTAGIO .` |
| Refazer tudo, com base nova | `docker build --pull --no-cache .` |
| Conferir sem construir | `docker build --check .` |
| Ver a saída inteira | `docker build --progress=plain .` |
| Usar um segredo no build | `docker build --secret id=ID,src=ARQUIVO .` |
| Duas arquiteturas | `docker buildx build --platform linux/amd64,linux/arm64 --push .` |
| Listar | `docker image ls` |
| Ver o peso de cada camada | `docker history NOME:TAG` |
| Dar outro nome | `docker tag ATUAL NOVO` |
| Remover | `docker rmi NOME:TAG` |
| Salvar em arquivo | `docker save NOME:TAG \| gzip > imagem.tar.gz` |
| Carregar do arquivo | `gunzip -c imagem.tar.gz \| docker load` |

## Registry

| Quero | Comando |
| --- | --- |
| Entrar | `docker login ghcr.io -u USUARIO --password-stdin` |
| Sair | `docker logout ghcr.io` |
| Enviar | `docker push REGISTRY/NOME:TAG` |
| Baixar | `docker pull REGISTRY/NOME:TAG` |
| Ver sem baixar | `docker buildx imagetools inspect REGISTRY/NOME:TAG` |
| Nova tag sem reconstruir | `docker buildx imagetools create -t NOVA ATUAL` |
| Entrar no ECR | `aws ecr get-login-password \| docker login --username AWS --password-stdin ECR` |

## Rede

| Quero | Comando |
| --- | --- |
| Criar | `docker network create REDE` |
| Criar sem saída para a internet | `docker network create --internal REDE` |
| Conectar um container | `docker network connect REDE NOME` |
| Desconectar | `docker network disconnect REDE NOME` |
| Ver quem está nela | `docker network inspect REDE` |
| Ferramentas na rede de um container | `docker run --rm -it --network container:NOME nicolaka/netshoot` |

| De | Para | Endereço |
| --- | --- | --- |
| Navegador | Container publicado | `localhost:PORTA` |
| Container | Outro container | `NOME:PORTA_INTERNA` |
| Container | A minha máquina | `host.docker.internal:PORTA` |

## Volumes e backup

| Quero | Comando |
| --- | --- |
| Criar | `docker volume create VOLUME` |
| Listar | `docker volume ls` |
| Espiar dentro | `docker run --rm -v VOLUME:/d alpine ls -la /d` |
| Remover | `docker volume rm VOLUME` |

```bash
# arquivos
docker run --rm -v VOLUME:/d:ro -v "$PWD":/b alpine tar czf /b/copia.tar.gz -C /d .
docker run --rm -v VOLUME:/d -v "$PWD":/b:ro alpine tar xzf /b/copia.tar.gz -C /d

# PostgreSQL
docker exec NOME pg_dump -U USUARIO -Fc BANCO > banco.dump
docker exec -i NOME pg_restore -U USUARIO -d BANCO --no-owner < banco.dump
```

## Compose

| Quero | Comando |
| --- | --- |
| Subir e esperar ficar saudável | `docker compose up -d --wait` |
| Só um serviço | `docker compose up -d SERVICO` |
| Aplicar mudança do `.env` | `docker compose up -d` |
| Rodar uma tarefa | `docker compose run --rm SERVICO COMANDO` |
| Sincronizar o código | `docker compose up --watch` |
| Ligar um perfil | `docker compose --profile PERFIL up -d` |
| Várias réplicas | `docker compose up -d --scale SERVICO=3` |
| Juntar arquivos | `docker compose -f A.yaml -f B.yaml up -d` |
| Ver o arquivo final | `docker compose config` |
| Ver o que faria | `docker compose --dry-run up -d` |
| Baixar imagens novas | `docker compose pull` |
| Tirar serviço que saiu do arquivo | `docker compose up -d --remove-orphans` |

## Dockerfile

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/main.js"]
```

## Segurança

| Quero | Comando |
| --- | --- |
| Rodar bem trancado | `docker run --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges IMAGEM` |
| Procurar falhas | `trivy image --severity HIGH,CRITICAL --ignore-unfixed IMAGEM` |
| Procurar senhas esquecidas | `trivy image --scanners secret IMAGEM` |
| Conferir a assinatura | `cosign verify IMAGEM@DIGEST`, com a identidade esperada |

## Outras máquinas

| Quero | Comando |
| --- | --- |
| Cadastrar um servidor | `docker context create NOME --docker "host=ssh://USUARIO@SERVIDOR"` |
| Um comando nele | `docker --context NOME ps` |
| Iniciar um Swarm | `docker swarm init` |
| Publicar uma stack | `docker stack deploy -c stack.yaml STACK` |
| Atualizar um serviço | `docker service update --image IMAGEM STACK_SERVICO` |
| Voltar a versão | `docker service rollback STACK_SERVICO` |

## Limpar

Olhe antes, e vá de cima para baixo, até resolver:

```bash
docker system df
docker container prune
docker image prune
docker builder prune
docker image prune -a --filter "until=720h"
```

## Perigosos

> [!atencao] Pare e leia de novo
>
> Estes apagam o que não volta, ou abrem a máquina.

| Comando | O que acontece |
| --- | --- |
| `docker compose down -v` | Apaga os volumes do projeto, com o banco |
| `docker volume prune -a` | Apaga **todo** volume sem container |
| `docker system prune -a --volumes` | Containers parados, imagens e volumes anônimos, de todos os projetos |
| `docker rm -f NOME` | Mata e apaga, com o que estava só dentro dele |
| `docker run --privileged` | Quase root na máquina |
| `-v /var/run/docker.sock:…` | Entrega o controle do Docker |
| `-p 5432:5432` em um servidor | Banco aberto para fora, mesmo com `ufw` |
