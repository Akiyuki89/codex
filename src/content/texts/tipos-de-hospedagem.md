> [!definicao]
>
> **Hospedar** é deixar o projeto no ar. Há quatro jeitos principais: **arquivos estáticos**, **funções**, **servidor gerenciado** e **VPS**.

> [!analogia] Quatro jeitos de servir comida
>
> A **máquina de lanches** entrega o que já está pronto. O **cozinheiro de plantão** acorda quando chega um pedido. O **restaurante em shopping** fica aberto, e o shopping cuida da luz. O **sítio** é todo seu, inclusive o conserto do telhado.

```animacao
quatro-cozinhas-deploys
```

## Os quatro lado a lado

| | O que roda | Quem cuida da máquina | Nesta trilha |
| --- | --- | --- | --- |
| **Estático** | Nada: só entrega arquivos | A plataforma | Netlify, Vercel |
| **Função** | Um pedaço do back, por pedido | A plataforma | Netlify, Vercel |
| **Servidor gerenciado** | Seu programa, sempre ligado | A plataforma | Heroku, Mau, Square Cloud |
| **VPS** | O que você quiser | **Você** | Hostinger |

## Front e back pedem coisas diferentes

O **front** é o que roda no navegador. Depois do build, ele vira HTML, CSS e JavaScript parados em uma pasta. Ninguém precisa "ligar" esses arquivos: basta entregar.

O **back** é o programa que recebe pedidos, confere senhas e fala com o banco. Alguém precisa **executar** o código. Por isso ele cabe em função, servidor ou VPS, e não em hospedagem estática.

```ramos
Meu projeto
Só front -> hospedagem estática
Front e uma API pequena -> estático mais função
API que fica conversando (chat, fila) -> servidor gerenciado
Muitos programas, custo fixo -> VPS
```

## O que muda na função

Uma função não fica ligada entre um pedido e outro. Isso traz três consequências:

- O que você guarda em uma variável **pode sumir**. Dado importante vai para o banco.
- O primeiro pedido depois de um tempo parado demora mais. É a **partida a frio** (*cold start*).
- Existe um **tempo máximo** por pedido. Vídeo longo e relatório pesado não cabem.

> [!sim] Separe quando ajudar
>
> Front na Netlify e API no Heroku é uma combinação normal. Cada parte fica onde se dá melhor.

> [!nao] Pôr tudo em um VPS no primeiro projeto
>
> Você queria mostrar um site e acaba estudando firewall, certificado e backup. Vale a pena, em outra semana.

> [!atencao] O nome difícil é o mesmo assunto
>
> *Serverless* é a função. *PaaS* é o servidor gerenciado. *IaaS* é o VPS. Muda a palavra, e a pergunta continua: **quem conserta quando quebra?**
