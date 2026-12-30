> [!definicao]
>
> **Sinal de infecção** é uma mudança que combina com a presença de malware. Nenhum sinal sozinho é certeza. O que se faz é juntar alguns, comparar com o normal e decidir se vale investigar.

> [!analogia] A planta que amarelou
>
> Pode ser falta de água, água demais, sol, praga. Olhar só a folha leva a regar o que já estava encharcado. Quem cuida põe o dedo na terra, vira a folha, e olha a planta do lado, que está ótima.

```animacao
planta-amarelada
```

## Fortes, médios e fracos

| Força | Sinal |
| --- | --- |
| **Forte** | antivírus ou firewall desligado sem ninguém ter desligado |
| **Forte** | entrada na sua conta de lugar ou aparelho que não é seu |
| **Forte** | contatos recebendo mensagens que você não mandou |
| **Forte** | arquivos com nomes trocados, ou bilhete de resgate |
| **Médio** | programa ou extensão que ninguém instalou |
| **Médio** | buscador ou página inicial trocados |
| **Médio** | muito tráfego de saída com a máquina parada |
| **Fraco** | lentidão, travamento, ventoinha |
| **Fraco** | propaganda **dentro** de um site |
| **Falso** | página dizendo “seu computador está infectado” |

A última linha é um golpe. Uma página não consegue examinar o seu computador. Feche a aba, e o navegador se for preciso, e não ligue para o número mostrado.

## O pior não avisa

Um [*infostealer*](/conceitos/spyware-keylogger-e-infostealer) entra, copia e some em minutos. Não há lentidão, nem janela. O primeiro sinal chega **pela conta**: um aviso de acesso, uma compra, um código que você não pediu.

Por isso ligue os avisos de acesso novo em e-mail, banco e redes. Eles veem o que a máquina não mostra.

## Comparar com ontem

Olhar uma lista de cem programas não ajuda. Olhar **o que mudou** ajuda muito. A escola guarda uma foto semanal do que inicia sozinho em cada máquina:

```text semana1.txt
servico  impressora        C:\Windows\System32\spoolsv.exe
servico  antivirus         C:\Program Files\Antivirus\av.exe
tarefa   copia-diaria      C:\Escola\copia.exe
inicio   mensageiro        C:\Program Files\Mensageiro\msg.exe
```

```text semana2.txt
servico  impressora        C:\Windows\System32\spoolsv.exe
tarefa   copia-diaria      C:\Escola\copia.exe
inicio   mensageiro        C:\Program Files\Mensageiro\msg.exe
tarefa   AtualizaSistema   C:\Users\lia\AppData\Roaming\upd\upd.exe
```

```bash
diff semana1.txt semana2.txt | grep '^[<>]' | sed 's/^</SUMIU /; s/^>/SURGIU/'
```

```text saída
SUMIU  servico  antivirus         C:\Program Files\Antivirus\av.exe
SURGIU tarefa   AtualizaSistema   C:\Users\lia\AppData\Roaming\upd\upd.exe
```

Duas linhas, e as duas importam. O antivírus sumiu da lista na mesma semana em que surgiu uma tarefa com nome genérico, rodando da pasta pessoal. Separadas, seriam “estranho”. Juntas, são um caso.

## Um roteiro de quinze minutos

**No Windows:**

1. Segurança do Windows: tudo ligado? O histórico mostra algo?
2. Configurações → Aplicativos → **Inicialização**. O que você não reconhece?
3. Programas instalados, ordenados por **data**.
4. Gerenciador de Tarefas: clique com o botão direito em **Abrir local do arquivo** no que estranhar.
5. Extensões do navegador.
6. Verificação **offline** do Defender, que reinicia e examina de fora.

Quem administra usa o **Autoruns**, da Sysinternals. Ele lista tudo o que inicia sozinho, com o editor de cada um.

**No Linux:**

```bash
systemctl list-units --type=service --state=running   # o que roda
systemctl list-timers --all; crontab -l               # o que está agendado
ss -tupn state established                            # com quem fala
last -a | head                                        # quem entrou
```

**No celular:** veja [malware de celular](/conceitos/malware-de-celular).

**Nas contas:** aparelhos conectados, regras de encaminhamento do e-mail, aplicativos com acesso.

O último grupo é o que mais se pula, e o que mais encontra.

## Não é só vírus que muda uma máquina

- atualização grande rodando no fundo;
- disco cheio ou com defeito;
- vinte abas abertas;
- programa novo que **alguém da equipe** instalou.

Pergunte antes. “Alguém mexeu nesta máquina na terça?” resolve metade dos casos em um minuto.

## Quando parar de investigar e agir

- [ ] Um sinal **forte**: trate como caso.
- [ ] Dois sinais **médios** ao mesmo tempo: também.
- [ ] Só fracos: manutenção comum, e volte a olhar em uma semana.

Para agir, siga [o que fazer se for infectado](/conceitos/o-que-fazer-se-for-infectado). E anote o que viu **antes** de mexer.

> [!nao] Fotos inventadas
>
> As listas de programas foram escritas para o exemplo, e os caminhos do Windows vêm da documentação.

> [!atencao] Tire a primeira foto hoje
>
> Exporte agora a lista do que inicia sozinho em três máquinas boas. No dia da dúvida, ela responde o que nenhum antivírus responde: o que é **novo**?

## Fontes

- [Sysinternals: Autoruns](https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns)
- [CERT.br: cartilha](https://cartilha.cert.br/)
