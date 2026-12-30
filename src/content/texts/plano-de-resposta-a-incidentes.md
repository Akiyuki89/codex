> [!definicao]
>
> O **plano de resposta a incidentes** é o combinado, por escrito, de **quem faz o quê** quando a segurança falha. Ele não ensina a investigar. Ele resolve antes as perguntas que travam todo mundo na hora: isto é grave? Quem eu acordo? Posso desligar?

> [!analogia] O plano de fuga na porta do hotel
>
> Atrás da porta do quarto há um papel: você está aqui, a escada fica ali. Tem **um desenho e uma seta**. Ninguém lê o manual do bombeiro com fumaça no corredor. E o papel fica **na porta**, e não em um arquivo no computador da recepção.

```animacao
papel-na-porta-do-hotel
```

## O que decidir antes

1. **O que conta como incidente**, e como se chama alguém.
2. **Os níveis**, com exemplos da própria casa.
3. **Quem coordena** e quem substitui.
4. **O que já está autorizado** sem pedir licença.
5. **Onde a equipe conversa** se o e-mail estiver invadido.
6. **Quem avisa** direção, clientes e autoridades.

O item 4 é o mais esquecido, e o que mais custa. Se quem está de plantão precisa achar a diretora às 2h para tirar o portal do ar, o invasor ganhou uma hora.

## Os níveis

Poucos, e com exemplos. Ninguém discute definição de madrugada.

| Nível | Exemplo na escola | Quem é acordado |
| --- | --- | --- |
| **Baixo** | um e-mail falso, ninguém clicou | ninguém; chamado comum |
| **Médio** | um computador infectado, isolado | plantão, no horário |
| **Alto** | conta de administrador invadida | plantão e coordenação, **agora** |
| **Crítico** | arquivos cifrados; dados de alunos fora | todos, e a direção |

Na dúvida entre dois, escolha **o maior**. Baixar depois não custa nada.

## Um plano de verdade

Este é o da nossa escola de exemplo:

```text plano.md
PLANO DE RESPOSTA A INCIDENTES                    versão 7, revisado em 2026-11-10
Impresso na sala de servidores e na casa de Eva, Leo e Marta

1. PERCEBI ALGO     Ligue para o plantão: ramal 21, ou o celular da lista
                    Não apague, não desligue, não tente consertar
2. NÍVEL            Tabela do verso. Na dúvida, o maior
3. COORDENA         Eva. Se não atender em 15 min: Leo
4. JÁ AUTORIZADO    Isolar qualquer computador da rede
                    Bloquear qualquer conta, inclusive da direção
                    Tirar o portal do ar por até 4 horas
   PRECISA DA MARTA Contratar ajuda externa, falar com imprensa e autoridades
5. CONVERSA         Grupo de emergência no celular. Não use o e-mail da escola
6. REGISTRO         Caderno de capa vermelha: hora, quem, o quê
7. DADO PESSOAL?    Avise o encarregado na hora. O prazo legal é de dias
8. ACABOU QUANDO    Causa removida, 7 dias de vigilância, revisão marcada
```

Repare no que ele **não** tem: explicação de o que é um vírus, histórico da empresa, dez assinaturas. Os detalhes de cada situação ficam em [playbooks](/conceitos/runbooks-e-playbooks-de-seguranca) separados.

## Ele ainda vale?

Um plano envelhece calado. Pessoas saem, telefones mudam. Um pequeno programa confere o básico uma vez por mês:

```text contatos.csv
nome,papel,telefone,conferido
Eva,coordenação,(11) 90000-0001,2026-12-02
Leo,coordenação (substituto),(11) 90000-0002,2026-04-15
Marta,direção,(11) 90000-0003,2026-12-02
Suporte da nuvem,fornecedor,0800 000 0004,2025-09-30
,encarregado de dados,,2026-01-20
```

```py confere_plano.py
import csv
from datetime import date

HOJE = date(2026, 12, 30)
PRECISA = ["coordenação", "coordenação (substituto)", "direção", "encarregado de dados", "seguradora"]

contatos = list(csv.DictReader(open("contatos.csv")))
for papel in PRECISA:
    if not any(c["papel"] == papel and c["nome"] and c["telefone"] for c in contatos):
        print("FALTA    ", papel)
for c in contatos:
    dias = (HOJE - date.fromisoformat(c["conferido"])).days
    if c["telefone"] and dias > 180:
        print("CONFERIR ", c["nome"], f"sem conferência há {dias} dias")
```

O resultado:

```text saída
FALTA     encarregado de dados
FALTA     seguradora
CONFERIR  Leo sem conferência há 259 dias
CONFERIR  Suporte da nuvem sem conferência há 456 dias
```

Quatro problemas em um plano que, no papel, parecia pronto.

## Onde ele mora

- [ ] Impresso, em dois lugares
- [ ] No celular de quem atende, para ler **sem internet**
- [ ] Junto: a lista de sistemas, em ordem de importância
- [ ] Junto: onde ficam os backups e como chegar a eles

Se o plano só existe no servidor de arquivos, ele some no mesmo dia que os arquivos.

## O que muda com o tamanho

Uma empresa de três pessoas também precisa de um. Cabe em **meia página**: três telefones, o que desligar primeiro e quem chamar de fora. O guia do NIST, a [SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final), organiza o assunto dentro das funções do CSF 2.0, e serve de lista para quem quer ir além.

> [!nao] Copiar o plano da internet
>
> Um modelo pronto traz cargos que você não tem. No dia, ninguém sabe quem é o “CISO”. Comece por um modelo, e troque **cada** cargo por um nome.

> [!atencao] A data na primeira linha
>
> Escreva a versão e a data bem no alto. Quem pega um papel com dois anos sabe, na hora, que precisa desconfiar dos telefones.
