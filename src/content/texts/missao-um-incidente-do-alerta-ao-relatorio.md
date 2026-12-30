> [!definicao]
>
> Esta **missão** junta o módulo inteiro em um caso. Você é o plantão da escola. Recebe um alerta, investiga em arquivos de registro, decide o que conter e escreve o relatório. Tudo é inventado e roda no seu computador, sem rede.

> [!analogia] A caça ao tesouro do aniversário
>
> A primeira pista está na geladeira e leva ao quintal. A do quintal leva ao sapato do pai. Quem corre direto para o armário acha bala e perde o tesouro. Quem **lê** cada bilhete até o fim chega, mesmo sendo o menor da turma.

```animacao
tesouro-do-aniversario
```

## Preparar

Salve este programa em uma pasta vazia e rode. Ele cria quatro arquivos.

```py cria_caso.py
import random

random.seed(2027)
gente = {"ana": "10.0.4.11", "beto": "10.0.4.12", "caio": "10.0.4.13", "duda": "10.0.4.14", "lia": "10.0.4.18"}
acessos, arquivos, saidas = [], [], []

for dia in range(12, 16):
    for pessoa, ip in gente.items():
        minuto = random.randrange(0, 40)
        if random.random() < 0.3:
            acessos.append(f"2027-01-{dia}T07:{minuto:02d}:05 {pessoa} {ip} erro")
        acessos.append(f"2027-01-{dia}T07:{minuto:02d}:20 {pessoa} {ip} ok")
        for _ in range(random.randrange(5, 15)):
            h, m = random.randrange(8, 17), random.randrange(60)
            arquivos.append(f"2027-01-{dia}T{h:02d}:{m:02d}:00 {pessoa} {ip} leu turma-{random.randrange(1, 9)}.xlsx")
        saidas.append(f"2027-01-{dia}T12:{minuto:02d}:00 {ip} atualiza.editor.example {random.randrange(200, 900)}")

# o caso começa aqui
for i, conta in enumerate(["ana", "beto", "caio", "duda", "lia", "admin", "secretaria"]):
    acessos.append(f"2027-01-13T22:{10 + i * 6}:31 {conta} 203.0.113.77 erro")
acessos.append("2027-01-14T01:04:12 duda 203.0.113.77 ok")
for i in range(1, 9):
    arquivos.append(f"2027-01-14T01:{8 + i:02d}:00 duda 203.0.113.77 leu turma-{i}.xlsx")
arquivos.append("2027-01-14T01:21:00 duda 203.0.113.77 leu responsaveis-telefones.xlsx")
arquivos.append("2027-01-14T01:22:30 duda 203.0.113.77 criou link-publico responsaveis-telefones.xlsx")
acessos.append("2027-01-15T00:58:40 duda 198.51.100.61 ok")
arquivos.append("2027-01-15T01:02:10 duda 198.51.100.61 leu orcamento-2027.xlsx")

links = ["2027-01-14T01:25:02 198.51.100.61 baixou responsaveis-telefones.xlsx",
         "2027-01-14T19:40:33 192.0.2.140 baixou responsaveis-telefones.xlsx"]
for nome, linhas in {"acessos.log": acessos, "arquivos.log": arquivos, "saidas.log": saidas, "links.log": links}.items():
    open(nome, "w").write("\n".join(sorted(linhas)) + "\n")
```

```bash
python3 cria_caso.py
wc -l *.log
```

```text saída
   38 acessos.log
  214 arquivos.log
    2 links.log
   20 saidas.log
  274 total
```

## O alerta

> **Sexta, 15 de janeiro de 2027, 8h45.** A Duda liga: “O sistema diz que entrei à **meia-noite e cinquenta e oito**. Eu estava dormindo.”

São 8h45. O relógio está correndo.

## As perguntas

Responda no papel, na ordem. Cada uma tem uma dica.

**1. É incidente?** Que endereços a conta da Duda usou, e quantas vezes? *Dica: `grep`, `awk` e `sort | uniq -c`.*

**2. Quando começou de verdade?** A noite de ontem foi a primeira? *Dica: procure os endereços estranhos em **todas** as contas.*

**3. Como entraram?** O que aconteceu na noite do dia 13? *Dica: olhe o intervalo entre as tentativas e quantas foram **por conta**.*

**4. O que foi visto e levado?** *Dica: `arquivos.log`, depois `links.log`.*

**5. O que conter agora?** São **três** coisas, e uma não é a conta.

**6. Precisa comunicar?** A quem, e até quando? *Dica: que dados estavam na planilha, e em que dia você soube?*

**7. Escreva o relatório**, em uma página.

Pare de ler aqui e tente. Quarenta minutos bastam.

## Solução

**1. Sim.** Dois endereços de fora:

```bash
awk '$2=="duda" {print $3}' acessos.log | sort | uniq -c
```

```text saída
      8 10.0.4.14
      1 198.51.100.61
      2 203.0.113.77
```

**2. Começou no dia 13, às 22h10.** O que a Duda viu foi a **segunda** visita:

```bash
grep -hE '203\.0\.113\.77|198\.51\.100\.61' acessos.log
```

```text saída
2027-01-13T22:10:31 ana 203.0.113.77 erro
2027-01-13T22:16:31 beto 203.0.113.77 erro
2027-01-13T22:22:31 caio 203.0.113.77 erro
2027-01-13T22:28:31 duda 203.0.113.77 erro
2027-01-13T22:34:31 lia 203.0.113.77 erro
2027-01-13T22:40:31 admin 203.0.113.77 erro
2027-01-13T22:46:31 secretaria 203.0.113.77 erro
2027-01-14T01:04:12 duda 203.0.113.77 ok
2027-01-15T00:58:40 duda 198.51.100.61 ok
```

**3. Uma tentativa por conta, com seis minutos entre elas.** É o jeito de não bloquear ninguém e não disparar o alerta de “muitos erros na mesma conta”. O nome é [password spraying](/conceitos/detectar-forca-bruta-e-password-spraying). Três horas depois, entraram na conta da Duda **sem nenhum erro**. Como souberam a senha? **Os registros não dizem.** Anote como desconhecido.

**4. Oito turmas e a planilha de telefones, que ganhou um link público:**

```bash
grep -E 'link-publico|telefones|orcamento' arquivos.log; cat links.log
```

```text saída
2027-01-14T01:21:00 duda 203.0.113.77 leu responsaveis-telefones.xlsx
2027-01-14T01:22:30 duda 203.0.113.77 criou link-publico responsaveis-telefones.xlsx
2027-01-15T01:02:10 duda 198.51.100.61 leu orcamento-2027.xlsx
2027-01-14T01:25:02 198.51.100.61 baixou responsaveis-telefones.xlsx
2027-01-14T19:40:33 192.0.2.140 baixou responsaveis-telefones.xlsx
```

O arquivo foi baixado por **dois** endereços. O segundo, `192.0.2.140`, apareceu só ali. O link pode ter sido passado adiante.

**5. Conter:**

- a conta da Duda: sessões encerradas, bloqueio, senha e segundo fator novos;
- **o link público**, que funciona sem conta nenhuma. É o que se esquece;
- os dois endereços, no firewall. Ajuda pouco, porque trocam fácil.

E as outras seis contas testadas: conferir segundo fator em todas.

**6. Sim.** Telefones de responsáveis e listas de turmas: dados que envolvem **crianças** e servem a golpes. Comunicar a [ANPD](/conceitos/comunicar-a-anpd) e as famílias em três dias úteis, contados do dia em que se soube. Soubemos na sexta, 15. Os três dias úteis são segunda, terça e **quarta, 20 de janeiro**.

**7. O relatório:**

```text relatorio.md
INCIDENTE 2027-01           nível ALTO           soubemos: 15/01/2027, 8h45
RESUMO     Alguém entrou na conta de uma funcionária por duas noites, leu as
           listas de 8 turmas e copiou a planilha de telefones dos responsáveis.
CRONOLOGIA 13/01 22h10  uma senha errada em cada uma de 7 contas, a cada 6 min
           14/01 01h04  entrada na conta da Duda, de um endereço de fora
           14/01 01h22  link público criado; baixado às 01h25 e às 19h40
           15/01 00h58  segunda entrada; leram o orçamento
           15/01 08h45  a Duda avisou
           15/01 09h05  conta bloqueada, sessões encerradas, link removido
DADOS      Nomes de alunos de 8 turmas; nome e telefone de responsáveis
CAUSA      Conta sem segundo fator; link público permitido
NÃO SABEMOS  Como a senha foi obtida. Quem é o endereço 192.0.2.140
FAZER      Segundo fator para todos ............ Eva, até 22/01
           Bloquear links públicos ............. Leo, até 18/01
           Alerta: um endereço, muitas contas .. Leo, até 25/01
           Comunicar ANPD e famílias ........... Marta, até 19/01
```

## Como você foi?

- [ ] Percebeu que começou **um dia antes** do que a Duda disse
- [ ] Achou o **link público**
- [ ] Escreveu o que **não** sabe
- [ ] Não culpou a Duda, que avisou em uma manhã
- [ ] Coube em uma página

Três de cinco já é um bom plantão. O quarto item também conta para a nota.

## De novo, mais difícil

Mude a semente no começo do programa, troque a conta e o horário e passe a pasta para um colega, sem contar o que mudou. Depois, escreva um alerta que teria tocado às 22h30 do dia 13.

> [!nao] A resposta que combina demais
>
> Se tudo se encaixou em cinco minutos, volte aos registros e procure a linha que não encaixa. Aqui, era o segundo download.

> [!atencao] Quer mais casos?
>
> [TryHackMe](https://tryhackme.com/) e [Hack The Box](https://www.hackthebox.com/), com os *Sherlocks*, têm salas de investigação com registros prontos, em ambiente deles.
