> [!definicao]
>
> Com o **Docker Compose**, o seu site e o `cloudflared` sobem **juntos**, cada um no seu contêiner, dentro de uma rede só deles. O site não publica porta nenhuma na máquina. Só o túnel o enxerga.

> [!analogia] Os quartos do hotel
>
> A cozinha e a recepção ficam no **mesmo prédio** e se falam pelo **ramal interno**. A cozinha não tem porta para a rua. O hóspede fala com a recepção, e a recepção liga para o ramal "cozinha".

```animacao
ramal-da-cozinha-cloudflare
```

## O arquivo

```yaml compose.yaml
services:
  site:
    image: nginx:1.29-alpine
    volumes:
      - ./publico:/usr/share/nginx/html:ro
    restart: unless-stopped

  tunel:
    image: cloudflare/cloudflared:2026.12.2
    command: tunnel --no-autoupdate run
    environment:
      TUNNEL_TOKEN: ${TUNNEL_TOKEN}
    depends_on:
      - site
    restart: unless-stopped
```

Repare no que **não** está ali: nenhum `ports:`. Se você escrevesse `ports: ["80:80"]` no site, ele ficaria aberto para a rede inteira, e o túnel perderia o sentido.

## O token fica de fora

Crie um arquivo `.env` na mesma pasta:

```text .env
TUNNEL_TOKEN=cole-aqui-o-token-do-painel
```

E escreva `.env` no `.gitignore`. O Compose lê esse arquivo sozinho.

O Compose consegue **conferir** o arquivo sem subir nada e sem baixar imagens:

```text conferindo sem subir
site
tunel
arquivo válido
```

E reclama quando falta o token, se você usar a forma `${TUNNEL_TOKEN:?texto}`:

```text com a forma rígida e sem o arquivo .env
error while interpolating services.tunel.environment.TUNNEL_TOKEN: required variable TUNNEL_TOKEN is missing a value: falta o token do túnel
```

É melhor parar com essa mensagem do que subir um túnel mudo.

## O endereço do serviço

No painel do túnel, na rota de `app.exemplo.com.br`, o serviço é:

| Escrevi | Funciona? | Por quê |
| --- | --- | --- |
| `http://site:80` | Sim | `site` é o nome do serviço no Compose |
| `http://localhost:80` | **Não** | Ali, `localhost` é o contêiner do túnel |
| `http://127.0.0.1:80` | **Não** | O mesmo motivo |
| `http://172.18.0.2:80` | Hoje | O número muda na próxima subida |

O `localhost` é o tropeço número um. O sintoma é o erro **502** na página, com *connection refused* no registro do túnel.

**Subindo pela primeira vez**

```fluxo
Crie o túnel no painel e copie só o token
Escreva o compose.yaml e o .env
Rode docker compose up -d
Veja docker compose logs tunel
Crie a rota para http://site:80 no painel
```

## Vários sites no mesmo túnel

Acrescente outro serviço no Compose, como `blog`, e outra rota no painel: `blog.exemplo.com.br` para `http://blog:2368`. O mesmo contêiner do túnel atende todos.

Se os sites estão em **arquivos Compose diferentes**, eles não se enxergam. Crie uma rede comum com `docker network create entrada` e ligue os dois arquivos a ela como rede externa.

> [!nao] Escreva a versão da imagem
>
> `latest` muda sem avisar, e um reinício vira uma atualização surpresa. Ponha a versão, como no exemplo, e troque de propósito. O `--no-autoupdate` existe pelo mesmo motivo: num contêiner, quem atualiza é a imagem.

> [!atencao] O contêiner não protege o que está dentro
>
> Um painel de administração publicado pelo túnel fica na internet como qualquer site. Antes de criar a rota, crie a aplicação no [Cloudflare Access](/conceitos/cloudflare-access) com a sua lista de e-mails.
