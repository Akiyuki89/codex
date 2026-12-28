> [!definicao]
>
> ***Hardening***, ou **reforço**, é ajustar um sistema para que ele ofereça o mínimo a quem quer entrar. Sistemas vêm de fábrica prontos para **funcionar** em qualquer lugar. O reforço os deixa prontos para o **seu** lugar, com o resto desligado.

> [!analogia] A casa antes da viagem
>
> Antes de viajar, você não constrói um muro. Você dá uma volta pela casa. Fecha a janela da cozinha, tira a chave de debaixo do tapete, desliga o que não precisa ficar ligado e pede ao vizinho que olhe o portão. Nada disso custa dinheiro. E, no fim, **confere** a porta da frente, puxando a maçaneta. Metade dos arrombamentos começa por uma janela esquecida.

```animacao
volta-pela-casa-cy
```

## A volta pela casa, em cinco passos

| Passo | Pergunta | Exemplo |
| --- | --- | --- |
| 1. **Tirar** | O que está aqui e ninguém usa? | Programa de teste, conta antiga, serviço de impressão |
| 2. **Fechar** | O que está aberto para fora? | Porta do banco de dados na internet |
| 3. **Limitar** | Quem pode mais do que precisa? | Serviço rodando como root |
| 4. **Anotar** | Se algo acontecer, vou saber? | Log ligado e com cópia fora |
| 5. **Conferir** | Funcionou mesmo? | Ferramenta de medida, e um teste de verdade |

A ordem importa. Não adianta configurar com capricho um serviço que deveria ter sido **removido**.

## Um exemplo de ponta a ponta

Pegamos um Ubuntu 26.04 com servidor de SSH. De fábrica, ele responde assim:

```bash
sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|x11forwarding) '
```

```text
maxauthtries 6
permitrootlogin prohibit-password
passwordauthentication yes
x11forwarding yes
```

`sshd -T` mostra o que vale **de verdade**, e não o que está escrito em um dos arquivos. Aceitar senha convida robôs a adivinhar. O `x11forwarding` serve para abrir janelas gráficas, e um servidor não precisa. Trocamos em um arquivo separado:

```text /etc/ssh/sshd_config.d/10-loja.conf
PermitRootLogin no
PasswordAuthentication no
MaxAuthTries 3
X11Forwarding no
AllowTcpForwarding no
AllowAgentForwarding no
LogLevel VERBOSE
```

```bash
sudo sshd -t && sudo systemctl reload ssh    # -t confere o texto antes
```

Antes de sair, **abra uma segunda janela** e entre com a chave. Se algo deu errado, a primeira ainda está aberta para desfazer.

## Medir

O **Lynis** é um programa livre que examina um Linux e lista o que melhorar. Ele só lê:

```bash
sudo apt install lynis
sudo lynis audit system --quick
```

No nosso teste, em um contêiner, aplicamos o arquivo acima, instalamos as correções pendentes, o Fail2ban e o auditd, fechamos a `umask`, separamos as pastas temporárias e pusemos um aviso de acesso restrito:

| | Antes | Depois |
| --- | --- | --- |
| Índice do Lynis | 61 | 67 |
| Avisos | 2 | 1 |

O número subiu só seis pontos, e o servidor ficou **bem** mais protegido: entrar por senha deixou de ser possível. A nota soma dezenas de itens com pesos parecidos, e não sabe o que importa para você. Use a **lista**. Deixe a nota para comparar a mesma máquina com ela mesma.

## Fazer durar

Uma máquina ajustada à mão volta a ficar torta. Alguém abre uma porta para testar, e esquece. Isso tem nome: **desvio de configuração**. Três saídas:

- **Escreva como código**, com o [Ansible](/conceitos/hardening-com-ansible), por exemplo, e aplique de novo toda semana.
- **Parta de uma imagem pronta** e reforçada, em vez de reforçar cada máquina.
- **Compare sozinho**, com uma tarefa que avisa quando algo sai do combinado.

- [ ] Só os programas necessários instalados
- [ ] Só as portas necessárias abertas, conferidas **de fora** da máquina
- [ ] Entrada por chave ou com segundo fator
- [ ] Serviços com conta própria e pouco poder
- [ ] Correções automáticas, logs com cópia e backup testado
- [ ] Tudo isso escrito em um repositório

> [!nao] Aplicar duzentas mudanças de uma vez
>
> O sistema para, ninguém sabe qual foi, e a equipe desfaz **todas**. No fim, a máquina fica menos segura que antes, porque agora ninguém quer mexer. Vá de cinco em cinco.

> [!atencao] Segurança que atrapalha é contornada
>
> Uma regra que impede as pessoas de trabalhar produz a senha no papel colado no monitor. Antes de apertar, pergunte a quem usa. A melhor configuração é a que ninguém precisa driblar.
