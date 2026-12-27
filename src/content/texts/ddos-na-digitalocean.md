> [!definicao]
>
> Um **DDoS** é um ataque em que milhares de máquinas mandam tráfego ao mesmo tempo, até o seu serviço não dar conta. A **DigitalOcean DDoS Protection** vigia as enxurradas de rede e descarta o que é lixo, de graça, sem você ligar nada.

> [!analogia] A multidão na porta da loja
>
> Mil pessoas se amontoam na entrada só para **atrapalhar**. O segurança do shopping dispersa a multidão na calçada. Mas, se cem delas **entram na fila** e fazem perguntas intermináveis ao caixa, o segurança não percebe: parecem clientes. Aí a regra tem de ser sua.

```animacao
multidao-na-porta-digitalocean
```

## O que está coberto

| Recurso | Coberto? |
| --- | --- |
| Droplets, DOKS, bancos, balanceadores, IPs reservados em uso | Sim |
| App Platform | Sim, com proteção própria; com domínio seu, há também a opção **Enhanced threat protection**, contra robôs no HTTP |
| Volumes e Spaces | Não fazem parte |

A cobertura é nas camadas de **rede e transporte** (3 e 4): enxurradas de pacotes e de conexões abertas pela metade. A camada **7**, a do HTTP, fica de fora. Mil pedidos por segundo na sua página de busca passam.

## O buraco negro

Se o ataque passa do que a proteção aguenta, a DigitalOcean manda um e-mail ao dono e joga fora **todo** o tráfego daquele IP, bom e ruim, até baixar. É o *blackhole*. Seu site sai do ar, mas os vizinhos de rede continuam.

Por isso, um serviço importante não deve depender de um IP só, exposto e conhecido.

## A sua metade

1. **Feche o que não é para o público.** Com um [Cloud Firewall](/conceitos/cloud-firewalls), os Droplets só aceitam tráfego do balanceador.
2. **Ponha uma CDN com firewall de aplicação na frente**, como a Cloudflare. Ela responde o que está em cache, desafia robôs e esconde o seu IP. A DigitalOcean não vende um WAF próprio (27/12/2026).
3. **Aceite só a CDN.** No balanceador ou no firewall, libere apenas os endereços dela. Senão, o atacante bate direto no seu IP.
4. **Limite por IP** na aplicação ou no Nginx:

```nginx limite.conf
limit_req_zone $binary_remote_addr zone=por_ip:10m rate=10r/s;

server {
    listen 80;
    server_name quiosque.example.com;

    location /entrar {
        limit_req zone=por_ip burst=5 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:3000;
    }
}
```

São dez pedidos por segundo por IP, com folga de cinco. O resto recebe `429`. Se houver um balanceador na frente, o Nginx precisa aprender o [IP verdadeiro do cliente](/conceitos/balanceadores-da-digitalocean); do contrário, todos parecem um só e são bloqueados juntos.

5. **Guarde em cache** o que é caro de calcular. Página pronta aguenta muito mais.
6. **Crie um teto de crescimento.** Um [autoscale pool](/conceitos/autoscale-pools) sem máximo transforma o ataque em fatura.

## Como saber que é ataque

| Sinal | Ataque | Sucesso |
| --- | --- | --- |
| Páginas pedidas | Uma só, repetida | Várias, com navegação |
| Países | Onde você não tem cliente | Os de sempre |
| Navegador informado | Igual em todos ou vazio | Variado |
| Vendas | Não mudam | Sobem |

## Na hora

- [ ] Veja no [balanceador](/conceitos/balanceadores-da-digitalocean) o volume e os códigos de erro.
- [ ] Ligue o modo de ataque da CDN.
- [ ] Bloqueie o padrão que se repete (caminho, navegador, país).
- [ ] Abra um chamado, com horário e IP atingido.
- [ ] Avise os clientes em uma página fora da sua infraestrutura.

> [!atencao] Consumo também é ataque
>
> Baixar o mesmo arquivo grande mil vezes gasta a sua franquia de tráfego. Ponha os arquivos atrás da [CDN do Spaces](/conceitos/cdn-do-spaces) e um [alerta de cobrança](/conceitos/precos-da-digitalocean).

> [!sim] Ensaie o corte
>
> Descubra hoje onde fica o botão do modo de ataque e quem tem acesso a ele. No meio da queda, ninguém lembra a senha da CDN.
