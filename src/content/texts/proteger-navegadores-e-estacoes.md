> [!definicao]
>
> **Estação** é o computador em que alguém trabalha. Protegê-la é reduzir o que **pode rodar**, o que **pode ser lido** e o que se perde se ela for tomada, sem impedir a pessoa de trabalhar.

> [!analogia] O avental do cozinheiro
>
> O **cozinheiro** põe avental, prende o cabelo e usa a **tábua certa** para cada coisa. Ninguém fica atrás dele dizendo “cuidado!” o dia todo. O avental já **está lá**. A faca volta para o lugar. O extintor fica perto. E ele não cozinha com a **chave do cofre** pendurada no pescoço, porque não precisa dela para fazer sopa.

```animacao
avental-do-cozinheiro-cy
```

## O que muda mais, com menos esforço

| Medida | O que corta |
| --- | --- |
| Atualização automática, com reinício em até 3 dias | Falhas conhecidas |
| Conta **comum** no dia a dia | Instalação sem querer |
| Bloquear macros e arquivos executáveis vindos da internet | O anexo clássico |
| [Disco cifrado](/conceitos/criptografia-de-disco) e tela que trava | Notebook perdido |
| [EDR](/conceitos/edr-e-xdr) em todas | O que passou |
| Bloqueio de anúncios e de domínios maliciosos | Sites falsos em resultados patrocinados |

## O navegador é o novo sistema

E-mail, notas, folha de pagamento: tudo está ali. E ele guarda o que interessa a quem ataca:

- **Sessões abertas**, que funcionam sem senha nem MFA
- **Senhas salvas** sem proteção extra
- **Extensões**, que podem ler cada página

Programas que roubam informações procuram justamente a pasta do navegador. Por isso, [sessões curtas](/conceitos/sessoes-e-tokens-guardar-renovar-e-revogar) para o que é sensível e um gerenciador de senhas separado fazem diferença.

## Extensões: a porta esquecida

Uma extensão com “ler e alterar todos os dados em todos os sites” vê o banco e o e-mail. E pode mudar de dono: um projeto honesto é **vendido**, e a próxima atualização vem diferente.

Este é um exemplo de política para Chrome e Edge, que bloqueia tudo e libera só o que foi avaliado:

```json politica-navegador.json
{
  "ExtensionInstallBlocklist": ["*"],
  "ExtensionInstallAllowlist": ["id-do-gerenciador-de-senhas"],
  "PasswordManagerEnabled": false,
  "RelaunchNotification": 2,
  "RelaunchNotificationPeriod": 259200000
}
```

Os dois últimos obrigam o navegador a reabrir em até três dias depois de baixar uma atualização. Sem reabrir, a versão antiga continua **rodando**. Confira os nomes na documentação da versão que você usa: não aplicamos a política em um parque de máquinas.

## Separar o que é diferente

**Quem administra usa outra máquina**

```fluxo
Dia a dia: e-mail, internet, documentos
Conta comum, sem poder
Administração: outra conta
De um computador que não abre e-mail
```

Se não der para ter dois computadores, uma máquina virtual ou um perfil separado já ajuda.

## Lista de uma máquina pronta

- [ ] Registrada no inventário, com dono
- [ ] Disco cifrado, com a chave de recuperação guardada pela equipe
- [ ] Usuário sem privilégio de administrador
- [ ] Atualização do sistema **e** do navegador forçada
- [ ] Só extensões da lista
- [ ] Pode ser apagada a distância
- [ ] Testei: um arquivo executável baixado é barrado?

> [!nao] Trancar tanto que as pessoas fogem
>
> Se o necessário não funciona, o trabalho vai para o computador de casa e para o e-mail pessoal, onde você não vê nada. A cada bloqueio, ofereça um **caminho aprovado** e rápido.

> [!atencao] Exceções envelhecem
>
> “Só por esta semana, administrador para instalar o plotter.” Um ano depois, continua. Dê a permissão com **prazo**, e tenha um relatório de quem ainda tem.
