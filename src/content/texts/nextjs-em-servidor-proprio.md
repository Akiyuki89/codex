> [!definicao]
>
> **Self-hosting** é rodar o Next.js em um servidor **seu**, alugado ou na sua sala. São três peças: o pacote do site, alguém que mantenha o processo vivo e um servidor de entrada na frente.

> [!analogia] A horta no quintal
>
> Alface do mercado já vem lavada. A da sua horta sai mais barata e do seu jeito. Em troca, **você rega todo dia**, tira praga e protege da geada. Se viajar, precisa de alguém no lugar. O servidor próprio também pede rega.

```animacao
horta-no-quintal-nextjs
```

## 1. Um pacote pequeno

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
};

export default nextConfig;
```

Com `standalone`, o build descobre quais arquivos do `node_modules` são usados de verdade e copia só esses:

```bash
npm run build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
du -sh node_modules .next/standalone
```

```text Os tamanhos mudam conforme os seus pacotes
402M	node_modules
35M	.next/standalone
```

Os dois `cp` são **necessários**. O Next.js deixa essas pastas de fora, supondo que uma [CDN](/conceitos/cdn-com-nextjs) vá servi-las. Sem a cópia, o site abre sem estilo.

```bash
PORT=3000 HOSTNAME=127.0.0.1 node .next/standalone/server.js
```

Com essa opção, ligue o site pelo `server.js`: o `next start` avisa que não é o caminho certo. A pasta funciona sozinha em outra máquina com Node.js, sem `npm install`. É também a base da [imagem Docker](/conceitos/dockerfile-para-nextjs).

> [!atencao] Segredos na pasta
>
> Se existir um `.env` ou `.env.production` no build, ele é copiado para dentro do `standalone`. Deixe ali só valores que podem ser vistos. Os segredos entram como variáveis de ambiente do servidor.

## 2. Sempre ligado

Se você fechar o terminal, o site cai. O **systemd**, que já vem no Linux, liga o site com a máquina e o religa se ele falhar:

```properties /etc/systemd/system/site.service
[Unit]
Description=Site do restaurante
After=network.target

[Service]
User=site
WorkingDirectory=/srv/site
ExecStart=/usr/bin/node server.js
Environment=NODE_ENV=production PORT=3000 HOSTNAME=127.0.0.1
EnvironmentFile=/etc/site.env
Restart=always
TimeoutStopSec=30

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now site
journalctl -u site -f   # acompanha os logs
```

O `HOSTNAME=127.0.0.1` faz o Next.js atender só pedidos **de dentro da máquina**. Quem fala com a rua é a próxima peça.

O `TimeoutStopSec=30` dá tempo ao desligar: o Next.js termina os pedidos abertos e as tarefas do [`after`](/conceitos/after-no-nextjs) antes de sair.

## 3. Alguém na porta

O [Nginx](/conceitos/nginx-como-proxy-reverso) recebe a internet, cuida do HTTPS e barra pedidos malformados:

```nginx /etc/nginx/sites-available/site
server {
  listen 443 ssl;
  server_name exemplo.com;
  ssl_certificate     /etc/letsencrypt/live/exemplo.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/exemplo.com/privkey.pem;

  client_max_body_size 2m;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_buffering off;   # deixa o streaming passar
  }
}
```

| Linha | Sem ela |
| --- | --- |
| `Host` | As [Server Actions](/conceitos/seguranca-em-server-actions) recusam o envio, porque a origem não bate |
| `proxy_buffering off` | O aviso de espera e o conteúdo chegam juntos |
| `X-Forwarded-For $remote_addr` | Você não sabe o IP do visitante, ou confia em um inventado por ele |

O **Caddy** é uma alternativa que tira e renova o certificado sozinho.

## Publicar uma versão nova

**Troca com volta garantida**

```fluxo
Construa em outra máquina ou no CI
Copie para uma pasta nova, como /srv/site-42
Aponte o atalho /srv/site para ela
Reinicie o serviço e confira a rota de saúde
Deu errado? Aponte o atalho para a pasta anterior
```

Reiniciar derruba o site por um instante. Para trocar sem ninguém perceber, use duas cópias e reinicie uma por vez, como em [várias instâncias](/conceitos/varias-instancias-do-nextjs).

## Erro comum: construir no servidor pequeno

O `next build` usa bem mais memória que o `next start`. Em uma máquina de 1 GB, ele pode ser morto no meio, com o site no ar junto. Construa no [CI](/conceitos/cache-de-build-do-nextjs-no-ci) e envie o resultado.

> [!atencao] A sua lista de regas
>
> Atualize o sistema e o Node.js, renove o certificado, faça cópia do banco e teste a volta, olhe o disco e os logs. Se ninguém tem tempo para isso, uma plataforma pronta sai mais barata do que parece.
