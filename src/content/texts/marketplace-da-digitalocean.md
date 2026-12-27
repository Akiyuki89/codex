> [!definicao]
>
> O **Marketplace** é o catálogo da DigitalOcean com mais de 300 itens prontos: WordPress, Docker, n8n, GitLab, Supabase. Você escolhe, e nasce um [Droplet](/conceitos/droplets) com o programa instalado e configurado no básico.

> [!analogia] O bolo de caixinha
>
> A mistura já vem medida. Em meia hora, há bolo na mesa, sem saber a proporção de fermento. Mas a caixinha **não lava a forma**, não guarda o que sobrou e não avisa quando estragou. Cozinhar ficou rápido; cuidar da cozinha é igual.

```animacao
bolo-de-caixinha-digitalocean
```

## Os tipos

| Tipo | O que é | Exemplo |
| --- | --- | --- |
| **Droplet 1-Click** | Imagem de máquina | WordPress, Docker, Coolify |
| **Kubernetes 1-Click** | Pacote para o [DOKS](/conceitos/doks) | Pilha de monitoramento |
| **1-Click Models** | Modelo de IA em um [GPU Droplet](/conceitos/gpu-droplets) | Modelos abertos |
| **SaaS Add-Ons** | Serviço de outra empresa, na sua fatura | E-mail, monitoramento |

## Criar

```bash
doctl 1-click list --type droplet
doctl compute droplet create oficina --region nyc3 \
  --size s-1vcpu-2gb --image docker-20-04 \
  --ssh-keys "$ID_DA_CHAVE" --enable-monitoring --wait
```

O nome do item serve como `--image`. O número no nome, como em `docker-20-04`, costuma vir da primeira versão publicada. Confira na página do item qual sistema ele traz hoje.

Em um cluster:

```bash
doctl 1-click list --type kubernetes
doctl kubernetes 1-click install ID_DO_CLUSTER --1-clicks monitoring
```

## Primeiros minutos

Muitos itens terminam a instalação **no primeiro acesso por SSH**: aparecem perguntas sobre domínio, e-mail e senha. Até lá, a página pode mostrar um aviso de espera.

1. Entre por SSH e leia a mensagem de boas-vindas. Ela diz onde estão as senhas geradas.
2. Troque a senha do administrador.
3. Aponte o [domínio](/conceitos/dns-na-digitalocean) e ligue o HTTPS.
4. Atualize o sistema: a imagem pode ter meses.
5. Feche as portas que não usa com um [Cloud Firewall](/conceitos/cloud-firewalls).
6. Ligue o [backup](/conceitos/backups-de-droplets).

## Quando vale

| Situação | Marketplace? |
| --- | --- |
| Conhecer um programa hoje à tarde | Sim |
| Blog ou ferramenta interna pequena | Sim, com backup |
| Produto que cresce, com várias máquinas | Melhor uma [receita sua](/conceitos/cloud-init-na-digitalocean) |
| Banco de dados de produção | Prefira o [gerenciado](/conceitos/bancos-gerenciados-da-digitalocean) |

## Olhe a etiqueta

Cada item diz **quem mantém**: a DigitalOcean, a empresa do programa ou alguém da comunidade. Os marcados como **SharkLabs** são experimentais e podem parar de receber versões. Há também uma página com os itens aposentados.

> [!atencao] Um clique, e aberto ao mundo
>
> Alguns programas sobem com a tela de instalação pública. Se você não terminar logo, outra pessoa pode terminar no seu lugar e virar administradora. Crie só quando tiver dez minutos para concluir.

> [!nao] Achar que alguém atualiza
>
> A imagem é uma foto do dia em que foi feita. O Droplet que você criou não recebe versões novas do Marketplace. WordPress desatualizado é uma das invasões mais comuns da internet.
