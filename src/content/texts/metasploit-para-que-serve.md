> [!definicao]
>
> O **Metasploit** é uma plataforma, livre e mantida pela Rapid7, que organiza **provas de vulnerabilidades conhecidas** em módulos com o mesmo formato. Profissionais autorizados a usam para demonstrar se uma falha é de fato explorável.

> [!analogia] O boneco de teste de colisão
>
> A fábrica diz que o cinto segura. O laboratório põe um boneco no banco e bate o carro no muro, de propósito, em um galpão, com câmeras. Ninguém faz isso na avenida. E o resultado interessa a quem projeta o cinto.

```animacao
boneco-de-colisao
```

## O que há dentro

| Tipo de módulo | Papel |
| --- | --- |
| auxiliar | verificar, coletar informação |
| de exploração | provar uma falha específica |
| de carga | o que roda se a prova funcionar |
| de pós | medir até onde se chegaria |

Esta página não ensina a operar. Trata do que ele significa para **quem defende**.

## Por que isso é público?

É a dúvida natural. O argumento, sustentado há mais de vinte anos: quem ataca já tem os próprios meios. Publicar de forma organizada deixa os defensores testarem, os fabricantes sentirem pressa e os estudantes entenderem. O argumento contrário também existe: facilita a vida de quem sabe pouco. Os dois têm razão em parte.

Na prática, a consequência é uma só. **Se existe módulo público, a falha ficou fácil.** Isso muda a sua fila:

```text falhas.csv
item,cvss,exposto,modulo_publico,na_kev
biblioteca de imagens,9.8,nao,nao,nao
VPN da borda,8.1,sim,sim,sim
painel interno,7.5,nao,sim,nao
portal,6.5,sim,nao,nao
```

```py fila.py
import csv

def prazo(l):
    exposto, facil, usada = (l[c] == "sim" for c in ("exposto", "modulo_publico", "na_kev"))
    if exposto and usada:
        return 1, "24 horas"
    if exposto and facil:
        return 2, "3 dias"
    if exposto or usada:
        return 3, "7 dias"
    if facil:
        return 4, "15 dias"
    return 5, "no ciclo mensal"

linhas = sorted(csv.DictReader(open("falhas.csv")), key=lambda l: (prazo(l)[0], -float(l["cvss"])))
for l in linhas:
    print(f"{prazo(l)[1]:<16} {l['item']:<22} nota {l['cvss']}")
```

O resultado:

```text saída
24 horas         VPN da borda           nota 8.1
7 dias           portal                 nota 6.5
15 dias          painel interno         nota 7.5
no ciclo mensal  biblioteca de imagens  nota 9.8
```

A nota 9,8 foi para o fim da fila. Não está exposta, não tem prova pública e ninguém a está usando. A [nota sozinha](/conceitos/gestao-de-vulnerabilidades-cve-cvss-e-epss) teria mandado o time para o lugar errado.

## O que ele responde bem

- **“É verdade ou é só o número da versão?”** Escâneres erram quando a distribuição corrige sem mudar a versão.
- **“A correção funcionou?”** O mesmo teste, antes e depois.
- **“O nosso alarme tocou?”** Se a prova passou em silêncio, a detecção é o próximo trabalho.

## Para a defesa, há caminhos melhores

| Quero | Prefira |
| --- | --- |
| saber se estou vulnerável | escâner autenticado e aviso do fabricante |
| testar se o alarme toca | [Atomic Red Team](/conceitos/testar-deteccoes-com-atomic-red-team), em ações pequenas |
| entender a falha | [ler a prova](/conceitos/ler-uma-prova-de-conceito), sem executar |
| treinar | laboratórios prontos do TryHackMe e Hack The Box |

Rodar uma prova pode **derrubar** o serviço. Em sistema de verdade, só com contrato, janela combinada, cópia pronta e alguém ao telefone.

## Perceber o uso

Módulos com ajustes de fábrica são reconhecidos por quase todo antivírus e por [regras de rede](/conceitos/suricata-e-snort) públicas. É um teste barato: se a sua proteção não vê nem isso, há algo desligado. Quem ataca de verdade muda os ajustes, então o que sobra é o **comportamento**:

- serviço de rede que [abre um interpretador](/conceitos/detectar-comandos-estranhos);
- processo comum falando com endereço inédito logo depois;
- tentativa de ler a memória de credenciais.

- [ ] Existência de prova pública entra no cálculo do prazo.
- [ ] Ferramenta permitida só em máquina e conta de teste.
- [ ] Encontrou instalado em uma estação comum? É caso para investigar.

## E a lei?

Ter o programa não é crime no Brasil. Usar contra sistema alheio **sem autorização** é invasão, com pena prevista no artigo 154-A do Código Penal. O mesmo artigo alcança quem distribui programa com a intenção de permitir a invasão. A linha que separa é a [autorização](/conceitos/o-que-a-lei-brasileira-permite-e-proibe).

> [!nao] De propósito, sem comandos
>
> A plataforma não foi instalada nem executada. Quem quiser aprender a operá-la tem a sala “Metasploit” no TryHackMe, com alvos feitos para isso.

> [!atencao] Pergunte isso ao seu escâner
>
> “Mostre só as falhas com prova pública **e** expostas.” Em geral, de quatrocentas linhas sobram menos de dez. Comece por elas.

## Fontes

- [Metasploit: documentação](https://docs.metasploit.com/)
- [Código Penal, art. 154-A](https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm)
