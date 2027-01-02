> [!definicao]
>
> Em um servidor seu, três programas dividem o trabalho. O **Nginx** recebe a internet, com HTTPS. O **systemd**, que já faz parte do Linux, liga a API e a **levanta** se ela cair. E a **API** atende só quem está dentro da máquina.

> [!analogia] A portaria do prédio
>
> O porteiro recebe todo mundo, confere, e **sobe o recado**. O morador não atende a rua. Mas o recado precisa dizer **quem está lá embaixo**: se o porteiro só disser "tem alguém", o morador acha que foi o porteiro que veio visitar.

```animacao
portaria-do-predio-cs
```

## O desenho

**De fora para dentro**

```fluxo
Navegador -> Nginx, porta 443 -> API, porta 5000 só em 127.0.0.1
```

## 1. A API como serviço

```text /etc/systemd/system/lavanderia.service
[Unit]
Description=API da lavanderia
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/srv/lavanderia/atual
ExecStart=/usr/bin/dotnet Lavanderia.dll
Restart=always
RestartSec=3
User=lavanderia
Environment=ASPNETCORE_URLS=http://127.0.0.1:5000
EnvironmentFile=/etc/lavanderia/segredos.env
KillSignal=SIGTERM
TimeoutStopSec=30
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```bash terminal
sudo systemctl daemon-reload
sudo systemctl enable --now lavanderia
journalctl -u lavanderia -f               # os registros, ao vivo
```

O usuário `lavanderia` não tem senha nem pasta pessoal. O `segredos.env` só o root lê. E o `ProtectSystem=strict` deixa o sistema **só para leitura** aos olhos da API: se ela precisar gravar, libere a pasta com `ReadWritePaths`.

## 2. O Nginx na frente

```text /etc/nginx/conf.d/lavanderia.conf
server {
    listen 80;
    server_name api.exemplo.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        $http_connection;
    }
}
```

As duas últimas linhas deixam o [SignalR](/conceitos/signalr-no-aspnet) passar. O HTTPS gratuito vem com o Certbot, que completa o arquivo sozinho:

```bash terminal
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d api.exemplo.com
```

## 3. Ensinar a API a ler o recado

```csharp Program.cs
using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.Configure<ForwardedHeadersOptions>(o =>
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto);
var app = builder.Build();

app.MapWhen(c => c.Request.Path.StartsWithSegments("/antes"), a => a.Run(Mostrar));
app.UseForwardedHeaders();                                  // primeiro de todos, na vida real
app.MapGet("/depois", Mostrar);
app.Run();

static Task Mostrar(HttpContext c) =>
    c.Response.WriteAsync($"{c.Request.Scheme}, de {c.Connection.RemoteIpAddress}\n");
```

Fazemos o papel do Nginx, com os cabeçalhos que ele manda:

```bash
como_nginx() { curl -s -H "X-Forwarded-Proto: https" -H "X-Forwarded-For: 203.0.113.9" localhost:5000/$1; }
echo "sem: $(como_nginx antes)"
echo "com: $(como_nginx depois)"
```

```text saída
sem: http, de 127.0.0.1
com: https, de 203.0.113.9
```

Sem isso, três coisas quebram: o redirecionamento para HTTPS entra em **volta sem fim**, os cookies `Secure` e o login com o Google falham, e o limite por IP acha que o mundo inteiro é **uma pessoa**.

## Só confie em quem é seu

O ASP.NET só aceita esses cabeçalhos vindos do **próprio computador**. Com o proxy em outra máquina, diga qual é:

```csharp trecho
o.KnownIPNetworks.Add(System.Net.IPNetwork.Parse("10.0.0.0/24"));
```

Não limpe a lista para aceitar todo mundo em uma API aberta à internet: qualquer visitante poderia escrever o IP que quisesse.

## Trocar a versão

**Sem apagar nada**

```fluxo
Nova pasta em /srv/lavanderia/2027-01-10 -> Atalho "atual" aponta para ela -> systemctl restart -> Deu errado? Aponte de volta
```

Há um ou dois segundos fora do ar. Para não haver nenhum, rode duas cópias, em portas diferentes, e reinicie **uma de cada vez**.

> [!nao] O Nginx é obrigatório?
>
> O Kestrel aguenta a internet sozinho. O proxy ajuda com certificado, vários sites na mesma máquina e troca de versão. O **Caddy** faz o mesmo com três linhas, e cuida do certificado sem Certbot.

> [!atencao] Atualize o sistema
>
> O servidor é seu, e as correções também. Ligue as atualizações automáticas de segurança, feche tudo no firewall menos 22, 80 e 443, e lembre que o .NET instalado também precisa de atualização **todo mês**.
