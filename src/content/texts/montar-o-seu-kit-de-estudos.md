> [!definicao]
>
> Um **kit de estudos** é o conjunto pequeno de ferramentas, anotações e ambiente com que se aprende segurança praticando. Pequeno de propósito.

> [!analogia] A caixa de ferramentas do primeiro apartamento
>
> Martelo, duas chaves, alicate, trena, fita. Com isso se pendura a cortina e se conserta a cadeira. A furadeira vem quando houver parede para furar. Quem compra o jogo de duzentas peças no primeiro dia guarda embaixo da cama e chama alguém.

```animacao
primeira-caixa
```

## O erro de quase todo mundo

Instalar uma distribuição com seiscentas ferramentas, abrir dez, fechar todas e sentir que não leva jeito. O problema era a quantidade.

Escolha **seis**. Uma por pergunta:

| Pergunta | Ferramenta | Primeiro projeto |
| --- | --- | --- |
| O que passa na rede? | [Wireshark](/conceitos/wireshark-ver-a-conversa) | explicar em uma página o que acontece ao abrir um site |
| O que está aberto? | [Nmap](/conceitos/nmap) | inventário da **sua** máquina, repetido no mês seguinte |
| O que o servidor recebe? | [ZAP ou Burp](/conceitos/burp-suite-e-owasp-zap) | três laboratórios da Web Security Academy |
| O que os registros dizem? | `grep`, `jq` e um SQLite | achar uma sequência de senhas erradas em dados públicos |
| O que mudou no computador? | [osquery](/conceitos/osquery-perguntar-ao-computador-em-sql) | cinco perguntas e as respostas da sua máquina |
| O código tem erro conhecido? | [Semgrep](/conceitos/semgrep-e-codeql) | uma regra sua, com teste |

E três companheiros, sem os quais nada disso rende: um **gerenciador de senhas**, o **Git** e um **caderno**.

## Em que computador?

| Você tem | Faça |
| --- | --- |
| 8 GB de memória | uma máquina virtual Linux por vez; laboratórios pela internet |
| 16 GB | duas ou três ao mesmo tempo |
| só o celular, ou um computador antigo | TryHackMe e Web Security Academy, no navegador |
| um computador velho sobrando | Linux nele, como servidor de estudos |

Não compre nada antes de três meses de uso. Quase sempre o limite é o tempo, e não a máquina.

## Três regras do laboratório

- [ ] **Isolado**: [rede própria](/conceitos/rede-isolada-para-estudos), sem alcançar os aparelhos da casa.
- [ ] **Descartável**: *snapshot* antes de mexer. Quebrou, volta.
- [ ] **Só alvos seus**, ou de plataformas feitas para isso.

A terceira não tem exceção. “Só uma olhada” no site da escola, sem autorização, pode acabar com uma carreira antes de ela começar.

## Quatro semanas para montar

```text
semana 1   VM Linux + snapshot. Aprender a voltar atrás.
semana 2   Caderno no Git. Primeira página: como montei, e o que deu errado.
semana 3   Wireshark. Um projeto, uma página.
semana 4   Nmap contra a própria VM. Um projeto, uma página.
```

Repare no ritmo: **uma** ferramenta por quinzena, no máximo, e sempre com algo escrito no fim.

## Terminar vale mais do que conhecer

Em uma entrevista, “conheço quarenta ferramentas” não diz nada. “Montei um inventário da minha rede, comparei por três meses e achei uma impressora que ninguém lembrava” diz tudo.

Cada projeto deixa quatro coisas:

1. **a pergunta**, em uma frase;
2. **o que fiz**, para outra pessoa repetir;
3. **o que achei**, com a saída;
4. **o que não deu certo**. Esta é a parte que os outros mais aproveitam.

Antes de publicar, tire endereços, nomes e chaves. Uma passada do [Gitleaks](/conceitos/gitleaks) ajuda.

## Quando crescer o kit

Acrescente quando **sentir falta**, e não por lista. A captura não basta para três dias de tráfego? É hora do [Suricata](/conceitos/suricata-e-snort). O `grep` ficou lento? Um [SIEM](/conceitos/splunk-e-elastic-security). A pergunta puxa a ferramenta.

E tudo bem parar em uma área. Ninguém usa bem as vinte e seis deste módulo.

> [!nao] Sugestão, não regra
>
> A escolha das seis é opinião deste guia. Troque à vontade, desde que continue sendo pouco e que cada uma tenha um projeto.

> [!atencao] Comece pelo caderno
>
> Antes de instalar qualquer coisa, crie a pasta e escreva a data e o que você quer entender primeiro. Daqui a seis meses, essa página será a sua favorita.

## Fontes

- [PortSwigger: Web Security Academy](https://portswigger.net/web-security)
- [TryHackMe](https://tryhackme.com/)
