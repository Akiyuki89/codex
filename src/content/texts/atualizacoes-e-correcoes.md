> [!definicao]
>
> Uma **correção**, ou *patch*, é um pedaço novo de programa que conserta um defeito. A correção de **segurança** conserta um defeito que alguém poderia usar para entrar, espiar ou estragar. Atualizar é a defesa mais barata que existe, e uma das mais adiadas.

> [!analogia] O recall do carro
>
> A montadora descobre que o freio de um modelo falha na chuva. Ela anuncia o **recall**: “traga o carro, trocamos a peça de graça”. No mesmo dia, todo mundo sabe do defeito, inclusive quem não devia. Quem leva o carro à oficina fica seguro. Quem guarda a carta na gaveta anda com um freio ruim que agora é **público**. A carta não conserta nada: só a oficina conserta.

```animacao
recall-do-freio-cy
```

## A corrida começa no anúncio

Antes da correção, pouca gente conhece o defeito. Depois dela, qualquer pessoa pode comparar a versão velha com a nova e descobrir o que mudou. Por isso a janela perigosa é a que vai do **anúncio** até a **instalação**.

A Microsoft publica correções na segunda terça-feira de cada mês, dia que ganhou o apelido de *Patch Tuesday*. As urgentes saem fora de hora.

## O que corrigir primeiro

Uma empresa pode ter centenas de correções na fila. Esta ordem ajuda:

1. **Já está sendo atacado?** A CISA, agência de segurança dos Estados Unidos, mantém uma lista pública e gratuita de falhas usadas em ataques reais, a **KEV**. Em dezembro de 2026, ela tem 1.870 falhas. Se a sua está lá, é hoje.
2. **Está de frente para a internet?** Site, VPN, e-mail e acesso remoto vêm antes do computador da copa.
3. **O que há atrás?** O servidor com os dados dos clientes pesa mais do que a tela do corredor.
4. **O resto** segue o calendário normal.

## O caminho de uma correção

```fluxo
Saber: ter a lista do que existe e receber os avisos
Decidir: quando, pela ordem acima
Testar: em poucas máquinas parecidas com as de verdade
Espalhar: em ondas, começando por um grupo pequeno
Conferir: a versão nova está mesmo instalada?
```

O último passo é o que mais se esquece. “Mandei instalar” e “está instalado” são coisas diferentes.

## No Linux

No Ubuntu, o `unattended-upgrades` instala sozinho as correções de segurança. Os dois `1` abaixo dizem que ele procura e instala todo dia:

```text /etc/apt/apt.conf.d/20auto-upgrades
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
```

Para ver o que falta, sem instalar nada, o `-s` simula. A palavra `security` marca as correções de segurança:

```bash
apt-get -s upgrade | grep security
```

```text
Inst tar [1.35+dfsg-4ubuntu0.4] (1.35+dfsg-4ubuntu0.5 Ubuntu:26.04/resolute-updates, Ubuntu:26.04/resolute-security [amd64])
```

Entre colchetes está a versão instalada, e entre parênteses, a nova. O `needrestart` completa o trabalho: ele aponta os serviços que ainda usam a versão antiga, porque não foram reiniciados.

## No Windows

Em **Configurações → Windows Update**, veja o histórico. O texto abaixo, no PowerShell, lista as correções mais recentes:

```text PowerShell
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5
```

O **Windows 10** deixou de receber correções comuns em 14 de outubro de 2025. Quem ainda o usa depende do programa pago de extensão, o **ESU**, ou precisa mudar de sistema.

## Quando não dá para corrigir

Às vezes a correção não existe, ou o equipamento do hospital não aceita. Então reduza o alcance do problema:

- Tire a máquina da internet e ponha em uma rede separada.
- Desligue a função defeituosa, se der.
- Vigie de perto o que entra e sai dela.
- Escreva **quem** aceitou o risco e **até quando**.

> [!nao] Esperar “estabilizar” sem data
>
> Adiar uma semana para testar é prudência. Adiar “até ter certeza” costuma virar meses. Marque o dia em que a correção entra, com ou sem certeza total.

> [!atencao] Nem só o sistema
>
> Navegador, leitor de PDF, roteador, câmera e biblioteca do seu projeto também têm correções. O roteador é o campeão do esquecimento: ele fica de frente para a internet, e quase ninguém entra na tela dele depois do primeiro dia.
