> [!definicao]
>
> Dois casos de **cadeia de suprimentos** que se completam. No **SolarWinds** (2020), a máquina que monta o programa foi invadida. No **XZ** (2024), alguém virou **mantenedor** de um projeto livre e publicou a versão adulterada com as próprias mãos.

> [!analogia] O relojoeiro que ouviu um tique a mais
>
> A oficina recebe cem relógios lacrados da melhor fábrica. Todos marcam a hora certa. Um senhor encosta o ouvido em um deles e franze a testa: há um tique a mais. Poderia ter dado de ombros. Abriu.

```animacao
tique-a-mais
```

## SolarWinds: a fábrica

**O produto.** O Orion, programa que vigia redes. Precisa de acesso a tudo, por natureza.

**O que houve.** Invasores chegaram à esteira de montagem. Durante a compilação, um arquivo era **trocado** e depois devolvido ao original. Quem lia o repositório via código limpo. O produto saía adulterado e **assinado** pela empresa.

**O alcance.** Cerca de 18 mil clientes instalaram. Em uma parte bem menor, incluindo órgãos do governo dos Estados Unidos, os invasores seguiram adiante. O programa esperava em torno de duas semanas antes de agir.

**Como apareceu.** A empresa de segurança FireEye, uma das vítimas, notou que **um segundo celular** havia sido registrado para o MFA de um funcionário. Ligaram para ele. Não era dele. Puxaram o fio.

## XZ: a confiança

**O produto.** Uma biblioteca de compactação, presente em quase todo Linux, mantida nas horas vagas por **uma** pessoa.

**O que houve.** Por cerca de dois anos, alguém com o nome “Jia Tan” mandou contribuições boas. Outras contas pressionavam o mantenedor, cansado, a aceitar ajuda. Ele aceitou. Em fevereiro de 2024 saíram as versões 5.6.0 e 5.6.1, com uma porta escondida que afetava o SSH em algumas distribuições.

**Onde estava.** No **pacote publicado**, e não no repositório visível. Havia um arquivo a mais, disfarçado de dado de teste.

**Como apareceu.** Andres Freund, que trabalha com o PostgreSQL, media desempenho. A entrada por SSH levava **meio segundo** a mais. Foi investigar e publicou o achado em 29 de março de 2024. Faltavam semanas para a versão chegar às principais distribuições estáveis.

## Lado a lado

| | SolarWinds | XZ |
| --- | --- | --- |
| Atacaram | a esteira | a pessoa |
| Paciência | meses | anos |
| O repositório mostrava? | não | em parte |
| Assinatura válida | sim | sim |
| Percebido por | registro de MFA estranho | demora de meio segundo |
| Percebido | após 9 meses em uso | antes de se espalhar |

A assinatura diz **quem** publicou. Nos dois casos dizia a verdade. O que faltava saber é **como** foi feito, e disso cuidam a [procedência (SLSA)](/conceitos/slsa-de-onde-veio-este-arquivo) e as montagens reproduzíveis.

## Medir para poder estranhar

Meio segundo só chama atenção de quem conhece o normal. Este programa vigia um tempo de resposta e avisa quando ele muda de patamar:

```py patamar.py
from statistics import mean, pstdev

dias = [(l.split()[0], float(l.split()[1])) for l in open("entrada_ssh.txt")]
JANELA = 10
for i in range(JANELA, len(dias)):
    antes = [v for _, v in dias[i - JANELA:i]]
    dia, v = dias[i]
    m, dp = mean(antes), pstdev(antes)
    if abs(v - m) > 6 * dp:
        print(f"{dia}: {v:.2f} s, quando o normal era {m:.2f} s ({v - m:+.2f})")
        print("pergunte: o que foi atualizado neste dia?")
        break
```

O resultado:

```text saída
2024-02-19: 0.81 s, quando o normal era 0.29 s (+0.51)
pergunte: o que foi atualizado neste dia?
```

A última linha é a ponte. Guarde **quando cada pacote mudou** ao lado das medidas. No Debian e no Ubuntu está em `/var/log/dpkg.log`.

## O que fica para a escola

**Sobre fornecedores com poder alto:**

- [ ] O programa que vigia tudo precisa falar com a internet inteira? Limite a saída dele.
- [ ] Conta própria, só com o que usa.
- [ ] Atualização instalada primeiro em uma máquina, por alguns dias.

**Sobre projetos livres:**

- [ ] Quantas pessoas mantêm a peça de que você depende?
- [ ] Dá para ajudar, com dinheiro ou trabalho? O XZ foi possível porque uma pessoa estava sozinha.
- [ ] Trate quem mantém com respeito. A pressão foi parte do ataque.

**Sobre as pessoas:**

- [ ] Todo registro novo de MFA gera aviso ao dono e à equipe.
- [ ] “Está um pouco mais lento” é um relato aceito, com resposta.

## E se a peça estiver aqui?

Quando o XZ foi divulgado, a pergunta do dia era “temos a 5.6.0 ou a 5.6.1?”.

```bash
dpkg-query -W -f '${Package} ${Version}\n' liblzma5
```

```text saída
liblzma5 5.6.1+really5.4.5-1ubuntu0.4
```

Um comando em uma máquina. Em duzentas, só com [lista de ingredientes](/conceitos/sbom-na-pratica) ou inventário.

:::nota
O Ubuntu 24.04 traz a versão **5.6.1+really5.4.5**. O nome assusta e conta a história: a distribuição **voltou** para a 5.4.5, e deu um número maior para que os computadores aceitassem a volta como atualização.
:::

> [!nao] Tempos inventados
>
> A série de medidas foi gerada para imitar o caso. A versão do pacote é a do contêiner de teste. As datas e quantidades vêm das fontes.

> [!atencao] Escute o “estranho”
>
> Crie um canal com esse nome. Vale lentidão, aviso novo, letra diferente. Uma vez por mês alguém lê tudo. Os dois achados desta página caberiam ali em uma linha.

## Fontes

- [Andres Freund: o aviso original sobre o XZ](https://www.openwall.com/lists/oss-security/2024/03/29/4)
- [CISA: SolarWinds](https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a)
- [ATT&CK: comprometimento da SolarWinds](https://attack.mitre.org/campaigns/C0024/)
