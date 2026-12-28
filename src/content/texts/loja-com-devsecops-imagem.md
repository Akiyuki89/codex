> [!definicao]
>
> Entre o seu código e o servidor existe um pacote. **Assinar** é pôr nele uma marca que só a sua esteira sabe fazer. O servidor confere a marca antes de ligar. Se alguém trocou o pacote no caminho, a conferência falha.

> [!analogia] O queijo com selo
>
> O produtor marca a casca do queijo com ferro quente. Quem compra olha a marca, e não a palavra do vendedor. Se alguém cortar o queijo e trocar o miolo, **a marca se parte**. E o rótulo diz do que ele é feito, para quem tem alergia.

```animacao
queijo-com-selo-devsecops
```

## O pacote

```dockerfile Dockerfile
FROM node:24-alpine
# Correções do Alpine que a imagem base ainda não tem, e fora com o que a loja não usa.
RUN apk upgrade --no-cache && mkdir /dados && chown node /dados \
  && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* /usr/local/bin/yarn*
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY fotos ./fotos
USER node
VOLUME /dados
CMD ["node", "src/main.ts"]
```

Procuramos falhas graves antes e depois da linha do `apk upgrade`:

| | Falhas graves | Onde |
| --- | --- | --- |
| Imagem base, de dois meses atrás | 13 | busybox e OpenSSL |
| Com a linha | **0** | |

O código da loja não mudou em nada. **O chão envelhece sozinho**, e por isso a imagem precisa ser refeita toda semana, mesmo sem novidade.

Também tiramos o `npm`, que só serve para construir. Quem entrar não encontra ferramentas esperando.

## Do pacote à assinatura

```yaml esteira/registro.yaml
# Um armazém de imagens só para o treino, numa rede sem saída para a internet.
services:
  registro:
    image: registry:3.1.5
    container_name: ${PROJETO:-loja}-registro
    environment: { OTEL_TRACES_EXPORTER: none }
    ports: ["127.0.0.1:${PORTA_REGISTRO:-5000}:5000"]
    networks: [assinatura, porta]
    mem_limit: 256m
networks:
  assinatura: { name: "${PROJETO:-loja}_assinatura", internal: true }
  porta: {}
```

```bash esteira/assinar.sh
#!/usr/bin/env bash
# Constrói, procura falhas, lista o conteúdo, publica e assina. Depois prova que só a assinada passa.
set -euo pipefail
cd "$(dirname "$0")/.."
rede=${PROJETO:-loja}_assinatura; registro=${PROJETO:-loja}-registro
[[ -s segredos/cosign.key ]] || { echo 'crie as chaves: veja o artigo'; exit 1; }
cosign() { docker run --rm --label codex=lab --network "$rede" --user "$(id -u):$(id -g)" -e HOME=/tmp -e COSIGN_PASSWORD -v "$PWD:/w" -w /w \
  ghcr.io/sigstore/cosign/cosign:v3.1.7 "$@"; }
publicar() { docker push -q "localhost:$PORTA_REGISTRO/$1" >/dev/null; docker image inspect "localhost:$PORTA_REGISTRO/$1" --format '{{index .RepoDigests 0}}' | cut -d@ -f2; }

docker build -q -t "localhost:$PORTA_REGISTRO/loja:1" --label codex=lab . >/dev/null
docker save "localhost:$PORTA_REGISTRO/loja:1" -o /tmp/loja.tar
trivy() { docker run --rm --label codex=lab --network none -v /tmp/loja.tar:/loja.tar:ro -v "${VOLUME_TRIVY:-loja-trivy}:/root/.cache" \
  ghcr.io/aquasecurity/trivy:0.76.2 image --input /loja.tar --quiet --skip-db-update --offline-scan "$@"; }
trivy --severity HIGH,CRITICAL --exit-code 1 >/tmp/falhas.txt || { cat /tmp/falhas.txt; echo 'com falha grave, não assino'; exit 1; }
trivy --format cyclonedx >sbom.json
resumo=$(publicar loja:1); imagem=$registro:5000/loja@$resumo
echo "publicada: loja@${resumo:0:19}…"
echo "lista do que há dentro: $(jq '.components | length' sbom.json) peças"

# Rede fechada, chave nossa e nenhum registro público: nada sai desta máquina.
sem_registro=(--use-signing-config=false --tlog-upload=false --allow-http-registry --yes)
cosign sign "${sem_registro[@]}" --key segredos/cosign.key "$imagem" >/dev/null 2>&1
cosign attest "${sem_registro[@]}" --key segredos/cosign.key --type cyclonedx --predicate sbom.json "$imagem" >/dev/null 2>&1

confere() { cosign verify --key segredos/cosign.pub --insecure-ignore-tlog --allow-http-registry "$registro:5000/loja@$1" >/dev/null 2>&1 && echo aceita || echo RECUSADA; }
echo "a imagem assinada: $(confere "$resumo")"
printf 'FROM localhost:%s/loja:1\nLABEL mexida=sim\n' "$PORTA_REGISTRO" | docker build -q -t "localhost:$PORTA_REGISTRO/loja:mexida" --label codex=lab - >/dev/null
echo "a mesma, com uma etiqueta a mais: $(confere "$(publicar loja:mexida)")"
```

```bash
export PORTA_REGISTRO=5000 COSIGN_PASSWORD=…
docker compose -f esteira/registro.yaml up -d
docker run --rm -u "$(id -u)" -e HOME=/tmp -e COSIGN_PASSWORD -v "$PWD/segredos:/w" -w /w \
  ghcr.io/sigstore/cosign/cosign:v3.1.7 generate-key-pair
esteira/assinar.sh
```

```text
publicada: loja@sha256:fda437f8baed…
lista do que há dentro: 20 peças
a imagem assinada: aceita
a mesma, com uma etiqueta a mais: RECUSADA
```

- **Assinamos o resumo (`sha256`)**, e não o nome. `loja:1` pode apontar para outra coisa amanhã. O resumo muda se um byte mudar.
- **A lista (SBOM)** responde em segundos à pergunta “temos aquela biblioteca?” no dia em que sair a notícia.
- **Falha grave impede a assinatura.** A marca passa a significar “conferida”.

## A sala vazia

```yaml compose.yaml
name: ${PROJETO:-loja}

services:
  loja:
    image: ${IMAGEM:-loja-de-camisetas}
    init: true
    environment: { TREINO: "sim", ORIGEM: "http://127.0.0.1:${PORTA_LOJA:-8080}" } # TREINO cria pessoas de teste
    ports: ["127.0.0.1:${PORTA_LOJA:-8080}:3000"]
    secrets: [chaves]
    volumes: [dados:/dados]
    # Se alguém entrar, encontra uma sala vazia e trancada.
    read_only: true
    tmpfs: [/tmp:size=16m]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 256m
    pids_limit: 64
    healthcheck: { test: [CMD, wget, -qO-, http://127.0.0.1:3000/saude], interval: 3s, start_period: 10s }

volumes: { dados: {} }
secrets: { chaves: { file: ./segredos/chaves } }
```

Conferimos por dentro do contêiner: o usuário é `node`, escrever em `/app` responde `Read-only file system`, e os poderes do processo são `0000000000000000`.

> [!nao] Assinar e não conferir
>
> A assinatura só protege se **alguém recusar** o que não tem. Ponha a conferência no lugar que liga o contêiner. No Kubernetes, um porteiro de admissão faz isso. No Compose, um passo antes do `up`.

> [!atencao] O registro público de assinaturas
>
> O cosign costuma anotar cada assinatura num livro público, o Rekor, e funciona até sem chave guardada. É ótimo para código aberto. Aqui desligamos, porque o livro conta ao mundo **o nome da sua imagem** e a hora de cada publicação.
