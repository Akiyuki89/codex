> [!definicao]
>
> O **modelo Purdue** organiza os sistemas de uma indústria em níveis, do equipamento físico até a rede da empresa. A ideia prática é simples: quanto mais perto da máquina, menos gente e menos conversa. O **nível 3.5** é a sala entre a fábrica e o escritório, chamada DMZ industrial.

> [!analogia] O balcão da padaria
>
> O forno fica nos fundos. O padeiro passa a bandeja para o balcão, e o balcão atende a rua. Nenhum cliente entra para pegar pão quente na boca do forno, e o padeiro não larga a massa para dar troco. O pão atravessa. As pessoas não.

```animacao
balcao-da-padaria
```

## Os andares

| Nível | O que mora ali | Na caixa d’água da escola |
| --- | --- | --- |
| **5 e 4** | escritório, e-mail, sistemas da empresa | secretaria e portal |
| **3.5** | DMZ industrial: a sala do meio | uma cópia do histórico |
| **3** | operação da planta: histórico, engenharia | computador do histórico |
| **2** | telas de operação (SCADA, IHM) | tela da zeladoria |
| **1** | controladores (CLP) | caixinha no quadro |
| **0** | sensores, motores, válvulas | boia, medidor, bomba |

O modelo nasceu nos anos 1990, na Universidade Purdue, para organizar a informação de uma fábrica. O nível 3.5 foi acrescentado depois, quando os escritórios ganharam internet. As fontes variam ao descrever o nível 5: umas põem ali a rede corporativa, outras a internet. Para o dia a dia, o que importa é a linha entre o 3 e o 4.

## A sala do meio

A diretora quer ver o consumo de água no portal. O jeito torto é o portal perguntar direto ao CLP. Aí, quem invadir o portal conversa com a bomba.

O jeito certo é em duas etapas:

**O número da água chega ao portal**

```fluxo
CLP
histórico (nível 3)
cópia na sala do meio (3.5)
portal (nível 4)
```

1. O computador do histórico **empurra** uma cópia para a sala do meio.
2. O portal **lê a cópia**.

Ninguém do escritório inicia conversa com a fábrica. Se a cópia for destruída, a bomba continua. Em lugares mais críticos, usa-se um **diodo de dados**, equipamento em que a luz só viaja para um lado: fisicamente, não há volta.

Outras coisas que param na sala do meio: atualizações, arquivos trazidos por fornecedores e o acesso remoto, que entra em uma máquina intermediária e só dali segue.

## Conferir se a escada é respeitada

O desenho na parede quase sempre está certo. A rede, nem sempre. Eva anotou as conversas vistas durante uma semana e o andar de cada máquina:

```text conversas.csv
origem,nivel_origem,destino,nivel_destino,assunto
medidor,0,clp-bomba,1,leitura do nivel
tela-zeladoria,2,clp-bomba,1,ver e ajustar
historico,3,tela-zeladoria,2,coletar valores
historico,3,copia-dmz,3.5,enviar copia
portal,4,copia-dmz,3.5,ler consumo
notebook-secretaria,4,clp-bomba,1,desconhecido
modem-fornecedor,5,clp-bomba,1,suporte remoto
tela-zeladoria,2,internet,5,atualizacao do navegador
```

```py escada.py
import csv

ANDARES = [0, 1, 2, 3, 3.5, 4, 5]

def problema(a, b):
    if (a < 3.5) != (b < 3.5) and 3.5 not in (a, b):
        return "atravessou a sala do meio"
    if a > 3.5 or b > 3.5:
        return None
    if abs(ANDARES.index(a) - ANDARES.index(b)) > 1:
        return "pulou um andar"
    return None

for c in csv.DictReader(open("conversas.csv")):
    p = problema(float(c["nivel_origem"]), float(c["nivel_destino"]))
    marca = "!!" if p else "ok"
    print(f"{marca} {c['origem']:<20} -> {c['destino']:<15} {p or c['assunto']}")
```

O resultado:

```text saída
ok medidor              -> clp-bomba       leitura do nivel
ok tela-zeladoria       -> clp-bomba       ver e ajustar
ok historico            -> tela-zeladoria  coletar valores
ok historico            -> copia-dmz       enviar copia
ok portal               -> copia-dmz       ler consumo
!! notebook-secretaria  -> clp-bomba       atravessou a sala do meio
!! modem-fornecedor     -> clp-bomba       atravessou a sala do meio
!! tela-zeladoria       -> internet        atravessou a sala do meio
```

Três achados, e cada um tem uma história:

- o **notebook da secretaria** foi usado uma vez para configurar a bomba e ninguém tirou a permissão;
- o **modem do fornecedor** foi instalado “só para a garantia”. É o caso das companhias de água em 2026;
- a **tela da zeladoria** tem navegador com internet, porque alguém quis ver a previsão do tempo.

O segundo sai primeiro. É a rua ligada direto ao forno.

## Zonas e conduítes

A norma **IEC 62443** usa um vocabulário mais flexível, bom para quando os andares não bastam:

- **zona** é um grupo de coisas que precisam da mesma proteção;
- **conduíte** é o caminho permitido entre duas zonas, com as suas regras;
- cada um recebe um **nível de segurança** desejado, a partir do risco.

Assim, duas linhas de produção no mesmo andar viram zonas separadas, e o problema de uma não passa para a outra.

## Ainda serve?

A crítica é justa: hoje sensores mandam dados direto para a nuvem, e o desenho em andares não previa isso. Muita gente combina os dois. Os andares mantêm o controle da máquina longe da rua, e o [Zero Trust](/conceitos/zero-trust) cuida de cada acesso, mesmo dentro do andar.

Se um sensor precisa falar com a nuvem, que seja um sensor **que só mede**, em rede própria, sem caminho até o CLP.

- [ ] Todo equipamento tem um andar anotado.
- [ ] Nada passa do 4 para o 3 sem parar no 3.5.
- [ ] A fábrica empurra dados. O escritório não puxa da máquina.
- [ ] Contas e senhas do escritório **não valem** na fábrica.
- [ ] Dá para desligar o cabo entre os dois lados, e isso foi treinado.

> [!nao] Senha igual derruba a parede
>
> Se a fábrica aceita as mesmas contas do escritório, quem roubar uma senha lá em cima desce de elevador. Contas separadas, sempre.

> [!atencao] Procure os modems
>
> Fornecedores deixam aparelhos de celular dentro de painéis. Abra os quadros com o eletricista e uma lanterna. Costuma haver surpresa.

## Fontes

- [NIST SP 800-82 Rev. 3](https://csrc.nist.gov/pubs/sp/800/82/r3/final)
- [Cisco: guia de desenho para automação industrial](https://www.cisco.com/c/en/us/td/docs/Technology/industrial-automation-security-design-guide/m-introduction.html)
- [Palo Alto Networks: o que é o modelo Purdue](https://www.paloaltonetworks.com/cyberpedia/what-is-the-purdue-model-for-ics-security)
