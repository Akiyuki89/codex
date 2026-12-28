> [!definicao]
>
> A **conta** é o seu cadastro pessoal. O **painel** (*Control Panel*) é o site onde você vê e cria tudo, em `cloud.digitalocean.com`.

> [!analogia] O primeiro dia na casa nova
>
> Antes de escolher a cor da parede, você troca a **fechadura**, anota o telefone do **alarme** e vê onde fica o **registro de água**. Só depois chegam os móveis. Aqui a ordem é a mesma: segurança, aviso de gasto e, então, o primeiro servidor.

```animacao
primeiro-dia-na-casa-digitalocean
```

## Passo a passo

1. Abra `cloud.digitalocean.com` e cadastre-se com e-mail, Google ou GitHub.
2. Confirme o e-mail e adicione um **meio de pagamento**. Sem ele, o painel não deixa criar nada.
3. Ligue a verificação em **dois fatores** (2FA) na sua conta. O artigo da [conta segura](/conceitos/conta-segura-na-digitalocean) mostra como.
4. Em **Billing**, aba **Spend alerts**, crie um [alerta de gasto](/conceitos/precos-da-digitalocean) baixo.
5. Escolha o nome do primeiro [projeto](/conceitos/projetos-e-tags-na-digitalocean).

## Tem coisa de graça?

O primeiro time recebe um **crédito de US$ 5**, que vence em **90 dias** (conferido em dezembro de 2026). Campanhas de parceiros às vezes dão mais.

Além do crédito, algumas coisas têm uma parte grátis permanente:

| Serviço | Parte grátis |
| --- | --- |
| [App Platform](/conceitos/app-platform) | Até 3 apps só com site estático |
| [Functions](/conceitos/digitalocean-functions) | 90.000 GiB-segundo por mês |
| [Container Registry](/conceitos/container-registry-da-digitalocean) | 1 repositório, 500 MiB |
| [Uptime](/conceitos/uptime-na-digitalocean) | 1 verificação |
| [Secrets Manager](/conceitos/secrets-manager-da-digitalocean) | 25 segredos-mês |
| VPC, Cloud Firewall, DNS e proteção contra DDoS | Sem custo |

## O mapa do painel

| Lugar | O que tem |
| --- | --- |
| **Create**, no alto | O atalho para criar qualquer recurso |
| Lista de projetos | As pastas onde os recursos moram |
| Menu dos produtos | Droplets, App Platform, bancos, Spaces, rede |
| **Billing** | Conta do mês, faturas e alertas |
| **API** | [Tokens](/conceitos/tokens-da-digitalocean) para programas |
| **Settings** | Time, segurança, chaves SSH |

A posição dos botões muda de tempos em tempos. Se algo sumiu, use a busca do topo.

## Quando a conta trava

Conta nova passa por uma verificação contra fraude. Cartão virtual, VPN e dados que não batem costumam atrapalhar. Se aparecer um bloqueio, abra um chamado: o suporte básico é gratuito e responde em até 24 horas.

> [!sim] Comece pequeno e apague
>
> Crie um Droplet do menor tamanho, brinque uma hora e destrua. O gasto fica em centavos, e você vê o ciclo inteiro.

> [!nao] Usar a conta pessoal para o trabalho
>
> A empresa precisa de um [time](/conceitos/times-e-papeis-na-digitalocean) próprio, com o cartão dela. Senão, no dia em que você sair, os servidores saem junto.

> [!atencao] O e-mail da conta é a chave-mestra
>
> Quem entra no seu e-mail redefine a senha da nuvem. Proteja o **e-mail** com dois fatores antes de proteger a DigitalOcean.
