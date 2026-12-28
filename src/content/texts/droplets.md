> [!definicao]
>
> Um **Droplet** é um **servidor virtual** (VM) com Linux. Ele tem processador, memória, disco e um endereço na internet, e só você manda nele. O nome quer dizer “gotinha”, e o **oceano** é a nuvem inteira.

> [!analogia] O apartamento no prédio
>
> O prédio é um computador enorme. Cada **apartamento** tem a própria porta, cozinha e chave, e um vizinho não entra no outro. O síndico cuida do elevador e do telhado. Dentro do seu, quem lava a louça é você. O Droplet é o apartamento; quem divide o prédio em apartamentos é o **hipervisor** (*hypervisor*).

```animacao
apartamento-no-predio-digitalocean
```

## O que vem dentro

| Peça | Em português |
| --- | --- |
| **vCPU** | O processador: quantas coisas ele faz ao mesmo tempo |
| **RAM** | A bancada de trabalho: rápida e apagada ao desligar |
| **SSD** | O armário: guarda mesmo desligado |
| **IPv4 público** | O endereço na internet |
| **Rede privada** | Um segundo endereço, só para conversar com os seus outros recursos |
| **Franquia de tráfego** | Quantos GiB podem sair por mês sem custo extra |

## A vida de um Droplet

**Do nascimento ao fim**

```fluxo
Criar: escolher região, imagem, tamanho e chave SSH
Entrar: por SSH, no endereço que ele recebeu
Preparar: usuário, firewall, atualizações, seu programa
Cuidar: backup, alertas e correções
Crescer: aumentar o tamanho ou criar irmãos
Destruir: apaga o disco e encerra a cobrança
```

**Desligar** (*power off*) só apaga a luz. A vaga continua reservada, e a conta também. **Destruir** (*destroy*) devolve o apartamento, com tudo o que havia dentro.

## Droplet ou serviço pronto?

| Situação | Melhor começar por |
| --- | --- |
| Tenho um código no Git e quero no ar | [App Platform](/conceitos/app-platform) |
| Preciso de um banco | [Banco gerenciado](/conceitos/bancos-gerenciados-da-digitalocean) |
| Quero instalar um programa específico, do meu jeito | **Droplet** |
| Quero aprender Linux de verdade | **Droplet** |
| Tenho dezenas de contêineres | [DOKS](/conceitos/doks) |

> [!sim] Bom uso
>
> Programas que precisam de controle do sistema, servidor de jogos, VPN, ferramentas internas e o clássico [Docker com Nginx](/conceitos/lab-droplet-com-docker-e-nginx).

> [!nao] O servidor de estimação
>
> Um Droplet montado à mão ao longo de dois anos, que ninguém sabe refazer, é uma bomba-relógio. Escreva a receita em [cloud-init](/conceitos/cloud-init-na-digitalocean), [Ansible](/conceitos/ansible-na-digitalocean) ou contêiner, e trate o servidor como substituível.

> [!atencao] Só Linux
>
> A DigitalOcean não oferece imagem de Windows, e a documentação diz que imagens próprias de Windows não são aceitas. Se o seu programa só roda em Windows Server, escolha outra nuvem para ele.
