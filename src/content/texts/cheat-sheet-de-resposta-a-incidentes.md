> [!definicao]
>
> Este é um **cartão de emergência**: a versão curta do [plano de resposta](/conceitos/plano-de-resposta-a-incidentes), para quando não há tempo de ler o plano. Preencha os espaços antes de precisar.

> [!analogia] O cartão na porta da geladeira
>
> Telefone da pediatra, alergias, onde fica o registro da água. Quem escreveu estava calmo. Quem lê, às duas da manhã, com a criança com febre, não precisa pensar em nada. Só seguir a linha de cima.

```animacao
cartao-da-geladeira
```

## Escreva à mão, agora

```text telefones.txt
Quem decide          ______________________  tel ________________
Substituto           ______________________  tel ________________
Quem cuida dos servidores  ________________  tel ________________
Jurídico             ______________________  tel ________________
Encarregado de dados ______________________  tel ________________
Provedor / nuvem     ______________________  contrato ___________
Seguro               ______________________  apólice ____________
Canal fora da rede   (grupo no celular pessoal, já criado) _______
```

O último é o que todos esquecem. Se o e-mail foi invadido, não combine a defesa por ele.

## Primeiros 15 minutos

1. **Anote a hora** e o que viu. Foto da tela com o celular.
2. **Chame** quem decide.
3. **Pergunte:** *está acontecendo agora? Está se espalhando?*
4. Se sim, **isole**: tire o cabo ou o Wi-Fi. **Não desligue.**
5. Uma pessoa vira a **escrivã**: hora, ação, quem fez.

## Primeira hora

| Se for | Primeiro movimento | Aprofundar |
| --- | --- | --- |
| **arquivos cifrados** | isolar máquinas **e as cópias de segurança** | [ransomware](/conceitos/ransomware-as-primeiras-horas) |
| **conta invadida** | encerrar sessões, trocar senha e fator, ver regras e aplicativos | [e-mail invadido](/conceitos/conta-de-e-mail-invadida) |
| **site alterado** | tirar do ar com uma página fixa, guardar disco e registros | [servidor web](/conceitos/servidor-web-invadido) |
| **chave vazada** | desativar a chave, listar o que ela criou | [chave de nuvem](/conceitos/missao-a-chave-de-nuvem-que-vazou) |
| **dado publicado** | guardar prova, tirar do ar, descobrir o período | [comunicar à ANPD](/conceitos/comunicar-a-anpd) |
| **fornecedor invadido** | cortar a ligação, trocar o que ele conhecia | [fornecedor](/conceitos/fornecedor-invadido) |
| **alguém de dentro** | falar **só** com direção, jurídico e RH | [funcionário](/conceitos/funcionario-mal-intencionado) |
| **dinheiro transferido** | ligar para o **banco** já. Pix: pedir a devolução pelo MED | registrar ocorrência |

## Guardar antes de mexer

Nesta ordem, do que some primeiro ao que dura:

1. memória e conexões abertas;
2. processos e quem está conectado;
3. registros, copiados para fora;
4. disco, ou o retrato da máquina virtual.

Com o resumo de cada arquivo, na hora:

```bash
sha256sum registros-srv01.tgz | tee -a provas.txt
echo "$(date --iso-8601=seconds) coletado por Leo em srv01" >> provas.txt
```

## O primeiro dia

- [ ] Alcance: que máquinas, que contas, desde quando?
- [ ] Porta de entrada encontrada e fechada?
- [ ] Trocar senhas **depois** de tirar a pessoa de dentro, começando pelas privilegiadas.
- [ ] Dado pessoal envolvido? Avise o encarregado **hoje**.
- [ ] Turnos marcados. Ninguém passa de doze horas.
- [ ] Próxima reunião com hora, mesmo sem novidade.

## Prazos no Brasil

| O quê | Quando |
| --- | --- |
| incidente com dado pessoal e risco relevante | **3 dias úteis** para a ANPD e para as pessoas, a partir do momento em que se sabe que dados pessoais foram afetados |
| faltou informação no aviso | complementar em até 20 dias úteis |
| guardar o registro do incidente | no mínimo 5 anos |
| seguro | veja a apólice. Costuma ser o prazo mais curto |
| contratos com clientes | veja a cláusula de aviso |

Três dias úteis passam em uma sexta à noite. A conta, com um feriado no caminho:

```py prazo.py
from datetime import date, timedelta

FERIADOS = {date(2027, 1, 1), date(2027, 2, 9)}

def dias_uteis(inicio, quantos):
    d = inicio
    while quantos:
        d += timedelta(days=1)
        if d.weekday() < 5 and d not in FERIADOS:
            quantos -= 1
    return d

soube = date(2027, 2, 5)       # sexta-feira de Carnaval
print("soube em:     ", soube.strftime("%d/%m/%Y"))
print("comunicar até:", dias_uteis(soube, 3).strftime("%d/%m/%Y"))
print("completar até:", dias_uteis(dias_uteis(soube, 3), 20).strftime("%d/%m/%Y"))
```

O resultado:

```text saída
soube em:      05/02/2027
comunicar até: 11/02/2027
completar até: 11/03/2027
```

A lista de feriados é sua responsabilidade. Carnaval, por exemplo, não é feriado nacional, e a segunda-feira aqui contou como dia útil. Na dúvida, use a data mais próxima.

## A primeira mensagem

Curta, com o que se sabe:

```text aviso.txt
[HH:MM] Estamos investigando um problema de segurança em ____________.
O que está parado: ____________. O que continua: ____________.
O que pedimos a você: ____________ (ex.: não ligar o computador da sala 3).
Próxima notícia às HH:MM, por este canal.
```

Não diga “nenhum dado foi afetado” no primeiro dia. Quase sempre é cedo demais para saber.

## Não faça

- [ ] Pagar ou negociar sem direção, jurídico e seguro na mesma conversa.
- [ ] Restaurar por cima do que ainda não foi copiado.
- [ ] Conectar a cópia de segurança a uma máquina suspeita.
- [ ] Procurar um culpado antes de fechar a porta.
- [ ] Dizer que acabou antes de alguns dias de vigia.

> [!nao] Isto não substitui orientação jurídica
>
> Os prazos vêm da Resolução CD/ANPD 15/2024. Contratos e setores regulados podem exigir menos tempo.

> [!atencao] Teste o cartão
>
> Em uma tarde qualquer, ligue para cada número. Metade das listas de emergência tem alguém que mudou de emprego.

## Fontes

- [ANPD: comunicação de incidente de segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis)
- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Banco Central: Mecanismo Especial de Devolução](https://www.bcb.gov.br/meubc/faqs/p/o-que-e-e-como-funciona-o-mecanismo-especial-de-devolucao-med)
