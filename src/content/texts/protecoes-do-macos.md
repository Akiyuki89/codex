> [!definicao]
>
> O **macOS** traz várias proteções ligadas de fábrica. O **Gatekeeper** confere os programas que chegam. O **XProtect** procura ameaças conhecidas. O **SIP** protege o próprio sistema. E as **permissões de privacidade** perguntam antes de um programa usar a câmera, o microfone ou as suas pastas.

> [!analogia] O carro que já vem com airbag
>
> O carro novo sai da loja com cinto, airbag e freio que não trava. Você não escolheu peça por peça: veio **junto**. Mas o cinto só funciona se você o **puser**. E, se o carro apita porque a porta está aberta, colar uma fita no apito não fecha a porta. No Mac, quase tudo vem instalado. O elo fraco costuma ser a pessoa que clica em “Abrir mesmo assim”.

```animacao
carro-com-airbag-cy
```

## As camadas

| Proteção | O que faz | Como conferir no Terminal |
| --- | --- | --- |
| **Gatekeeper** | Só abre programa de desenvolvedor identificado e examinado | `spctl --status` |
| **Notarização** | A Apple examina o programa **antes** de ele ser distribuído | O Gatekeeper confere sozinho |
| **XProtect** | Acha e remove ameaças conhecidas | Atualiza-se sozinho |
| **SIP** | Nem o administrador altera os arquivos do sistema | `csrutil status` |
| **FileVault** | Prende a [criptografia do disco](/conceitos/criptografia-de-disco) à sua senha | `fdesetup status` |

A **notarização** merece uma linha a mais. Quem distribui programa fora da App Store o envia à Apple, que procura ameaças conhecidas e devolve um selo. Se depois se descobre que o programa é ruim, a Apple **cancela** o selo, e os Macs deixam de abri-lo.

## O que o SIP muda

Em outros sistemas, o administrador pode tudo. No Mac, com o **SIP** (Proteção da Integridade do Sistema), certas pastas e processos estão fora do alcance **até dele**. Um programa ruim que convence você a digitar a senha ainda esbarra nessa parede. Para desligar o SIP, é preciso reiniciar em um modo especial, em frente à máquina. Se um tutorial pede isso para instalar um aplicativo comum, feche o tutorial.

## Cinco minutos bem gastos

- [ ] **Atualizações automáticas** ligadas, inclusive as melhorias de segurança em segundo plano
- [ ] **FileVault** ligado, com a chave de recuperação guardada fora do Mac
- [ ] **Firewall** ligado, em Ajustes → Rede. Ele nem sempre vem ligado
- [ ] Bloqueio de tela rápido, com senha
- [ ] Em Ajustes → Privacidade e Segurança, revisar quem usa **Acessibilidade**, **Gravação de Tela** e **Acesso Total ao Disco**

O último item é o mais importante e o menos visitado. Um programa com Acessibilidade pode ver o que você digita e clicar por você. Tire tudo o que não reconhecer.

## Onde o Mac costuma cair

A história mais comum não envolve falha técnica. Um anúncio oferece um programa pago, de graça. Ou um site diz “para provar que não é um robô, abra o Terminal e **cole isto**”. A pessoa cola, digita a senha, e as camadas de cima saem da frente, porque **ela** autorizou.

A regra que resolve quase todos: ninguém sério pede para você colar um comando no Terminal para ver uma página.

## Quem está na mira

O **Modo de Isolamento** (*Lockdown Mode*) é para poucas pessoas: jornalistas, ativistas e autoridades que podem ser alvo de espionagem cara e dirigida. Ele bloqueia a maioria dos anexos em mensagens, corta recursos da web e recusa chamadas de quem você nunca chamou. A própria Apple diz que a maioria das pessoas nunca precisará dele.

## Na empresa

Uma frota de Macs é cuidada por um **MDM**, um serviço que aplica as regras a distância: FileVault obrigatório, chave de recuperação guardada, atualização com prazo. Sem isso, cada Mac é uma ilha, e ninguém sabe qual está sem criptografia.

> [!nao] Acreditar que Mac não pega vírus
>
> Ele foi menos atacado enquanto havia poucos. Hoje existe programa ruim feito só para Mac, em especial os que **roubam senhas** guardadas no navegador. O XProtect existe porque a Apple sabe disso.

> [!atencao] Versão antiga perde proteção aos poucos
>
> A Apple costuma corrigir as versões recentes do sistema. Em dezembro de 2026, a atual é a **27**, chamada Golden Gate. Um Mac que parou em uma versão velha continua ligando e funcionando, e vai acumulando falhas que não serão consertadas.
