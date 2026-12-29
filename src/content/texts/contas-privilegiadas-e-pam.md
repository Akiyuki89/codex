> [!definicao]
>
> Uma **conta privilegiada** pode mudar regras, criar contas ou apagar tudo. **PAM**, gestão de acesso privilegiado, é o conjunto de práticas e ferramentas para que esse poder seja **raro, curto e registrado**.

> [!analogia] O vidro do extintor
>
> O **extintor** fica atrás de um vidro, no corredor, à vista de todos. Ninguém o leva para casa. Em um incêndio, você **quebra o vidro**, toca o **alarme** e usa. Depois, alguém pergunta o que houve e **troca o vidro**. Se o vidro aparece quebrado e não houve fogo, também é notícia. E, uma vez por ano, conferem se o extintor **ainda funciona**.

```animacao
vidro-do-extintor-cy
```

## Quais são as suas

| Conta | Por que é privilegiada |
| --- | --- |
| Administrador do provedor de identidade | Cria e redefine qualquer conta |
| Dono da conta na nuvem | Apaga tudo, inclusive backups |
| `root` e administradores de servidores | Mudam o sistema e os logs |
| Dono do banco | Lê e altera qualquer dado |
| Conta do registro de domínio | Aponta o site para outro lugar |
| Quem publica o código | Leva código à produção |
| Suporte que redefine senhas | Pode virar **qualquer** pessoa |

As duas últimas quase nunca aparecem na lista. Deveriam.

## Duas contas para a mesma pessoa

A Eva cuida da infraestrutura. Ela lê e-mail com `eva.nunes` e administra com `eva.nunes-adm`. A segunda não tem caixa de e-mail, não navega na internet e só entra com chave física. Se um anexo ruim pegar a primeira, o estrago para nela.

## Poder com hora marcada

**Just-in-time** quer dizer: o acesso nasce quando é preciso e morre sozinho. O `sudo` clássico já sabe fazer:

```text /etc/sudoers.d/emprestimo
bia ALL=(root) NOTAFTER=20270104180000Z NOPASSWD: /usr/bin/id
```

Testamos com um prazo de quatro segundos e um comando inofensivo:

```text
## agora
root
## 5 segundos depois
sudo: a password is required
```

Ninguém precisou lembrar de tirar o acesso.

> [!atencao] Confira qual sudo você tem
>
> No Ubuntu 26.04, o comando `sudo` é o **sudo-rs**, escrito em Rust, e ele respondeu `NOTAFTER is not supported by sudo-rs`. O teste acima usou o clássico, instalado como `sudo.ws`. Valide sempre com `visudo -c`: com o arquivo inválido, o sudo-rs recusou o acesso, que é o lado certo para errar.

Para contas de prestador, o prazo vai na própria conta: `useradd -m -e 2027-01-05 prestador`.

## O pedido

**Emprestar o poder**

```fluxo
A pessoa pede, com motivo e tempo
Outra pessoa aprova
O acesso abre, por exemplo, por uma hora
Tudo o que ela faz é gravado
O prazo acaba, e o acesso fecha
Alguém lê o registro das ações graves
```

Ferramentas de PAM fazem isso com aprovação, cofre de senhas e gravação da sessão. Na nuvem, os provedores têm versões próprias. Uma escola pequena pode começar com o `sudo`, um chamado e um log em **outra máquina**.

## Quebrar o vidro

E se o provedor de identidade cair, com todos os administradores dentro dele?

- [ ] Existem **duas** contas de emergência, fora do login único
- [ ] Cada uma com chave física, em envelope lacrado, em lugares diferentes
- [ ] O uso dispara alerta para mais de uma pessoa
- [ ] A cada semestre, alguém **testa** e troca o lacre
- [ ] O passo a passo está impresso

O último item parece antiquado. No dia em que nada funciona, a documentação on-line também não abre.

## O que observar

| Sinal | Por que importa |
| --- | --- |
| Uso da conta de emergência | Sempre merece uma ligação |
| Administração fora do horário | Pode ser plantão, ou não |
| Novo administrador criado | Confirme com quem aprovou |
| Registro de auditoria desligado | Trate como incidente |
| A conta comum tentando administrar | Hábito ruim, ou conta roubada |

> [!nao] Uma senha de administrador para a equipe
>
> Quando os cinco usam `admin`, o log diz que “admin apagou”. Ninguém consegue provar que não foi. Quando um sai, a senha continua com ele. Cada pessoa, a sua conta. Se um equipamento só aceita uma, guarde a senha em um cofre que registre **quem** a retirou.

> [!atencao] O cofre é o novo alvo
>
> Reunir todas as senhas de administração em um lugar o torna o alvo mais valioso da casa. Ele precisa de MFA forte, atualização em dia, backup testado e **dois** donos. E de um plano para o dia em que não abrir.
