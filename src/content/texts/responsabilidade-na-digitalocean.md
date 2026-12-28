> [!definicao]
>
> **Responsabilidade compartilhada** é o acordo que separa o trabalho: a DigitalOcean cuida da infraestrutura, e você cuida do que coloca em cima dela. A linha **muda de lugar** conforme o serviço.

> [!analogia] A casa de temporada
>
> O dono da casa garante telhado, água e luz. Trancar a porta, apagar o fogão e não perder a chave é com o hóspede. Num **hotel**, há camareira e recepção, e sobra menos para você. Mas a mala continua sendo sua nos dois.

```animacao
casa-de-temporada-digitalocean
```

## Onde passa a linha

| Tarefa | [Droplet](/conceitos/droplets) | [App Platform](/conceitos/app-platform) | [Banco gerenciado](/conceitos/bancos-gerenciados-da-digitalocean) |
| --- | --- | --- | --- |
| Prédio, energia, máquina física | DigitalOcean | DigitalOcean | DigitalOcean |
| Atualizar o sistema operacional | **Você** | DigitalOcean | DigitalOcean |
| Instalar e atualizar o programa principal | **Você** | DigitalOcean monta, você define a versão | DigitalOcean |
| Certificado HTTPS | **Você** | DigitalOcean | DigitalOcean |
| Backup | **Você liga** | Guarde os dados fora do app | Incluído em PostgreSQL, MySQL, MongoDB e OpenSearch |
| Seu código e seus dados | **Você** | **Você** | **Você** |
| Quem pode entrar | **Você** | **Você** | **Você** |

As duas últimas linhas nunca mudam.

## O Droplet é todo seu

A documentação é direta: Droplets são ***unmanaged***, isto é, não gerenciados. A equipe de suporte **não consegue entrar** no seu servidor. Isso protege seus dados e tem um preço: se você perder a senha e a chave, ninguém abre a porta por você. Existe a [recuperação](/conceitos/recuperar-um-droplet), mas quem faz é você.

## A lista de quem tem um Droplet

- [ ] Entrar por [chave SSH](/conceitos/chaves-ssh-na-digitalocean), sem senha
- [ ] Ligar o [firewall](/conceitos/cloud-firewalls) e abrir só o necessário
- [ ] Deixar as atualizações de segurança automáticas
- [ ] Ligar os [backups](/conceitos/backups-de-droplets) e **testar** a volta
- [ ] Ligar os [alertas](/conceitos/alertas-na-digitalocean) de disco e memória

O artigo do [primeiro acesso](/conceitos/primeiro-acesso-ao-droplet) faz os três primeiros com você.

> [!sim] Escolha pelo tempo que você tem
>
> Equipe pequena, sem ninguém de infraestrutura? Prefira o que é gerenciado. Você paga um pouco mais e devolve as madrugadas para dormir.

> [!nao] “Está na nuvem, então está seguro”
>
> A nuvem não sabe que a senha do seu painel é `123456`. Senha fraca, porta aberta e chave publicada no GitHub ficam do seu lado da linha.

> [!atencao] Backup que nunca foi restaurado é torcida
>
> O provedor guarda a cópia. Saber se ela **abre** é tarefa sua. Marque um dia por trimestre para restaurar e olhar.
