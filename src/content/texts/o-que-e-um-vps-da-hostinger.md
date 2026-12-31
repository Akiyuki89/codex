> [!definicao]
>
> **VPS** quer dizer servidor virtual privado. É um pedaço de um computador grande, com processador, memória e disco reservados, onde você manda como **administrador**. A **Hostinger** é uma das empresas que alugam.

> [!analogia] O terreno murado
>
> Nas outras plataformas você aluga um apartamento mobiliado. O VPS é um **terreno com muro, água e luz**. Dá para construir o que quiser. Mas quem levanta a casa, põe a fechadura e corta a grama é você.

```animacao
terreno-murado-vps
```

## O que muda

| | Netlify, Vercel, Heroku | VPS |
| --- | --- | --- |
| Instalar o Node | Já vem | Você |
| HTTPS | Automático | Você liga, e depois renova sozinho |
| Atualização de segurança | Deles | Sua |
| Banco | Serviço à parte | Pode ficar na mesma máquina |
| Preço | Por uso ou por item | Fixo por mês |
| Limite de tempo por pedido | Sim | O que você configurar |

## A cara do que vamos montar

**Um pedido no VPS**

```fluxo
O navegador pede recados.exemplo.com
O DNS responde o número IP do VPS
O firewall deixa passar as portas 80 e 443
O Nginx recebe e cuida do HTTPS
Arquivo do site: ele mesmo entrega
API: ele repassa para o Node, na porta 3000
O Node conversa com o Postgres, sem sair da máquina
```

## Dois caminhos neste módulo

| Caminho | Tópicos | Para quem |
| --- | --- | --- |
| **Direto na máquina** | [Node e PM2](/conceitos/node-e-pm2-no-vps), [Nginx](/conceitos/nginx-no-vps), [HTTPS](/conceitos/https-com-certbot-no-vps) | Quer ver cada peça funcionando |
| **Com Docker** | [Docker](/conceitos/docker-no-vps), [Compose](/conceitos/front-api-e-banco-com-compose-no-vps) | Quer subir tudo com um comando |

Comece pelo primeiro para entender. Use o segundo no dia a dia.

## Combina com você?

| Sim | Não |
| --- | --- |
| Vários projetos pequenos em uma máquina só | Um site estático e nada mais |
| Programa sempre ligado, com WebSocket | Ninguém no time quer cuidar de Linux |
| Quer aprender servidor de verdade | Precisa crescer sozinho de 1 para 100 máquinas |

> [!sim] Reserve meia hora por mês
>
> Atualizar pacotes, olhar o disco e testar um backup. É o preço da liberdade.

> [!nao] Deixar um VPS ligado e esquecido
>
> Programas de invasão varrem a internet inteira. Máquina sem atualização acaba encontrada.

> [!atencao] Não é hospedagem compartilhada
>
> Na mesma empresa existe a "hospedagem de sites", feita para PHP e WordPress, com painel pronto. Lá você não instala o que quer. Confira o nome do plano antes de pagar.
