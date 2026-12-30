> [!definicao]
>
> **WannaCry** e **NotPetya** (2017) e **Stuxnet** (descoberto em 2010) são três *worms* que mudaram a forma de o mundo ver o assunto. Cada um deixou uma lição que ainda aparece em relatórios de hoje.

> [!analogia] As três enchentes da cidade
>
> Na primeira, a comporta existia e ninguém fechou. Na segunda, a água veio pelo cano de uma obra do vizinho. Na terceira, o medidor marcava nível normal enquanto o porão enchia. Os velhos contam as três, e cada uma mudou uma regra.

```animacao
tres-enchentes
```

## WannaCry, maio de 2017

**O que foi.** Em uma sexta-feira, mais de 200 mil computadores em cerca de 150 países mostraram um pedido de resgate. No Reino Unido, hospitais cancelaram consultas e desviaram ambulâncias.

**Como andou.** Por uma falha no compartilhamento de arquivos do Windows, sem ninguém clicar.

**O detalhe.** A correção tinha saído em **14 de março**. O ataque veio em **12 de maio**.

**Como parou.** Um pesquisador, Marcus Hutchins, viu que o programa consultava um endereço inexistente. Registrou o endereço, para estudar, e o programa passou a se desligar ao encontrá-lo.

**O que teria mudado o final?** Aplicar uma correção de dois meses. Ou bloquear a porta 445 entre redes.

## NotPetya, junho de 2017

**O que foi.** Seis semanas depois, começou na Ucrânia e parou empresas no mundo inteiro. A Maersk, gigante de navios, refez cerca de 4 mil servidores e 45 mil computadores em dez dias. A Casa Branca estimou o prejuízo total em mais de **US$ 10 bilhões**.

**Como entrou.** Pela atualização de um programa de **contabilidade** muito usado na Ucrânia. Uma [cadeia de suprimentos](/conceitos/ataques-a-cadeia-de-suprimentos).

**Como andou.** A mesma falha do WannaCry **e** senhas de administrador encontradas na memória. Por isso atingiu também máquinas **corrigidas**.

**O disfarce.** Pedia resgate, e não havia como devolver nada. Era um [*wiper*](/conceitos/wiper-feito-so-para-destruir).

**O que teria mudado o final?** Senhas de administrador diferentes, contas fortes longe das estações, redes separadas. A Maersk se recuperou graças a **um** controlador de domínio em Gana, que estava desligado por falta de luz.

## Stuxnet, descoberto em 2010

**O que foi.** Um programa feito para uma instalação específica: as centrífugas de Natanz, no Irã. Ali a rede não tinha ligação com a internet.

**Como entrou.** Tudo indica que por **pendrive**.

**O que fazia.** Alterava a velocidade das centrífugas até estragá-las, e enquanto isso **mostrava valores normais** aos operadores.

**O que teria mudado o final?** Conferir a grandeza física por um segundo caminho, independente da tela. Rede isolada não basta se objetos entram e saem.

## A linha do tempo da correção

A primeira lição cabe em uma conta:

```py prazo.py
from datetime import date

correcao = date(2017, 3, 14)
for nome, dia in [("WannaCry", date(2017, 5, 12)), ("NotPetya", date(2017, 6, 27))]:
    print(f"{nome:<9} {(dia - correcao).days:>4} dias depois da correção")

print("\nquem estava a salvo da falha, conforme o prazo da casa:")
for prazo in (15, 30, 60, 90, 180):
    r = ["sim" if correcao.toordinal() + prazo < d.toordinal() else "NÃO" for d in (date(2017, 5, 12), date(2017, 6, 27))]
    print(f"  corrige em até {prazo:>3} dias   WannaCry: {r[0]}   NotPetya: {r[1]}")
```

O resultado:

```text saída
WannaCry    59 dias depois da correção
NotPetya   105 dias depois da correção

quem estava a salvo da falha, conforme o prazo da casa:
  corrige em até  15 dias   WannaCry: sim   NotPetya: sim
  corrige em até  30 dias   WannaCry: sim   NotPetya: sim
  corrige em até  60 dias   WannaCry: NÃO   NotPetya: sim
  corrige em até  90 dias   WannaCry: NÃO   NotPetya: sim
  corrige em até 180 dias   WannaCry: NÃO   NotPetya: NÃO
```

Quem corrigia em um mês dormiu na primeira noite. Hoje a folga é bem menor: falhas graves da borda são usadas em dias. A tabela do seu time precisa de uma linha com `3`.

## O que os três têm em comum

| | WannaCry | NotPetya | Stuxnet |
| --- | --- | --- | --- |
| Andava sozinho | sim | sim | sim |
| Entrada | exposição | fornecedor | objeto |
| Objetivo | dinheiro | destruição | sabotagem |
| Lição | corrigir | separar e proteger contas | conferir por outro caminho |

E um quarto ponto, que atravessa os três: o estrago alcançou gente que **não era o alvo**. Hospitais, portos, lojas. Ninguém é pequeno demais para estar no caminho.

## Usar em sala

Histórias ensinam melhor do que listas. Escolha uma e pergunte à equipe:

- [ ] Qual dos três nos pegaria hoje, e por quê?
- [ ] Quanto tempo levamos para corrigir a última falha grave?
- [ ] Que programa de fornecedor se atualiza sozinho aqui, com poder alto?
- [ ] Que número acreditamos só porque a tela mostra?

## E quem fez?

Governos atribuíram publicamente o WannaCry à Coreia do Norte e o NotPetya à Rússia. O Stuxnet é atribuído pela imprensa a Estados Unidos e Israel, que nunca confirmaram. [Atribuir é difícil](/conceitos/grupos-conhecidos-e-a-armadilha-da-atribuicao), e a resposta não muda o que você precisa fazer na segunda-feira.

> [!nao] Números com margem
>
> As quantidades variam conforme a fonte, e usei as mais citadas. A conta dos prazos usa as datas públicas.

> [!atencao] O teste do pendrive
>
> Coloque um pendrive com uma etiqueta “Fotos da festa” na sala dos professores. Nada dentro. Veja se alguém o entrega à equipe. Quem entregar ganha um café, e a escola ganha uma história própria.

## Fontes

- [CISA: WannaCry](https://www.cisa.gov/news-events/alerts/2017/05/12/indicators-associated-wannacry-ransomware)
- [Microsoft: boletim MS17-010](https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010)
- [ATT&CK: NotPetya](https://attack.mitre.org/software/S0368/)
- [ATT&CK: Stuxnet](https://attack.mitre.org/software/S0603/)
