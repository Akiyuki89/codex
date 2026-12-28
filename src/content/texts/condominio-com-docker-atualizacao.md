> [!definicao]
>
> **Azul e verde** são duas cópias da mesma aplicação. Uma atende, a outra espera. Para atualizar, você troca a que espera, confere e **vira o proxy**. Se algo sair errado, vira de volta.

> [!analogia] As pontes do rio
>
> A prefeitura não fecha a ponte velha para construir a nova. Ela ergue a nova **ao lado**, passa um caminhão carregado para testar e, numa madrugada, muda as placas. A velha fica de pé mais uns dias. Se a nova rachar, basta **virar as placas**.

```animacao
pontes-do-rio-docker
```

## O proxy

```text proxy/nginx.conf
pid /tmp/nginx.pid;
worker_processes 2;
events { worker_connections 1024; }

http {
  access_log off;
  error_log /dev/stderr warn;
  server_tokens off;
  client_body_temp_path /tmp/corpo;
  proxy_temp_path /tmp/proxy;
  fastcgi_temp_path /tmp/f; uwsgi_temp_path /tmp/u; scgi_temp_path /tmp/s;

  upstream portaria {
    include /etc/nginx/ativo/portaria.conf;
    keepalive 16;
  }

  server {
    listen 8080;
    client_max_body_size 32k;
    location / {
      proxy_pass http://portaria;
      proxy_http_version 1.1;
      proxy_set_header Connection "";
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For $remote_addr;
      proxy_connect_timeout 2s;
      proxy_read_timeout 10s;
    }
  }
}
```

A linha importante é o `include`. O arquivo `proxy/ativo/portaria.conf` tem uma linha só, com o nome da cor da vez:

```text proxy/ativo/portaria.conf
server portaria-azul:3000;
```

No `reload`, o Nginx liga processos novos, com a configuração nova, e pede aos antigos que **terminem o que começaram** antes de sair. Ninguém perde a conexão.

O proxy roda com o usuário 101, sem poder nenhum, e por isso escuta em 8080. Os arquivos temporários vão para `/tmp`, que vive na memória.

## A troca

```bash atualizar.sh
#!/usr/bin/env bash
# atualizar.sh VERSAO   Troca a portaria sem fechar o portão.
set -euo pipefail
cd "$(dirname "$0")"
versao=${1:?diga a versão nova}
source .env
if [[ $COR == azul ]]; then nova=verde; else nova=azul; fi

anotar() { sed -i "s/^$1=.*/$1=$2/" .env; }
apontar() {
  echo "server portaria-$1:3000;" >proxy/ativo/portaria.conf
  docker compose exec -T proxy nginx -t -q && docker compose exec -T proxy nginx -s reload 2>/dev/null
}

anotar "VERSAO_${nova^^}" "$versao"
echo "1. Construir a versão $versao"
docker compose --progress quiet --profile $nova build "portaria-$nova"

echo "2. Aplicar a migração, que só acrescenta: a versão antiga ainda está em uso"
docker compose --progress quiet run --rm -T migrar >/dev/null

echo "3. Ligar a $nova ao lado da $COR e esperar ela ficar pronta"
if ! docker compose --profile $nova up -d --no-deps --wait --wait-timeout "${PRAZO:-60}" "portaria-$nova" 2>/dev/null; then
  docker compose --profile $nova logs --tail 5 "portaria-$nova"
  docker compose --profile $nova rm -sf "portaria-$nova" 2>/dev/null
  echo "A versão $versao não ficou pronta. A $COR continua atendendo."; exit 1
fi

echo "4. Virar o proxy para a $nova"
apontar "$nova"
anotar COR "$nova"

echo "5. Dar tempo a quem estava no meio de um pedido e desligar a $COR"
sleep 5
docker compose --profile "$COR" stop "portaria-$COR" 2>/dev/null
echo "Versão $versao no ar, na $nova. Para voltar atrás: ./voltar.sh"
```

**Uma atualização**

```fluxo
A azul atende. A verde é construída, com testes
A migração acrescenta o que falta no banco
A verde liga e consulta o banco
Pronta? O proxy vira para ela
Cinco segundos de tolerância
A azul para, e fica guardada
```

Se a verde não ficar pronta em 60 segundos, o script mostra as últimas linhas do registro, joga a verde fora e sai com erro. O proxy **não chegou a ser tocado**. No teste, publicamos uma versão que morre ao ligar, e o site continuou respondendo.

O `.env` guarda a cor e as versões. Se o servidor reiniciar às quatro da manhã, `docker compose up -d` religa a cor certa.

## Voltar

```bash voltar.sh
#!/usr/bin/env bash
# Religa a versão anterior, que ficou parada ao lado, e vira o proxy de volta.
set -euo pipefail
cd "$(dirname "$0")"
source .env
if [[ $COR == azul ]]; then antiga=verde; else antiga=azul; fi
docker compose --profile $antiga up -d --no-build --no-deps --wait "portaria-$antiga" 2>/dev/null
echo "server portaria-$antiga:3000;" >proxy/ativo/portaria.conf
docker compose exec -T proxy nginx -s reload 2>/dev/null
sed -i "s/^COR=.*/COR=$antiga/" .env
sleep 5
docker compose --profile "$COR" stop "portaria-$COR" 2>/dev/null
echo "De volta à $antiga."
```

A versão anterior está parada, com a imagem ao lado. Voltar não baixa nem constrói nada.

## Duas versões, um banco

Por alguns segundos, as duas cores atendem **ao mesmo tempo**, sobre a mesma tabela. Isso cria uma regra para o banco:

| Mudança | Pode na mesma entrega? |
| --- | --- |
| Acrescentar coluna que aceita vazio | Sim |
| Acrescentar tabela | Sim |
| Renomear ou apagar coluna | **Não.** A versão antiga ainda a usa |

Para renomear, são três entregas: criar a nova, usar as duas, apagar a velha. É mais lento e permite voltar em qualquer ponto.

> [!nao] Usar a tag latest
>
> Com `portaria:latest` nas duas cores, a construção da nova **sobrescreve o nome** da antiga, e o `voltar.sh` religaria a versão quebrada. Cada versão precisa do seu nome: um número, ou o código do commit.

> [!atencao] O gargalo continua sendo um
>
> O proxy, o banco e o avisador são únicos, e a troca deles **tem** uma pequena parada. A do avisador ninguém nota, porque os avisos esperam. A do proxy e a do banco pedem um horário combinado.
