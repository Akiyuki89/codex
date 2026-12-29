> [!definicao]
>
> **Hospedar** é pôr o sistema em um computador ligado o tempo todo na internet. **Hospedagem compartilhada** divide um servidor entre muitos sites. **VPS**, *virtual private server*, é uma máquina virtual só sua. **Plataforma** recebe o seu código e cuida do resto.

> [!analogia] Onde morar
>
> No quarto de pensão, tudo está pronto, e as regras são da dona. No apartamento alugado, você decide mais e **troca a lâmpada**. Na casa própria, o telhado é problema seu. E há o hotel: caro por noite, e ninguém liga às três da manhã para falar do cano.

```animacao
onde-morar-php
```

## As quatro opções

| | Compartilhada | VPS | Plataforma | Kubernetes |
| --- | --- | --- | --- | --- |
| Quem atualiza o sistema | a empresa | **você** | a empresa | dividido |
| Processo de fila | quase nunca | sim | sim | sim |
| Versão do PHP | as que oferecem | qualquer uma | muitas | qualquer uma |
| Crescer no pico | não | na mão | automático | automático |
| Custo do serviço | baixo | baixo a médio | médio a alto | alto |
| Custo em horas | baixo | médio | baixo | alto |

A última linha é a que as pessoas esquecem de somar.

## Hospedagem compartilhada

Site institucional, blog, loja pequena em WordPress. Você envia os arquivos e pronto. Os cuidados:

- Escolha a versão do PHP no painel. A padrão pode ser velha.
- Aponte o domínio para a pasta `public`. Se não for possível, deixe o código **acima** da pasta pública.
- Prefira SFTP ou Git ao FTP, que manda a senha aberta.
- Sem processos ligados, a fila vira uma tarefa agendada a cada minuto.

## VPS

Uma máquina com Linux e a sua senha. Você instala Nginx, PHP e banco, e ganha estes deveres:

- [ ] Entrar por chave SSH, com senha desligada.
- [ ] Atualizações de segurança automáticas.
- [ ] Firewall: só 80, 443 e SSH.
- [ ] Banco sem porta aberta para fora.
- [ ] Certificado HTTPS com renovação automática.
- [ ] Cópia de segurança **fora** da máquina, restaurada em teste todo mês.
- [ ] Alerta de disco cheio e de site fora do ar.
- [ ] Alguém que atenda ao alerta.

Ferramentas como Laravel Forge, Ploi e Coolify fazem boa parte da montagem. O dever continua seu.

## Plataforma

Você envia o código ou a imagem, e ela roda. Laravel Cloud, Symfony com a Upsun, Google Cloud Run, Fly.io, Render e outras. Pontos para conferir antes:

- Tem processo de fila e tarefa agendada?
- O disco é permanente? Em geral **não**: arquivos vão para um armazenamento de objetos.
- Quanto custa se o movimento dobrar? E se um robô visitar o site a noite toda?
- Há servidor no Brasil? A distância acrescenta dezenas de milissegundos por ida.
- Dá para sair? Com uma imagem Docker, mudar de casa é mais fácil.

## Como escolher

```ramos
Quem vai cuidar?
Ninguém, é um site simples | hospedagem compartilhada
Alguém da equipe, algumas horas por mês | VPS com uma ferramenta de gestão
A equipe quer só programar | plataforma
Vários serviços e pessoas de operação | Kubernetes ou nuvem completa
```

Comece pelo mais simples que atende. Mudar depois é possível, e fica fácil se o projeto segue três regras: configuração em variáveis, arquivos fora do disco e sessão fora do processo.

## A conta inteira

Um exemplo de raciocínio, com valores inventados. A plataforma custa R$ 400 por mês, e a VPS, R$ 80. A diferença é R$ 320. Se a VPS consome quatro horas mensais de alguém, **a plataforma já saiu mais barata**. Com dez sistemas na mesma VPS, a conta se inverte.

## Dados pessoais

Se o sistema guarda dados de clientes, a LGPD vale onde quer que ele esteja. Pergunte em que país ficam os dados e as cópias, assine o contrato de tratamento de dados e limite quem tem acesso. Isso não muda com o tipo de hospedagem.

> [!nao] A cópia de segurança que não foi testada
>
> Toda empresa que perdeu dados tinha uma cópia, ou achava que tinha. Restaure uma vez por mês em outro lugar e veja o sistema abrir. Se demorou seis horas, agora você sabe o prazo real.

> [!atencao] O que fica
>
> Escolha por quem vai cuidar. Some horas ao preço. Deixe o projeto pronto para mudar de casa, e teste a restauração.
