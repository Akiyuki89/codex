> [!definicao]
>
> Um ***wiper*** é o malware que **destrói**: apaga arquivos, estraga a inicialização ou sobrescreve discos. Não pede nada em troca, ou pede um resgate de mentira, porque não há como devolver.

> [!analogia] O balde de tinta no mural
>
> Alguém não gostou do mural da turma e jogou um balde de tinta por cima. Não quer dinheiro nem levou nada. Não adianta conversar. O que resolve é ter as fotos de cada desenho, a parede limpa e quem saiba refazer.

```animacao
balde-de-tinta
```

## Parente do ransomware, com outra cabeça

| | *Ransomware* | *Wiper* |
| --- | --- | --- |
| Quer | dinheiro | estrago |
| Dados | trancados, talvez recuperáveis | perdidos |
| Quem usa | crime organizado | conflito entre países, vingança, sabotagem |
| Conversa | existe | não existe |
| Defesa que decide | cópia protegida | **cópia protegida** |

Casos conhecidos: **Shamoon** (2012), que inutilizou cerca de 30 mil computadores de uma petroleira; [**NotPetya**](/conceitos/casos-que-marcaram-wannacry-notpetya-e-stuxnet) (2017), disfarçado de resgate; vários na Ucrânia desde 2022.

E uma escola? O risco maior é outro: alguém **de dentro**, com acesso e raiva, ou um script de limpeza apontado para a pasta errada. O efeito é idêntico.

## Ele também procura as cópias

Se a cópia está em uma pasta que a rede alcança, ela some junto. O que sobrevive:

- cópia **imutável**, que ninguém altera antes do prazo;
- cópia **desligada**, em disco na gaveta ou fita;
- cópia em **outra conta**, com outra senha e outro responsável.

## Quanto tempo para voltar?

Esta conta quase ninguém fez. Vamos fazê-la para a escola:

```text sistemas.csv
nome,gigas,instalar_min,depende_de,limite_h
identidade,20,90,,4
rede e dns,1,60,,4
banco,400,45,identidade;rede e dns,8
portal,30,40,banco,8
arquivos,1800,30,identidade;rede e dns,24
cantina,10,30,banco,24
```

```py volta.py
import csv

GIGAS_POR_MIN = 6            # medido em um teste de restauração, não na propaganda do disco
s = {l["nome"]: l for l in csv.DictReader(open("sistemas.csv"))}
fim = {}

def pronto(nome):
    if nome not in fim:
        l = s[nome]
        antes = max((pronto(d) for d in l["depende_de"].split(";") if d), default=0)
        fim[nome] = antes + int(l["instalar_min"]) + int(l["gigas"]) / GIGAS_POR_MIN
    return fim[nome]

print("sistema        pronto em   limite")
for nome in sorted(s, key=pronto):
    h, lim = pronto(nome) / 60, int(s[nome]["limite_h"])
    print(f"{nome:<14} {h:>5.1f} h   {lim:>4} h   {'ok' if h <= lim else 'NÃO CABE'}")
print(f"\ntudo de volta em {max(fim.values()) / 60:.1f} h, se houver uma pessoa por sistema")
```

O resultado:

```text saída
sistema        pronto em   limite
rede e dns       1.0 h      4 h   ok
identidade       1.6 h      4 h   ok
banco            3.4 h      8 h   ok
cantina          3.9 h     24 h   ok
portal           4.2 h      8 h   ok
arquivos         7.1 h     24 h   ok

tudo de volta em 7.1 h, se houver uma pessoa por sistema
```

Mude `GIGAS_POR_MIN` para 2, que é o que muita rede entrega de verdade, e rode de novo. O número muda a conversa com a direção. Repare também em quem vem primeiro. Sem **identidade**, ninguém entra em nada para restaurar o resto.

## Preparar

- [ ] Ordem de volta escrita, **em papel**.
- [ ] Instalação automatizada. Refazer à mão, sob pressão, multiplica o tempo.
- [ ] Senhas de emergência em envelope lacrado.
- [ ] Instaladores, licenças e configurações de rede guardados fora.
- [ ] Um teste de restauração completo por ano, e um pequeno por mês.
- [ ] Saber funcionar **sem** sistema por dois dias: chamada em papel, telefone dos pais impresso.

## Limitar o alcance

- [ ] Conta de administrador do domínio usada só no domínio.
- [ ] Apagar em massa exige duas pessoas, quando a ferramenta permitir.
- [ ] Ferramenta de distribuição de programas protegida como o servidor mais importante. Ela alcança todas as máquinas, e já foi usada para isso.
- [ ] Acesso de quem saiu cortado **no mesmo dia**.

## Reconhecer

O tempo é curto, minutos. Ainda assim:

- exclusão de cópias de sombra e de versões anteriores;
- gravação direta no disco por programa que não é do sistema;
- muitas máquinas que **não voltam** depois de reiniciar;
- tarefa ou política nova, empurrada para todos.

Viu dois desses? Separe a rede sem esperar confirmação. É melhor explicar uma parada desnecessária.

## Depois

Mesmo com tudo apagado, preserve algumas máquinas para [perícia](/conceitos/pericia-digital-preservar-evidencias). E só religue após responder **como entrou**. Reconstruir com a mesma porta aberta é repetir o dia.

> [!nao] Só a conta
>
> Nada foi apagado. Tamanhos e tempos são de exemplo. Troque pelos seus e use a velocidade que **você** mediu.

> [!atencao] Faça a pergunta na reunião
>
> “Se tudo sumir hoje às 18h, o que funciona amanhã às 7h?” Anote as respostas de cada pessoa. A diferença entre elas é a lista de tarefas.

## Fontes

- [CISA: proteção contra malware destrutivo](https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-057a)
- [ATT&CK T1485: destruição de dados](https://attack.mitre.org/techniques/T1485/)
