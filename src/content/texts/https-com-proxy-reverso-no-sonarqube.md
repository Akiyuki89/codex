> [!definicao]
>
> O SonarQube atende em **HTTP**, sem cifra. Para usar **HTTPS**, coloca-se na frente um **proxy reverso**: um programa que recebe a ligação cifrada, abre, e repassa por dentro.

> [!analogia] O porteiro do prédio
>
> O apartamento tem uma porta simples, de madeira. A segurança está na **portaria**: documento, interfone, câmera. O morador não troca de porta; ele manda **todo mundo passar pelo porteiro**. Só que isso não serve de nada se a garagem ficar **aberta** para a rua.

```animacao
porteiro-do-predio-sonar
```

## Com Nginx

```nginx sonar.conf
server {
  listen 443 ssl;
  server_name sonar.exemplo.com;
  ssl_certificate     /etc/nginx/certs/sonar.pem;
  ssl_certificate_key /etc/nginx/certs/sonar-chave.pem;

  client_max_body_size 100m;          # o relatório da análise pode ser grande

  location / {
    proxy_pass http://sonarqube:9000;
    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto https;
    proxy_read_timeout 120s;
  }
}
server {
  listen 80;
  server_name sonar.exemplo.com;
  return 301 https://$host$request_uri;
}
```

```bash
curl -sI http://sonar.exemplo.com | grep -iE '^(HTTP|location)'
curl -s https://sonar.exemplo.com/api/system/status | jq -r .status
```

```text saída
HTTP/1.1 301 Moved Permanently
Location: https://sonar.exemplo.com/
UP
```

O teste usou um certificado feito aqui mesmo. Em produção, use um de verdade, do Let's Encrypt ou da sua empresa.

## Com Caddy, em três linhas

```text Caddyfile
sonar.exemplo.com {
  reverse_proxy sonarqube:9000
}
```

O Caddy pede e renova o certificado sozinho, desde que o endereço exista na internet.

## Feche a garagem

No Compose, **tire** a porta do SonarQube, e deixe só a do proxy:

```diff compose.yaml
   sonarqube:
-    ports: ["9000:9000"]
+    expose: ["9000"]
```

Sem isso, quem souber o número da porta entra sem cadeado.

## Diga o endereço público

Em **Administration**, **Configuration**, **General**, **Server base URL**:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/settings/set" \
  -d key=sonar.core.serverBaseURL -d value=https://sonar.exemplo.com
```

É o endereço que vai nos e-mails, nos comentários e no login com o GitHub. Errado, todos os links levam a `localhost`.

```ramos
Deu errado atrás do proxy
413 ao enviar o relatório -> Aumente client_max_body_size
502 -> O servidor ainda está subindo, ou o nome sonarqube não existe naquela rede
504 em análise grande -> Aumente proxy_read_timeout
O scanner reclama do certificado -> É interno: dê o certificado da empresa ao Java do scanner
O login com GitHub volta para localhost -> Falta a Server base URL
```

> [!nao] HTTPS não é luxo de internet
>
> Na rede interna também circulam tokens e código. Sem cifra, qualquer máquina no caminho pode ler.

> [!atencao] Passe pela portaria
>
> A porta do apartamento continua a mesma. O porteiro cuida do cadeado, a garagem fica fechada, e a correspondência leva o endereço da rua.
