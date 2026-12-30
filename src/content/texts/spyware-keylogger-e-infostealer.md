> [!definicao]
>
> ***Spyware*** é o malware que **observa e envia**. ***Keylogger*** é o que registra teclas. ***Infostealer*** é o que faz uma varredura rápida por senhas, cookies e carteiras, manda tudo de uma vez e muitas vezes se apaga.

> [!analogia] O hóspede que fotografa tudo
>
> Fica uma tarde. Não quebra nada, elogia o café e vai embora. No celular dele estão a chave da porta, o caderno de senhas, a fatura do cartão e o convite que deixa qualquer um entrar no clube sem perguntas.

```animacao
hospede-que-fotografa
```

## Quem é quem

| | Quer | Fica quanto |
| --- | --- | --- |
| **Keylogger** | o que você digita | semanas |
| **Spyware** | conversas, localização, câmera | meses |
| **Infostealer** | tudo o que está guardado | minutos |
| ***Stalkerware*** | vigiar uma pessoa conhecida | meses |

O terceiro virou indústria. A empresa Flashpoint contou, só no primeiro semestre de 2026, **7,4 milhões** de aparelhos infectados e **1,7 bilhão** de credenciais. O pacote de cada vítima é vendido por poucos dólares, e muita invasão de empresa começa com um deles.

## O que ele alcança

Ele roda com a **sua** conta. Tudo o que o seu navegador abre sem pedir senha, ele também alcança:

- senhas salvas no navegador;
- **cookies de sessão**, que são o “já entrei”;
- preenchimento automático e cartões;
- arquivos com nomes como `senhas.txt`;
- chaves de SSH, de nuvem e arquivos `.env` de quem programa;
- carteiras de criptomoeda.

## Por que o MFA não segura

O segundo fator é pedido **na entrada**. O cookie prova que a entrada já aconteceu. Quem o copia para outro computador continua de onde você estava.

Navegadores passaram a prender a sessão ao aparelho, com uma chave que não sai do chip de segurança (*Device Bound Session Credentials*). Depende de o site adotar. Enquanto isso, valem sessões curtas e nova confirmação em ações graves.

## A ordem da resposta

A ordem importa mais do que a pressa:

**Certo e errado**

```fluxo
máquina limpa -> contas: encerrar TODAS as sessões
máquina limpa -> contas: trocar a senha
máquina limpa -> contas: rever MFA, e-mail de recuperação e aplicativos ligados
máquina infectada -> criminoso: se trocar daqui, a senha nova também vai
```

Um programa ajuda a não esquecer nada. Ele cruza as contas da pessoa com o que cada sistema oferece:

```text contas.csv
conta,sessao_no_navegador,senha_salva,poder
e-mail da escola,sim,sim,recupera todas as outras
portal (administração),sim,nao,dados de alunos
banco,nao,nao,dinheiro
rede social,sim,sim,imagem
fórum antigo,nao,sim,nenhum
```

```py ordem.py
import csv

PESO = {"recupera todas as outras": 100, "dinheiro": 80, "dados de alunos": 70, "imagem": 30, "nenhum": 0}
linhas = list(csv.DictReader(open("contas.csv")))
for l in linhas:
    l["pontos"] = PESO[l["poder"]] + 15 * (l["sessao_no_navegador"] == "sim") + 10 * (l["senha_salva"] == "sim")

for i, l in enumerate(sorted(linhas, key=lambda x: -x["pontos"]), 1):
    faz = []
    if l["sessao_no_navegador"] == "sim":
        faz.append("encerrar sessões")
    if l["senha_salva"] == "sim":
        faz.append("trocar senha")
    print(f"{i}. {l['conta']:<24} {', '.join(faz) or 'só conferir acessos recentes'}")
```

O resultado:

```text saída
1. e-mail da escola         encerrar sessões, trocar senha
2. portal (administração)   encerrar sessões
3. banco                    só conferir acessos recentes
4. rede social              encerrar sessões, trocar senha
5. fórum antigo             trocar senha
```

O e-mail vem primeiro porque **redefine** todos os outros.

## Reconhecer

- um programa que não é o navegador lendo a pasta de perfil do navegador;
- entrada na conta sem pedido de MFA, de um aparelho novo;
- a mesma sessão em dois países;
- senhas da escola em vazamentos recentes, com origem “stealer”.

O primeiro sinal é forte e o EDR costuma enxergá-lo. No Linux, o [auditd](/conceitos/auditd) consegue vigiar a leitura desses arquivos.

## Diminuir o que há para levar

- [ ] Gerenciador de senhas dedicado, que tranca sozinho, no lugar do navegador.
- [ ] Passkey onde houver. A chave não é um texto que se copia.
- [ ] Administração feita em navegador ou perfil separado, com saída ao terminar.
- [ ] Segredos de desenvolvimento em cofre, com prazo curto.
- [ ] Nada da escola em computador que as crianças usam para jogos.

O último não é exagero. Muitos casos começam em um programa “liberado” na máquina de casa, onde também estava aberto o e-mail do trabalho.

## Quando o alvo é uma pessoa

Se você suspeita que alguém próximo vigia o seu celular, **não apague nada de imediato**. A remoção avisa quem instalou e destrói prova. Use outro aparelho para pedir ajuda. No Brasil, o Ligue 180 orienta mulheres em situação de violência, e a perseguição é crime (artigo 147-A do Código Penal).

> [!nao] Defesa, sem ferramenta
>
> Não há aqui programa que registre teclas ou leia perfis. A tabela de contas é inventada.

> [!atencao] Encerre sessões hoje
>
> No e-mail principal, abra “aparelhos conectados” e saia dos que não reconhece. Faça disso um hábito de começo de mês.

## Fontes

- [Flashpoint: infostealers no 1º semestre de 2026](https://flashpoint.io/resources/report/flashpoint-global-threat-intelligence-report-midyear-2026/information-stealing-malware-threats/)
- [ATT&CK T1539: roubo de cookie de sessão](https://attack.mitre.org/techniques/T1539/)
- [Código Penal, art. 147-A](https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm)
