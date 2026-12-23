## Por que usar contêineres

Conteinerizar o Redis com Docker é a abordagem padrão hoje em dia para desenvolvimento, testes e produção. Isso garante consistência, isolamento e facilidade de implantação.

## Dockerfile e docker-compose.yml com Redis

### `Dockerfile`

Constrói a imagem da **sua aplicação**. Ele não define o Redis, mas sim o ambiente onde o seu código (Node.js, Python etc.) vai rodar.

### `docker-compose.yml`

Orquestra **múltiplos contêineres** que trabalham juntos. É o local ideal para definir o serviço da sua aplicação e o do Redis, e como eles se comunicam.

---

Um exemplo de `docker-compose.yml`:

```yaml docker-compose.yml
services:
  # Serviço da sua aplicação (ex.: Node.js)
  app:
    build: . # Constrói a imagem a partir do Dockerfile na pasta atual
    ports:
      - "3000:3000" # Mapeia a porta 3000 do host para a porta 3000 do contêiner
    environment:
      # A aplicação se conecta ao Redis usando o nome do serviço 'redis'
      REDIS_HOST: redis
      REDIS_PORT: 6379
    depends_on:
      - redis # Inicia o contêiner do Redis antes do da aplicação

  # Serviço do Redis
  redis:
    image: redis:8-alpine # Usa uma imagem oficial e leve do Redis
    ports:
      - "127.0.0.1:6379:6379" # Expõe a porta só para a sua máquina (útil para debug)
    command: redis-server --appendonly yes # Ativa a persistência AOF
    volumes:
      - redis-data:/data # Mapeia o volume para persistência

volumes:
  # Define um volume nomeado para os dados do Redis
  redis-data:
```

## Volumes para persistência

Contêineres são efêmeros. Se um contêiner do Redis for recriado, todos os dados em memória serão perdidos. Para evitar isso, usamos **volumes**.

Um volume Docker liga um diretório dentro do contêiner (no Redis, o diretório de dados é `/data`) a um diretório gerenciado pelo Docker no host.

No exemplo acima, `redis-data:/data` cria um volume chamado `redis-data` e o anexa ao contêiner. Se o contêiner `redis` for removido e recriado, o novo se conectará ao mesmo volume, e os dados estarão lá.

## Ambiente para desenvolvimento e testes

Usar Docker e Docker Compose para o Redis proporciona um ambiente limpo e reprodutível.

### Desenvolvimento

Qualquer pessoa pode clonar o repositório, rodar `docker compose up` e ter a aplicação e o Redis funcionando em segundos, sem precisar instalar o Redis localmente.

### Testes

Em testes de integração, é possível iniciar um contêiner Redis limpo antes de cada suíte e destruí-lo depois. Isso garante que os testes sejam isolados e não interfiram uns nos outros, eliminando problemas com “dados sujos”.

Ferramentas como o Testcontainers automatizam esse processo.
